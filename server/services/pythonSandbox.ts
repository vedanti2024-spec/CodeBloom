import { spawn, type ChildProcess } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { Request, Response } from 'express';

export interface ExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  executionTimeMs: number;
  sandboxProvider: 'piston' | 'judge0' | 'local-isolated';
  needsInput?: boolean;
}

export interface TraceHeapObject {
  id: string;
  type: string;
  repr: string;
  items?: string[];
  entries?: Array<[string, string]>;
}

export interface TraceFrameInfo {
  name: string;
  line: number;
  locals: Record<string, { value: string; type: string; refId?: string }>;
}

export interface FlowchartNode {
  id: string;
  kind: 'start' | 'end' | 'process' | 'decision' | 'output' | 'input' | 'function';
  label: string;
  line: number;
  scope?: string;
}

export interface FlowchartEdge {
  from: string;
  to: string;
  kind: 'next' | 'yes' | 'no' | 'loop_back';
  label?: string;
}

export interface FlowchartGraph {
  nodes: FlowchartNode[];
  edges: FlowchartEdge[];
}

export interface StepExplanationDetail {
  title: string;
  what: string;
  why: string;
  nextStep: string;
  effect: string;
}

export interface TraceErrorInfo {
  line: number;
  type: string;
  message: string;
  explanation: string;
}

export interface TraceStep {
  step: number;
  line: number;
  event: 'line' | 'call' | 'return' | 'exception';
  functionName: string;
  stack: string[];
  frames?: TraceFrameInfo[];
  locals: Record<string, { value: string; type: string; refId?: string }>;
  heap?: Record<string, TraceHeapObject>;
  changedVars?: { created: string[]; updated: string[]; deleted?: string[] };
  previousValues?: Record<string, string>;
  explanation?: string;
  stepDetail?: StepExplanationDetail;
  flowNodeId?: string;
  flowBranch?: 'yes' | 'no' | 'loop' | null;
  returnValue?: string;
  stdout: string;
  error?: string;
}

export class SandboxUnavailableError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 503) {
    super(message);
    this.name = 'SandboxUnavailableError';
    this.statusCode = statusCode;
  }
}

async function runViaPiston(code: string, stdin: string): Promise<ExecutionResult> {
  const baseUrl = (process.env.PISTON_API_URL || 'https://emkc.org/api/v2/piston').replace(/\/$/, '');
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);

  try {
    const resp = await fetch(`${baseUrl}/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        language: 'python',
        version: '3.10.0',
        files: [{ name: 'main.py', content: code }],
        stdin: stdin || '',
        run_timeout: 5000,
      }),
    });

    if (!resp.ok) {
      const text = await resp.text().catch(() => '');
      throw new SandboxUnavailableError(
        `Python sandbox service (Piston at ${baseUrl}) returned HTTP ${resp.status}. ${text.slice(0, 200)}`,
        503
      );
    }

    const data = (await resp.json()) as {
      run?: { stdout?: string; stderr?: string; code?: number; signal?: string };
      compile?: { stderr?: string; code?: number };
    };

    const stdout = data.run?.stdout ?? '';
    const stderr = [data.compile?.stderr, data.run?.stderr].filter(Boolean).join('\n');
    const exitCode = data.run?.code ?? 0;

    return {
      stdout,
      stderr,
      exitCode,
      executionTimeMs: Date.now() - started,
      sandboxProvider: 'piston',
    };
  } catch (err) {
    if (err instanceof SandboxUnavailableError) throw err;
    const msg = err instanceof Error ? err.message : String(err);
    throw new SandboxUnavailableError(
      `Sandboxed Python execution service (${baseUrl}) is unreachable or timed out: ${msg}. Configure PISTON_API_URL (e.g., a self-hosted Piston container) or JUDGE0_API_URL on the server.`,
      503
    );
  } finally {
    clearTimeout(timer);
  }
}

async function runViaJudge0(code: string, stdin: string): Promise<ExecutionResult> {
  const baseUrl = process.env.JUDGE0_API_URL!.replace(/\/$/, '');
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (process.env.JUDGE0_API_KEY) {
    headers['X-RapidAPI-Key'] = process.env.JUDGE0_API_KEY;
  }

  try {
    const resp = await fetch(`${baseUrl}/submissions?base64_encoded=false&wait=true`, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        language_id: 71, // Python 3
        source_code: code,
        stdin: stdin || '',
      }),
    });

    if (!resp.ok) {
      throw new SandboxUnavailableError(`Judge0 sandbox returned HTTP ${resp.status}`, 503);
    }

    const data = (await resp.json()) as {
      stdout?: string | null;
      stderr?: string | null;
      compile_output?: string | null;
      status?: { id: number; description: string };
    };

    return {
      stdout: data.stdout ?? '',
      stderr: [data.compile_output, data.stderr].filter(Boolean).join('\n'),
      exitCode: data.status?.id === 3 ? 0 : 1,
      executionTimeMs: Date.now() - started,
      sandboxProvider: 'judge0',
    };
  } catch (err) {
    if (err instanceof SandboxUnavailableError) throw err;
    throw new SandboxUnavailableError(
      `Judge0 sandbox service (${baseUrl}) is unreachable: ${err instanceof Error ? err.message : String(err)}`,
      503
    );
  } finally {
    clearTimeout(timer);
  }
}

async function runViaLocalSandbox(code: string, stdin: string): Promise<ExecutionResult> {
  const started = Date.now();
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'codebloom-py-'));
  const runnerPath = path.join(tempDir, '_runner.py');
  const pythonBin = process.env.PYTHON_BIN || (process.platform === 'win32' ? 'python' : 'python3');

  const encodedCode = Buffer.from(code, 'utf8').toString('base64');
  const safeTempDir = JSON.stringify(path.resolve(tempDir));

  // Install sys.addaudithook BEFORE executing user code so dangerous OS, network,
  // process-spawn, and external filesystem write calls are denied inside the isolated process.
  const runnerSource = `import sys, os, base64, traceback, builtins

SANDBOX_DIR = os.path.abspath(${safeTempDir})
BLOCKED_EVENTS = {
    "os.system", "os.exec", "os.spawn", "os.fork", "os.posix_spawn",
    "subprocess.Popen", "ctypes.dlopen", "ctypes.dlsym",
    "socket.connect", "socket.bind", "socket.getaddrinfo",
    "shutil.rmtree", "winreg.CreateKey", "winreg.SetValue",
}

def _codebloom_audit(event, args):
    if event in BLOCKED_EVENTS or event.startswith("os.remove") or event.startswith("os.unlink"):
        if event in BLOCKED_EVENTS:
            raise PermissionError(f"Sandbox security policy blocked '{event}'")
    if event == "open" and len(args) >= 2:
        target, mode = args[0], str(args[1])
        if any(ch in mode for ch in ("w", "a", "x", "+")) and isinstance(target, str):
            resolved = os.path.abspath(target)
            if not resolved.startswith(SANDBOX_DIR):
                raise PermissionError("Sandbox allows writing files only inside temporary workspace")

def _cb_batch_input(prompt=""):
    if prompt is not None and str(prompt) != "":
        sys.stdout.write(str(prompt))
        sys.stdout.flush()
    line = sys.stdin.readline()
    if line == "":
        raise EOFError("EOF when reading a line")
    val = line.rstrip("\\r\\n")
    sys.stdout.write(val + "\\n")
    sys.stdout.flush()
    return val

builtins.input = _cb_batch_input
_USER_SRC = base64.b64decode("${encodedCode}").decode("utf-8")
sys.addaudithook(_codebloom_audit)
_ns = {"__name__": "__main__"}
try:
    _compiled = compile(_USER_SRC, "main.py", "exec")
    exec(_compiled, _ns, _ns)
except SystemExit as _se:
    sys.exit(_se.code if isinstance(_se.code, int) else 0)
except Exception:
    traceback.print_exc()
    sys.exit(1)
`;

  try {
    await fs.writeFile(runnerPath, runnerSource, 'utf8');

    return await new Promise<ExecutionResult>((resolve, reject) => {
      const child = spawn(pythonBin, ['-I', '-B', '-u', runnerPath], {
        cwd: tempDir,
        stdio: ['pipe', 'pipe', 'pipe'],
        env: {
          PATH: process.env.PATH || '',
          SYSTEMROOT: process.env.SYSTEMROOT || '',
          PYTHONIOENCODING: 'utf-8',
          PYTHONUTF8: '1',
        },
        windowsHide: true,
      });

      const MAX_BYTES = 64 * 1024;
      let stdout = '';
      let stderr = '';
      let timedOut = false;
      let truncated = false;

      const timer = setTimeout(() => {
        timedOut = true;
        child.kill('SIGKILL');
      }, 4000);

      child.stdout.on('data', (chunk: Buffer) => {
        if (stdout.length < MAX_BYTES) {
          stdout += chunk.toString('utf8').slice(0, MAX_BYTES - stdout.length);
        } else if (!truncated) {
          truncated = true;
          child.kill('SIGKILL');
        }
      });

      child.stderr.on('data', (chunk: Buffer) => {
        if (stderr.length < MAX_BYTES) {
          stderr += chunk.toString('utf8').slice(0, MAX_BYTES - stderr.length);
        }
      });

      child.on('error', (err) => {
        clearTimeout(timer);
        reject(
          new SandboxUnavailableError(
            `Python runtime '${pythonBin}' could not be launched: ${err.message}. Install Python 3 or configure JUDGE0_API_URL / PISTON_API_URL.`,
            503
          )
        );
      });

      child.on('close', (exitCode) => {
        clearTimeout(timer);
        if (timedOut) {
          stderr = `${stderr}\nExecution timed out after 4000ms (infinite loop or heavy computation blocked).`.trim();
        } else if (truncated) {
          stdout = `${stdout}\n[Output truncated at 64KB]`;
        }
        resolve({
          stdout,
          stderr,
          exitCode: timedOut ? 124 : (exitCode ?? 0),
          executionTimeMs: Date.now() - started,
          sandboxProvider: 'local-isolated',
        });
      });

      if (stdin) {
        child.stdin.write(stdin);
      }
      child.stdin.end();
    });
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
  }
}

export async function executePython(code: string, stdin = ''): Promise<ExecutionResult> {
  if (!code || !code.trim()) {
    return {
      stdout: '',
      stderr: 'No Python code provided.',
      exitCode: 1,
      executionTimeMs: 0,
      sandboxProvider: 'local-isolated',
    };
  }
  let res: ExecutionResult;
  if (process.env.JUDGE0_API_URL) {
    res = await runViaJudge0(code, stdin);
  } else if (process.env.PISTON_API_URL) {
    try {
      res = await runViaPiston(code, stdin);
    } catch (err) {
      if (process.env.LOCAL_PYTHON_SANDBOX === 'false') throw err;
      res = await runViaLocalSandbox(code, stdin);
    }
  } else if (process.env.LOCAL_PYTHON_SANDBOX !== 'false') {
    res = await runViaLocalSandbox(code, stdin);
  } else {
    res = await runViaPiston(code, stdin);
  }

  return {
    ...res,
    needsInput: Boolean(res.stderr && res.stderr.includes('EOFError')),
  };
}

/**
 * Runs student code inside the remote sandbox wrapped with Python's `sys.settrace`
 * to produce genuine line-by-line execution traces (variables, types, call stack, stdout).
 */
export async function tracePythonExecution(
  code: string,
  stdin = ''
): Promise<{
  steps: TraceStep[];
  stdout: string;
  stderr: string;
  flowchart?: FlowchartGraph;
  errorInfo?: TraceErrorInfo | null;
  needsInput?: boolean;
  unsupported?: boolean;
  unsupportedReasons?: string[];
  truncated?: boolean;
}> {
  const encodedSource = Buffer.from(code, 'utf8').toString('base64');
  const encodedStdin = Buffer.from(stdin || '', 'utf8').toString('base64');
  const tracerScript = `
import sys, io, json, base64, traceback, ast, builtins

USER_CODE = base64.b64decode("${encodedSource}").decode("utf-8")
STDIN_TEXT = base64.b64decode("${encodedStdin}").decode("utf-8")
STEPS = []
MAX_STEPS = 400
STDOUT_BUF = io.StringIO()
TRUNCATED = False

UNSUPPORTED_MODULES = {
    "requests", "urllib", "socket", "subprocess", "multiprocessing",
    "threading", "asyncio", "tkinter", "sqlite3", "ctypes",
    "numpy", "pandas", "matplotlib", "scipy", "http"
}

def check_unsupported(tree, has_stdin):
    reasons = []
    needs_input = False
    for node in ast.walk(tree):
        if isinstance(node, (ast.AsyncFunctionDef, ast.Await, ast.AsyncFor, ast.AsyncWith)):
            reasons.append("Async/await constructs cannot be traced synchronously line-by-line.")
        elif isinstance(node, ast.Import):
            for alias in node.names:
                root = alias.name.split(".")[0]
                if root in UNSUPPORTED_MODULES:
                    reasons.append(f"External or blocking module '{root}' is not supported inside the step-by-step visualizer.")
        elif isinstance(node, ast.ImportFrom) and node.module:
            root = node.module.split(".")[0]
            if root in UNSUPPORTED_MODULES:
                reasons.append(f"External or blocking module '{root}' is not supported inside the step-by-step visualizer.")
        elif isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "input":
            if not has_stdin:
                needs_input = True
                reasons.append("This program calls input(). Enter sample values in Sample Stdin (one per line) and click Run & Visualize.")
    return list(dict.fromkeys(reasons)), needs_input

def explain_python_error(exc_type_name, exc_msg):
    guides = {
        "SyntaxError": "Python could not parse your code grammar before execution. Check missing colons (:), mismatched quotes, or parentheses.",
        "IndentationError": "A block under if/elif/else/for/while/def has inconsistent indentation. Use 4 spaces consistently.",
        "NameError": "Python tried to read a variable or function name before it was assigned or because of a spelling/case typo.",
        "TypeError": "An operation combined incompatible data types (such as adding a string and an integer with '+').",
        "ValueError": "A function received the right type, but an invalid value (for example int('abc')).",
        "ZeroDivisionError": "Division or modulo by 0 is mathematically undefined in Python.",
        "IndexError": "You accessed a list or string position outside valid index bounds.",
        "KeyError": "The requested key was not found inside the dictionary.",
        "EOFError": "Your code called input() more times than the lines provided in Sample Stdin.",
    }
    return guides.get(exc_type_name, f"Execution stopped due to {exc_type_name}: {exc_msg}")

def safe_repr(v, limit=140):
    try:
        rep = repr(v)
        return rep if len(rep) <= limit else rep[:limit - 3] + "..."
    except Exception:
        return "<unprintable>"

def capture_heap_obj(v, heap):
    tname = type(v).__name__
    if tname not in ("list", "dict", "tuple", "set"):
        return None
    oid = hex(id(v))
    if oid in heap:
        return oid
    obj = {"id": oid, "type": tname, "repr": safe_repr(v, 160)}
    try:
        if tname in ("list", "tuple", "set"):
            items = list(v)[:20]
            obj["items"] = [safe_repr(x, 60) for x in items]
        elif tname == "dict":
            entries = []
            for k, val in list(v.items())[:20]:
                entries.append([safe_repr(k, 40), safe_repr(val, 60)])
            obj["entries"] = entries
    except Exception:
        pass
    heap[oid] = obj
    return oid

def serialize_locals(frame_locals, heap):
    out = {}
    for k, v in frame_locals.items():
        if k.startswith("__") or callable(v) or type(v).__name__ == "module":
            continue
        tname = type(v).__name__
        ref_id = capture_heap_obj(v, heap)
        entry = {"value": safe_repr(v, 120), "type": tname}
        if ref_id:
            entry["refId"] = ref_id
        out[str(k)] = entry
    return out

def build_frames(frame, heap):
    stack = []
    frames = []
    f = frame
    while f is not None:
        if f.f_code.co_filename == "<student_code>":
            raw_name = f.f_code.co_name
            display_name = "<module>" if raw_name == "<module>" else raw_name + "()"
            stack.append(display_name)
            frames.append({
                "name": display_name,
                "line": f.f_lineno,
                "locals": serialize_locals(f.f_locals, heap),
            })
        f = f.f_back
    stack.reverse()
    frames.reverse()
    return stack, frames

PREV_FRAME_LOCALS = {}

def compute_diff(frame_key, current_locals):
    prev = PREV_FRAME_LOCALS.get(frame_key)
    created = []
    updated = []
    deleted = []
    prev_values = {}
    if prev is None:
        created = list(current_locals.keys())
    else:
        for k, info in current_locals.items():
            if k not in prev:
                created.append(k)
            elif prev[k].get("value") != info.get("value") or prev[k].get("type") != info.get("type"):
                updated.append(k)
                prev_values[k] = prev[k].get("value", "")
        for k in prev.keys():
            if k not in current_locals:
                deleted.append(k)
    PREV_FRAME_LOCALS[frame_key] = {k: dict(v) for k, v in current_locals.items()}
    return {"created": created, "updated": updated, "deleted": deleted}, prev_values

def build_flowchart(tree, src):
    src_lines = src.splitlines()
    nodes = [{"id": "start", "kind": "start", "label": "Start", "line": 1, "scope": "<module>"}]
    edges = []
    line_to_node = {}
    counter = [0]

    def new_id(prefix):
        counter[0] += 1
        return f"{prefix}_{counter[0]}"

    def trim(txt, lim=36):
        txt = " ".join(txt.strip().split())
        return txt if len(txt) <= lim else txt[:lim - 3] + "..."

    def connect_all(outs, target_id):
        for from_id, edge_kind, edge_label in outs:
            edges.append({"from": from_id, "to": target_id, "kind": edge_kind, **({"label": edge_label} if edge_label else {})})

    def has_input_call(node):
        for n in ast.walk(node):
            if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id == "input":
                return True
        return False

    def build_stmts(stmts, incoming, scope):
        cur_outs = incoming
        for stmt in stmts:
            ln = getattr(stmt, "lineno", 1)
            raw = src_lines[ln - 1].strip() if 0 <= ln - 1 < len(src_lines) else ""
            if isinstance(stmt, ast.If):
                test_src = ast.get_source_segment(src, stmt.test) or raw
                dec_id = new_id("if")
                nodes.append({"id": dec_id, "kind": "decision", "label": f"{trim(test_src, 28)} ?", "line": ln, "scope": scope})
                line_to_node.setdefault(ln, dec_id)
                connect_all(cur_outs, dec_id)

                yes_outs = build_stmts(stmt.body, [(dec_id, "yes", "True")], scope)
                if stmt.orelse:
                    no_outs = build_stmts(stmt.orelse, [(dec_id, "no", "False")], scope)
                    cur_outs = yes_outs + no_outs
                else:
                    cur_outs = yes_outs + [(dec_id, "no", "False")]
            elif isinstance(stmt, ast.For):
                target_src = ast.get_source_segment(src, stmt.target) or "item"
                iter_src = ast.get_source_segment(src, stmt.iter) or "items"
                dec_id = new_id("for")
                nodes.append({"id": dec_id, "kind": "decision", "label": f"for {trim(target_src, 10)} in {trim(iter_src, 18)} ?", "line": ln, "scope": scope})
                line_to_node.setdefault(ln, dec_id)
                connect_all(cur_outs, dec_id)
                body_outs = build_stmts(stmt.body, [(dec_id, "yes", "Next item")], scope)
                for b_id, b_kind, b_lbl in body_outs:
                    edges.append({"from": b_id, "to": dec_id, "kind": "loop_back", "label": "Repeat" if b_kind == "next" else b_lbl})
                cur_outs = [(dec_id, "no", "Loop done")]
            elif isinstance(stmt, ast.While):
                test_src = ast.get_source_segment(src, stmt.test) or "cond"
                dec_id = new_id("while")
                nodes.append({"id": dec_id, "kind": "decision", "label": f"while {trim(test_src, 24)} ?", "line": ln, "scope": scope})
                line_to_node.setdefault(ln, dec_id)
                connect_all(cur_outs, dec_id)
                body_outs = build_stmts(stmt.body, [(dec_id, "yes", "True")], scope)
                for b_id, b_kind, b_lbl in body_outs:
                    edges.append({"from": b_id, "to": dec_id, "kind": "loop_back", "label": "Repeat" if b_kind == "next" else b_lbl})
                cur_outs = [(dec_id, "no", "False")]
            elif isinstance(stmt, ast.FunctionDef):
                args = ", ".join(a.arg for a in stmt.args.args)
                fn_id = new_id("def")
                nodes.append({"id": fn_id, "kind": "function", "label": trim(f"def {stmt.name}({args})", 32), "line": ln, "scope": scope})
                line_to_node.setdefault(ln, fn_id)
                connect_all(cur_outs, fn_id)
                # Map inner function lines to readable flowchart nodes as well
                fn_end_outs = build_stmts(stmt.body, [], stmt.name)
                cur_outs = [(fn_id, "next", "")]
            elif isinstance(stmt, ast.Return):
                val_src = ast.get_source_segment(src, stmt.value) if stmt.value else "None"
                nid = new_id("ret")
                nodes.append({"id": nid, "kind": "output", "label": trim(f"return {val_src}", 32), "line": ln, "scope": scope})
                line_to_node.setdefault(ln, nid)
                connect_all(cur_outs, nid)
                cur_outs = [(nid, "next", "")]
            else:
                kind = "process"
                if has_input_call(stmt):
                    kind = "input"
                elif isinstance(stmt, ast.Expr) and isinstance(stmt.value, ast.Call):
                    fn_src = ast.get_source_segment(src, stmt.value.func) or ""
                    if fn_src == "print":
                        kind = "output"
                nid = new_id("stmt")
                nodes.append({"id": nid, "kind": kind, "label": trim(raw or "statement", 34), "line": ln, "scope": scope})
                line_to_node.setdefault(ln, nid)
                connect_all(cur_outs, nid)
                cur_outs = [(nid, "next", "")]
        return cur_outs

    tail_outs = build_stmts(tree.body, [("start", "next", "")], "<module>")
    end_ln = max(1, len(src_lines))
    nodes.append({"id": "end", "kind": "end", "label": "End", "line": end_ln, "scope": "<module>"})
    connect_all(tail_outs, "end")
    return {"nodes": nodes, "edges": edges}, line_to_node

def build_ast_line_map(tree, src):
    src_lines = src.splitlines()
    line_map = {}
    for node in ast.walk(tree):
        ln = getattr(node, "lineno", None)
        if not ln:
            continue
        if isinstance(node, ast.If):
            test_src = ast.get_source_segment(src, node.test) or src_lines[ln - 1].strip()
            body_lines = {getattr(n, "lineno", None) for b in node.body for n in ast.walk(b) if getattr(n, "lineno", None)}
            else_lines = {getattr(n, "lineno", None) for b in node.orelse for n in ast.walk(b) if getattr(n, "lineno", None)}
            is_elif = ln - 1 < len(src_lines) and src_lines[ln - 1].lstrip().startswith("elif ")
            line_map[ln] = {"kind": "elif" if is_elif else "if", "cond": test_src, "body_lines": body_lines, "else_lines": else_lines}
        elif isinstance(node, ast.While) and ln not in line_map:
            test_src = ast.get_source_segment(src, node.test) or src_lines[ln - 1].strip()
            body_lines = {getattr(n, "lineno", None) for b in node.body for n in ast.walk(b) if getattr(n, "lineno", None)}
            line_map[ln] = {"kind": "while", "cond": test_src, "body_lines": body_lines}
        elif isinstance(node, ast.For) and ln not in line_map:
            target_src = ast.get_source_segment(src, node.target) or "item"
            iter_src = ast.get_source_segment(src, node.iter) or "iterable"
            body_lines = {getattr(n, "lineno", None) for b in node.body for n in ast.walk(b) if getattr(n, "lineno", None)}
            line_map[ln] = {"kind": "for", "target": target_src, "iter": iter_src, "body_lines": body_lines}
        elif isinstance(node, ast.FunctionDef) and ln not in line_map:
            args = [a.arg for a in node.args.args]
            line_map[ln] = {"kind": "def", "name": node.name, "args": args}
        elif isinstance(node, ast.Return) and ln not in line_map:
            val_src = ast.get_source_segment(src, node.value) if node.value else "None"
            line_map[ln] = {"kind": "return", "expr": val_src or "None"}
        elif isinstance(node, (ast.Assign, ast.AugAssign, ast.AnnAssign)) and ln not in line_map:
            line_map[ln] = {"kind": "assign", "raw": src_lines[ln - 1].strip() if ln - 1 < len(src_lines) else ""}
        elif isinstance(node, ast.Delete) and ln not in line_map:
            line_map[ln] = {"kind": "delete", "raw": src_lines[ln - 1].strip() if ln - 1 < len(src_lines) else ""}
        elif isinstance(node, ast.Expr) and isinstance(node.value, ast.Call) and ln not in line_map:
            fn_src = ast.get_source_segment(src, node.value.func) or ""
            line_map[ln] = {"kind": "print" if fn_src == "print" else "call_expr", "fn": fn_src, "raw": src_lines[ln - 1].strip() if ln - 1 < len(src_lines) else ""}
    return line_map

LINE_META = {}
LINE_TO_FLOW = {}

def sync_and_enrich_steps(raw_steps, src):
    src_lines = src.splitlines()
    # Drop dummy initial <module> call step at line 0 so Step 1 immediately highlights Line 1!
    cleaned = [s for s in raw_steps if not (s.get("functionName") == "<module>" and s.get("event") == "call")]
    for i, st in enumerate(cleaned):
        st["step"] = i + 1

    # Snapshot post-line state onto each 'line' event so variables & output match the executed line right away
    enriched = []
    for idx, st in enumerate(cleaned):
        copy_st = dict(st)
        ev = copy_st.get("event")
        ln = copy_st.get("line", 1)
        fn = copy_st.get("functionName", "<module>")
        fn_label = "main program" if fn == "<module>" else f"{fn}()"
        meta = LINE_META.get(ln, {})
        raw_line = src_lines[ln - 1].strip() if 0 <= ln - 1 < len(src_lines) else ""
        next_step = cleaned[idx + 1] if idx + 1 < len(cleaned) else None

        # Find immediate post-line state at same call stack depth
        same_depth_next = None
        if ev == "line" and next_step and len(next_step.get("stack", [])) == len(copy_st.get("stack", [])) and next_step.get("event") in ("line", "return"):
            same_depth_next = next_step

        if same_depth_next:
            copy_st["locals"] = same_depth_next.get("locals", copy_st.get("locals", {}))
            copy_st["heap"] = same_depth_next.get("heap", copy_st.get("heap", {}))
            copy_st["frames"] = same_depth_next.get("frames", copy_st.get("frames", []))
            copy_st["changedVars"] = same_depth_next.get("changedVars", copy_st.get("changedVars", {}))
            copy_st["previousValues"] = same_depth_next.get("previousValues", copy_st.get("previousValues", {}))
            copy_st["stdout"] = same_depth_next.get("stdout", copy_st.get("stdout", ""))
        elif ev == "line" and next_step and len(next_step.get("stdout", "")) > len(copy_st.get("stdout", "")):
            copy_st["stdout"] = next_step.get("stdout", "")

        cur_out = st.get("stdout", "")
        post_out = copy_st.get("stdout", "")
        out_delta = post_out[len(cur_out):].strip() if len(post_out) > len(cur_out) else ""

        changed = copy_st.get("changedVars") or {}
        created = changed.get("created") or []
        updated = changed.get("updated") or []
        deleted = changed.get("deleted") or []
        prev_vals = copy_st.get("previousValues") or {}
        loc = copy_st.get("locals") or {}

        flow_id = "end" if (fn == "<module>" and ev == "return") else LINE_TO_FLOW.get(ln)
        flow_branch = None
        title = f"Line {ln}"
        what = ""
        why = ""
        next_txt = ""
        effect = ""

        if ev == "exception":
            title = "Runtime Error"
            what = f"Python raised {copy_st.get('error', 'an error')} while running line {ln}."
            why = "An invalid operation or undefined reference interrupted normal execution."
            next_txt = "Execution halts at this line so you can inspect the variable state above."
            effect = copy_st.get("error", "Error")
            copy_st["explanation"] = what
        elif ev == "return" and fn == "<module>":
            title = "Program Finished"
            what = "All top-level statements in the Python program have finished executing."
            why = "Python reached the end of the main module cleanly."
            next_txt = "No further steps — inspect the final variables and output console."
            effect = f"Final output length: {len(post_out)} char(s)."
            copy_st["explanation"] = what
            copy_st["flowNodeId"] = "end"
            copy_st["stepDetail"] = {"title": title, "what": what, "why": why, "nextStep": next_txt, "effect": effect}
            enriched.append(copy_st)
            continue
        elif ev == "call":
            params_str = ", ".join(f"{k}={v.get('value')}" for k, v in list(loc.items())[:5])
            title = f"Call {fn_label}"
            what = f"Python calls {fn_label} and pushes a new local frame onto the Call Stack."
            why = f"Arguments are bound to local parameters ({params_str or 'no args'}) before executing the function body."
            next_txt = f"Executes the first statement inside {fn_label}."
            effect = f"Active stack depth: {len(copy_st.get('stack', []))}"
            copy_st["explanation"] = what + (f" ({params_str})" if params_str else "")
        elif ev == "return":
            ret_val = copy_st.get("returnValue", "None")
            title = f"Return from {fn_label}"
            what = f"{fn_label} returns {ret_val} back to its caller."
            why = "A function finishes on return (or reaches the end of its body) and pops its stack frame."
            next_txt = f"Resumes execution in caller with return value {ret_val}."
            effect = f"Returned {ret_val}"
            copy_st["explanation"] = what
        else:
            kind = meta.get("kind")
            if kind in ("if", "elif"):
                cond = meta.get("cond", raw_line)
                body_lines = meta.get("body_lines") or set()
                entered = bool(next_step and next_step.get("line") in body_lines)
                flow_branch = "yes" if entered else "no"
                label = "elif" if kind == "elif" else "if"
                title = f"Evaluate {label} Condition"
                if entered:
                    what = f"Python checks '{cond}'. The condition evaluates to True."
                    why = "Conditional branches only enter their indented body when the boolean test is True."
                    next_txt = f"Enters the {label} block at line {next_step.get('line')}."
                    effect = f"Condition '{cond}' -> True (Yes branch selected)"
                else:
                    what = f"Python checks '{cond}'. The condition evaluates to False."
                    why = "Because this test is False, Python skips its body cleanly."
                    next_txt = "Continues to elif/else or the next statement after this block."
                    effect = f"Condition '{cond}' -> False (No branch selected)"
            elif kind == "while":
                cond = meta.get("cond", raw_line)
                body_lines = meta.get("body_lines") or set()
                entered = bool(next_step and next_step.get("line") in body_lines)
                flow_branch = "yes" if entered else "no"
                title = "While Loop Condition"
                if entered:
                    what = f"Python evaluates while condition '{cond}'. It is True."
                    why = "While loops repeat their body as long as the test remains True."
                    next_txt = "Runs the loop body, then loops back to re-check the condition."
                    effect = "Entered loop iteration"
                else:
                    what = f"Python evaluates while condition '{cond}'. It is False."
                    why = "Once the while test becomes False, repetition stops cleanly."
                    next_txt = "Exits the while loop to the next statement."
                    effect = "Loop terminated cleanly"
            elif kind == "for":
                target = meta.get("target", "item")
                it = meta.get("iter", "iterable")
                body_lines = meta.get("body_lines") or set()
                entered = bool(next_step and next_step.get("line") in body_lines)
                flow_branch = "yes" if entered else "no"
                title = "For Loop Iteration" if target in prev_vals or target in updated else "For Loop Initialization"
                if entered:
                    val_str = loc.get(target, {}).get("value")
                    if target in updated and prev_vals.get(target):
                        what = f"Python fetches the next item from {it}. Variable '{target}' changes from {prev_vals[target]} to {val_str}."
                    elif val_str is not None:
                        what = f"Python starts/advances the for loop over {it} and assigns '{target}' = {val_str}."
                    else:
                        what = f"Python advances the for loop over {it} for '{target}'."
                    why = f"A for loop steps through each element of {it} one item per pass."
                    next_txt = f"Executes the loop body starting at line {next_step.get('line')}."
                    effect = f"{target} = {val_str}" if val_str is not None else "Next iteration"
                else:
                    what = f"Python finished processing every element in {it}."
                    why = "There are no remaining items to iterate over."
                    next_txt = "Exits the for loop cleanly."
                    effect = f"Loop over {it} complete"
            elif kind == "def":
                title = f"Define {meta.get('name')}()"
                what = f"Python creates function '{meta.get('name')}({', '.join(meta.get('args', []))})' in memory."
                why = "Function bodies do NOT execute during 'def' — Python saves them to run when called later."
                next_txt = "Moves past the function body to the next statement."
                effect = f"Function {meta.get('name')}() registered"
            elif kind == "print":
                title = "Display Output (print)"
                what = f"Python evaluates {raw_line} and sends formatted text to Output Console."
                why = "print() renders values to standard output cleanly."
                next_txt = "Advances to the next line or loops back."
                effect = f"Printed: {out_delta}" if out_delta else "Executed print statement"
            else:
                if created:
                    first = created[0]
                    title = "Variable Creation" if first in loc else "Statement Execution"
                    what = f"Python executes '{raw_line}' and creates variable {', '.join(f'{k} = {loc[k].get(\"value\")} ({loc[k].get(\"type\")})' for k in created if k in loc)}."
                    why = "Variables bind names to objects in memory so later lines can read or update them."
                    effect = ", ".join(f"+ {k} = {loc[k].get('value')}" for k in created if k in loc)
                elif updated:
                    title = "Variable Update"
                    what = f"Python executes '{raw_line}' and updates {', '.join(f'{k} from {prev_vals[k]} to {loc[k].get(\"value\")}' if k in prev_vals and prev_vals[k] != '' else f'{k} to {loc[k].get(\"value\")}' for k in updated if k in loc)}."
                    why = "Assigning or mutating updates the stored state for upcoming lines."
                    effect = ", ".join(f"{k}: {prev_vals.get(k, '?')} -> {loc[k].get('value')}" for k in updated if k in loc)
                else:
                    title = "Execute Statement"
                    what = f"Python executes line {ln}: {raw_line}."
                    why = "Advances program flow sequentially."
                    effect = f"Displayed: {out_delta}" if out_delta else "Statement completed"
                next_txt = f"Proceeds to line {next_step.get('line')}." if next_step and next_step.get("line") else "Prepares to finish program."

            copy_st["explanation"] = what + (f" Output: {out_delta}" if out_delta and kind != "print" else "")

        if next_step and next_step.get("line", 9999) < ln and next_step.get("functionName") == fn and ev == "line":
            flow_branch = flow_branch or "loop"

        copy_st["flowNodeId"] = flow_id
        copy_st["flowBranch"] = flow_branch
        copy_st["stepDetail"] = {
            "title": title,
            "what": what,
            "why": why,
            "nextStep": next_txt,
            "effect": effect or "State synchronized",
        }
        enriched.append(copy_st)

    return enriched

def tracer(frame, event, arg):
    global TRUNCATED
    if frame.f_code.co_filename != "<student_code>":
        return tracer
    if frame.f_code.co_name == "<module>" and event == "call":
        return tracer
    if event in ("line", "call", "return", "exception"):
        if len(STEPS) >= MAX_STEPS:
            TRUNCATED = True
            return None
        heap = {}
        stack, frames = build_frames(frame, heap)
        cur_locals = frames[-1]["locals"] if frames else serialize_locals(frame.f_locals, heap)
        frame_key = f"{len(frames)}:{frame.f_code.co_name}"
        diff, prev_vals = compute_diff(frame_key, cur_locals)
        if event == "return" and frame_key in PREV_FRAME_LOCALS:
            del PREV_FRAME_LOCALS[frame_key]
        err_text = None
        if event == "exception" and arg:
            err_text = f"{arg[0].__name__}: {arg[1]}"
        step_obj = {
            "step": len(STEPS) + 1,
            "line": frame.f_lineno,
            "event": event,
            "functionName": frame.f_code.co_name,
            "stack": stack,
            "frames": frames,
            "locals": cur_locals,
            "heap": heap,
            "changedVars": diff,
            "previousValues": prev_vals,
            "stdout": STDOUT_BUF.getvalue(),
        }
        if event == "return":
            step_obj["returnValue"] = safe_repr(arg, 120)
        if err_text:
            step_obj["error"] = err_text
        STEPS.append(step_obj)
    return tracer

_STDIN_LINES = STDIN_TEXT.splitlines()
_STDIN_IDX = 0
def _cb_trace_input(prompt=""):
    global _STDIN_IDX
    if prompt is not None and str(prompt) != "":
        STDOUT_BUF.write(str(prompt))
    if _STDIN_IDX >= len(_STDIN_LINES):
        raise EOFError("Not enough Sample Stdin lines for input() call")
    val = _STDIN_LINES[_STDIN_IDX]
    _STDIN_IDX += 1
    STDOUT_BUF.write(val + "\\n")
    return val

builtins.input = _cb_trace_input
old_stdout = sys.stdout
old_stdin = sys.stdin
sys.stdout = STDOUT_BUF
sys.stdin = io.StringIO(STDIN_TEXT)
ns = {"__name__": "__main__"}
err_msg = ""
err_info = None
unsupported_reasons = []
needs_input = False
flowchart_data = {"nodes": [{"id": "start", "kind": "start", "label": "Start", "line": 1}, {"id": "end", "kind": "end", "label": "End", "line": 1}], "edges": [{"from": "start", "to": "end", "kind": "next"}]}

try:
    tree = ast.parse(USER_CODE, filename="<student_code>", mode="exec")
    unsupported_reasons, needs_input = check_unsupported(tree, bool(STDIN_TEXT.strip()))
    flowchart_data, LINE_TO_FLOW = build_flowchart(tree, USER_CODE)
    if not unsupported_reasons:
        LINE_META = build_ast_line_map(tree, USER_CODE)
        compiled = compile(tree, "<student_code>", "exec")
        sys.settrace(tracer)
        exec(compiled, ns, ns)
except SyntaxError as se:
    err_msg = traceback.format_exc()
    err_info = {
        "line": se.lineno or 1,
        "type": "SyntaxError",
        "message": str(se.msg),
        "explanation": explain_python_error("SyntaxError", str(se.msg)),
    }
except Exception as ex:
    err_msg = traceback.format_exc()
    exc_name = type(ex).__name__
    tb_lines = traceback.extract_tb(ex.__traceback__)
    student_line = 1
    for frame_tb in reversed(tb_lines):
        if frame_tb.filename == "<student_code>":
            student_line = frame_tb.lineno
            break
    err_info = {
        "line": student_line,
        "type": exc_name,
        "message": str(ex),
        "explanation": explain_python_error(exc_name, str(ex)),
    }
finally:
    sys.settrace(None)
    sys.stdout = old_stdout
    sys.stdin = old_stdin
    STEPS = sync_and_enrich_steps(STEPS, USER_CODE)

print("__CODEBLOOM_TRACE_START__")
print(json.dumps({
    "steps": STEPS,
    "stdout": STDOUT_BUF.getvalue(),
    "stderr": err_msg,
    "flowchart": flowchart_data,
    "errorInfo": err_info,
    "needsInput": needs_input,
    "unsupported": len(unsupported_reasons) > 0,
    "unsupportedReasons": unsupported_reasons,
    "truncated": TRUNCATED
}))
`;

  const result = await executePython(tracerScript, stdin);
  const marker = '__CODEBLOOM_TRACE_START__';
  const idx = result.stdout.indexOf(marker);
  if (idx === -1) {
    return { steps: [], stdout: result.stdout, stderr: result.stderr || 'Failed to capture Python execution trace.' };
  }
  try {
    const jsonPart = result.stdout.slice(idx + marker.length).trim();
    const parsed = JSON.parse(jsonPart) as {
      steps: TraceStep[];
      stdout: string;
      stderr: string;
      flowchart?: FlowchartGraph;
      errorInfo?: TraceErrorInfo | null;
      needsInput?: boolean;
      unsupported?: boolean;
      unsupportedReasons?: string[];
      truncated?: boolean;
    };
    return {
      steps: parsed.steps || [],
      stdout: parsed.stdout || '',
      stderr: parsed.stderr || result.stderr || '',
      flowchart: parsed.flowchart,
      errorInfo: parsed.errorInfo || null,
      needsInput: Boolean(parsed.needsInput),
      unsupported: Boolean(parsed.unsupported),
      unsupportedReasons: parsed.unsupportedReasons || [],
      truncated: Boolean(parsed.truncated),
    };
  } catch {
    return { steps: [], stdout: result.stdout, stderr: result.stderr || 'Malformed trace payload from sandbox.' };
  }
}

export async function runTestCases(
  studentCode: string,
  testCases: Array<{ input: string; expected: string }>
): Promise<{
  allPassed: boolean;
  results: Array<{ input: string; expected: string; actual: string; passed: boolean; error?: string }>;
  stdout: string;
  stderr: string;
}> {
  if (!testCases || testCases.length === 0) {
    const execRes = await executePython(studentCode);
    return {
      allPassed: execRes.exitCode === 0,
      results: [],
      stdout: execRes.stdout,
      stderr: execRes.stderr,
    };
  }

  const encodedCode = Buffer.from(studentCode, 'utf8').toString('base64');
  const encodedTests = Buffer.from(JSON.stringify(testCases), 'utf8').toString('base64');

  const harness = `
import ast, json, base64, io, sys, traceback

CODE = base64.b64decode("${encodedCode}").decode("utf-8")
TESTS = json.loads(base64.b64decode("${encodedTests}").decode("utf-8"))

ns = {}
buf = io.StringIO()
old_out = sys.stdout
sys.stdout = buf
compile_err = ""
try:
    exec(compile(CODE, "<solution>", "exec"), ns, ns)
except Exception:
    compile_err = traceback.format_exc()
finally:
    sys.stdout = old_out

results = []
if compile_err:
    for tc in TESTS:
        results.append({"input": tc["input"], "expected": tc["expected"], "actual": "", "passed": False, "error": compile_err.strip().splitlines()[-1]})
else:
    fn = ns.get("solve")
    if not callable(fn):
        for tc in TESTS:
            results.append({"input": tc["input"], "expected": tc["expected"], "actual": "", "passed": False, "error": "Function solve(...) not found"})
    else:
        for tc in TESTS:
            try:
                call_expr = ast.parse(f"_cb_call({tc['input']})", mode="eval").body
                args = tuple(eval(compile(ast.Expression(a), "<tc_arg>", "eval"), ns) for a in call_expr.args)
                actual_val = fn(*args)
                actual_str = str(actual_val)
                passed = actual_str.strip() == str(tc["expected"]).strip()
                results.append({"input": tc["input"], "expected": tc["expected"], "actual": actual_str, "passed": passed})
            except Exception as e:
                results.append({"input": tc["input"], "expected": tc["expected"], "actual": "", "passed": False, "error": f"{type(e).__name__}: {e}"})

print("__CB_TEST_RESULTS__")
print(json.dumps({"results": results, "stdout": buf.getvalue(), "stderr": compile_err}))
`;

  const execRes = await executePython(harness);
  const marker = '__CB_TEST_RESULTS__';
  const idx = execRes.stdout.indexOf(marker);
  if (idx === -1) {
    return {
      allPassed: false,
      results: testCases.map((t) => ({ input: t.input, expected: t.expected, actual: '', passed: false, error: execRes.stderr || 'Execution failed' })),
      stdout: execRes.stdout,
      stderr: execRes.stderr,
    };
  }
  const parsed = JSON.parse(execRes.stdout.slice(idx + marker.length).trim()) as {
    results: Array<{ input: string; expected: string; actual: string; passed: boolean; error?: string }>;
    stdout: string;
    stderr: string;
  };
  return {
    allPassed: parsed.results.length > 0 && parsed.results.every((r) => r.passed),
    results: parsed.results,
    stdout: parsed.stdout,
    stderr: parsed.stderr || execRes.stderr,
  };
}

// ==================== INTERACTIVE STREAMING PYTHON SESSIONS (LIVE input()) ====================
const INPUT_MARKER = '\x1e__CB_INPUT_REQ__\x1e';

export interface InteractiveEvent {
  seq: number;
  type: 'stdout' | 'stderr' | 'input_request' | 'exit' | 'stopped';
  text?: string;
  exitCode?: number;
  executionTimeMs?: number;
}

interface ActiveSession {
  id: string;
  userId: string;
  streamToken: string;
  code: string;
  tempDir: string;
  child: ChildProcess;
  startedAt: number;
  waitingForInput: boolean;
  finished: boolean;
  stdoutAccum: string;
  stderrAccum: string;
  stdinAccum: string;
  events: InteractiveEvent[];
  listeners: Set<Response>;
  runTimer: ReturnType<typeof setTimeout> | null;
  idleTimer: ReturnType<typeof setTimeout> | null;
  onFinish?: (summary: {
    stdout: string;
    stderr: string;
    stdin: string;
    exitCode: number;
    executionTimeMs: number;
  }) => void;
}

const activeSessions = new Map<string, ActiveSession>();

function emitSessionEvent(sess: ActiveSession, evt: Omit<InteractiveEvent, 'seq'>) {
  const full: InteractiveEvent = { ...evt, seq: sess.events.length };
  sess.events.push(full);
  const frame = `data: ${JSON.stringify(full)}\n\n`;
  for (const res of sess.listeners) {
    res.write(frame);
  }
}

function armRunTimer(sess: ActiveSession) {
  if (sess.runTimer) clearTimeout(sess.runTimer);
  if (sess.idleTimer) clearTimeout(sess.idleTimer);
  sess.runTimer = setTimeout(() => {
    if (sess.finished || sess.waitingForInput) return;
    emitSessionEvent(sess, {
      type: 'stderr',
      text: '\nExecution timed out after 8000ms (infinite loop or heavy computation blocked).',
    });
    sess.stderrAccum += '\nExecution timed out after 8000ms.';
    sess.child.kill('SIGKILL');
  }, 8000);
}

function armInputIdleTimer(sess: ActiveSession) {
  if (sess.runTimer) clearTimeout(sess.runTimer);
  if (sess.idleTimer) clearTimeout(sess.idleTimer);
  sess.idleTimer = setTimeout(() => {
    if (sess.finished) return;
    emitSessionEvent(sess, {
      type: 'stderr',
      text: '\nInteractive session closed after 90s waiting for input.',
    });
    sess.child.kill('SIGKILL');
  }, 90000);
}

export async function createInteractiveSession(params: {
  code: string;
  userId: string;
  initialStdin?: string;
  onFinish?: ActiveSession['onFinish'];
}): Promise<{ sessionId: string; streamToken: string }> {
  const sessionId = crypto.randomUUID();
  const streamToken = crypto.randomBytes(20).toString('hex');
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'codebloom-live-'));
  const runnerPath = path.join(tempDir, '_interactive_runner.py');
  const pythonBin = process.env.PYTHON_BIN || (process.platform === 'win32' ? 'python' : 'python3');
  const encodedCode = Buffer.from(params.code, 'utf8').toString('base64');
  const normalizedInitStdin = (params.initialStdin || '').replace(/\r\n/g, '\n');
  const initialLines = normalizedInitStdin ? normalizedInitStdin.split('\n') : [];
  if (initialLines.length > 0 && initialLines[initialLines.length - 1] === '') {
    initialLines.pop();
  }
  const encodedInitLines = Buffer.from(JSON.stringify(initialLines), 'utf8').toString('base64');
  const safeTempDir = JSON.stringify(path.resolve(tempDir));

  const runnerSource = `import sys, os, base64, json, traceback, builtins

SANDBOX_DIR = os.path.abspath(${safeTempDir})
BLOCKED_EVENTS = {
    "os.system", "os.exec", "os.spawn", "os.fork", "os.posix_spawn",
    "subprocess.Popen", "ctypes.dlopen", "ctypes.dlsym",
    "socket.connect", "socket.bind", "socket.getaddrinfo",
    "shutil.rmtree", "winreg.CreateKey", "winreg.SetValue",
}

def _codebloom_audit(event, args):
    if event in BLOCKED_EVENTS:
        raise PermissionError(f"Sandbox security policy blocked '{event}'")
    if event == "open" and len(args) >= 2:
        target, mode = args[0], str(args[1])
        if any(ch in mode for ch in ("w", "a", "x", "+")) and isinstance(target, str):
            resolved = os.path.abspath(target)
            if not resolved.startswith(SANDBOX_DIR):
                raise PermissionError("Sandbox allows writing files only inside temporary workspace")

_INITIAL_LINES = json.loads(base64.b64decode("${encodedInitLines}").decode("utf-8"))
_INITIAL_IDX = 0

def _cb_input(prompt=""):
    global _INITIAL_IDX
    if prompt is not None and str(prompt) != "":
        sys.stdout.write(str(prompt))
        sys.stdout.flush()
    if _INITIAL_IDX < len(_INITIAL_LINES):
        val = str(_INITIAL_LINES[_INITIAL_IDX])
        _INITIAL_IDX += 1
        sys.stdout.write(val + "\\n")
        sys.stdout.flush()
        return val
    sys.stdout.write("${INPUT_MARKER}\\n")
    sys.stdout.flush()
    line = sys.stdin.readline()
    if line == "":
        raise EOFError("EOF when reading a line")
    return line.rstrip("\\r\\n")

builtins.input = _cb_input
_USER_SRC = base64.b64decode("${encodedCode}").decode("utf-8")
sys.addaudithook(_codebloom_audit)
_ns = {"__name__": "__main__"}
try:
    _compiled = compile(_USER_SRC, "main.py", "exec")
    exec(_compiled, _ns, _ns)
except SystemExit as _se:
    sys.exit(_se.code if isinstance(_se.code, int) else 0)
except Exception:
    traceback.print_exc()
    sys.exit(1)
`;

  await fs.writeFile(runnerPath, runnerSource, 'utf8');

  const child = spawn(pythonBin, ['-I', '-B', '-u', runnerPath], {
    cwd: tempDir,
    stdio: ['pipe', 'pipe', 'pipe'],
    env: {
      PATH: process.env.PATH || '',
      SYSTEMROOT: process.env.SYSTEMROOT || '',
      PYTHONIOENCODING: 'utf-8',
      PYTHONUTF8: '1',
    },
    windowsHide: true,
  });

  const sess: ActiveSession = {
    id: sessionId,
    userId: params.userId,
    streamToken,
    code: params.code,
    tempDir,
    child,
    startedAt: Date.now(),
    waitingForInput: false,
    finished: false,
    stdoutAccum: '',
    stderrAccum: '',
    stdinAccum: normalizedInitStdin ? `${normalizedInitStdin}\n` : '',
    events: [],
    listeners: new Set(),
    runTimer: null,
    idleTimer: null,
    onFinish: params.onFinish,
  };

  activeSessions.set(sessionId, sess);
  armRunTimer(sess);

  const MAX_BYTES = 64 * 1024;
  let pendingMarkerBuf = '';

  child.stdout.on('data', (chunk: Buffer) => {
    pendingMarkerBuf += chunk.toString('utf8');
    while (pendingMarkerBuf.length > 0) {
      const idx = pendingMarkerBuf.indexOf(INPUT_MARKER);
      if (idx === -1) {
        // Keep a tiny tail in case the marker straddles chunk boundaries
        const safeCut = Math.max(0, pendingMarkerBuf.length - INPUT_MARKER.length);
        if (safeCut > 0) {
          const slice = pendingMarkerBuf.slice(0, safeCut);
          pendingMarkerBuf = pendingMarkerBuf.slice(safeCut);
          if (sess.stdoutAccum.length < MAX_BYTES) {
            sess.stdoutAccum += slice;
            emitSessionEvent(sess, { type: 'stdout', text: slice });
          }
        }
        break;
      }

      const before = pendingMarkerBuf.slice(0, idx);
      if (before && sess.stdoutAccum.length < MAX_BYTES) {
        sess.stdoutAccum += before;
        emitSessionEvent(sess, { type: 'stdout', text: before });
      }
      // Consume marker plus optional trailing newline from Python's _cb_input
      let after = pendingMarkerBuf.slice(idx + INPUT_MARKER.length);
      if (after.startsWith('\r\n')) after = after.slice(2);
      else if (after.startsWith('\n')) after = after.slice(1);
      pendingMarkerBuf = after;

      sess.waitingForInput = true;
      armInputIdleTimer(sess);
      emitSessionEvent(sess, { type: 'input_request' });
    }
    // Flush remainder when it cannot be a partial marker prefix
    if (pendingMarkerBuf.length > 0 && !pendingMarkerBuf.includes('\x1e')) {
      const text = pendingMarkerBuf;
      pendingMarkerBuf = '';
      if (sess.stdoutAccum.length < MAX_BYTES) {
        sess.stdoutAccum += text;
        emitSessionEvent(sess, { type: 'stdout', text });
      }
    }
  });

  child.stderr.on('data', (chunk: Buffer) => {
    const text = chunk.toString('utf8');
    if (sess.stderrAccum.length < MAX_BYTES) {
      sess.stderrAccum += text;
      emitSessionEvent(sess, { type: 'stderr', text });
    }
  });

  child.on('error', (err) => {
    emitSessionEvent(sess, { type: 'stderr', text: `Failed to launch Python runtime: ${err.message}` });
  });

  child.on('close', (exitCode) => {
    if (pendingMarkerBuf.length > 0) {
      const clean = pendingMarkerBuf.replaceAll(INPUT_MARKER, '');
      if (clean) {
        sess.stdoutAccum += clean;
        emitSessionEvent(sess, { type: 'stdout', text: clean });
      }
      pendingMarkerBuf = '';
    }
    if (sess.runTimer) clearTimeout(sess.runTimer);
    if (sess.idleTimer) clearTimeout(sess.idleTimer);
    sess.finished = true;
    sess.waitingForInput = false;
    const elapsed = Date.now() - sess.startedAt;
    const codeNum = exitCode ?? 0;

    emitSessionEvent(sess, { type: 'exit', exitCode: codeNum, executionTimeMs: elapsed });
    for (const res of sess.listeners) {
      res.end();
    }
    sess.listeners.clear();

    if (sess.onFinish) {
      try {
        sess.onFinish({
          stdout: sess.stdoutAccum,
          stderr: sess.stderrAccum,
          stdin: sess.stdinAccum,
          exitCode: codeNum,
          executionTimeMs: elapsed,
        });
      } catch {
        // ignore callback errors
      }
    }

    void fs.rm(sess.tempDir, { recursive: true, force: true }).catch(() => {});
    setTimeout(() => activeSessions.delete(sessionId), 30000);
  });

  return { sessionId, streamToken };
}

export function attachInteractiveStream(
  sessionId: string,
  streamToken: string,
  req: Request,
  res: Response
): boolean {
  const sess = activeSessions.get(sessionId);
  if (!sess || sess.streamToken !== streamToken) return false;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  for (const evt of sess.events) {
    res.write(`data: ${JSON.stringify(evt)}\n\n`);
  }

  if (sess.finished) {
    res.end();
    return true;
  }

  sess.listeners.add(res);
  req.on('close', () => {
    sess.listeners.delete(res);
  });
  return true;
}

export function sendInteractiveInput(sessionId: string, userId: string, value: string): boolean {
  const sess = activeSessions.get(sessionId);
  if (!sess || sess.userId !== userId || sess.finished) return false;

  sess.waitingForInput = false;
  armRunTimer(sess);
  const normalized = value.replace(/\r\n/g, '\n');
  const payload = `${normalized}\n`;
  sess.stdinAccum += payload;
  sess.stdoutAccum += payload;
  emitSessionEvent(sess, { type: 'stdout', text: payload });
  sess.child.stdin?.write(payload);
  return true;
}

export function stopInteractiveSession(sessionId: string, userId: string): boolean {
  const sess = activeSessions.get(sessionId);
  if (!sess || sess.userId !== userId || sess.finished) return false;
  if (sess.runTimer) clearTimeout(sess.runTimer);
  if (sess.idleTimer) clearTimeout(sess.idleTimer);
  emitSessionEvent(sess, { type: 'stopped', text: '\n[Execution stopped by user]' });
  sess.child.kill('SIGKILL');
  return true;
}

export interface ProjectTestCase {
  label: string;
  assertCode: string;
}

export async function runProjectTests(
  code: string,
  testCases: ProjectTestCase[]
): Promise<{
  allPassed: boolean;
  stdout: string;
  stderr: string;
  results: Array<{ label: string; passed: boolean; error?: string }>;
}> {
  if (!testCases || testCases.length === 0) {
    const exec = await executePython(code, '');
    return {
      allPassed: exec.exitCode === 0,
      stdout: exec.stdout,
      stderr: exec.stderr,
      results: [
        {
          label: 'Script executes without runtime errors',
          passed: exec.exitCode === 0,
          error: exec.exitCode === 0 ? undefined : exec.stderr || 'Non-zero exit code',
        },
      ],
    };
  }

  const encodedCode = Buffer.from(code, 'utf8').toString('base64');
  const encodedTests = Buffer.from(JSON.stringify(testCases), 'utf8').toString('base64');
  const runner = `import base64, json, io, contextlib, traceback

_cb_code = base64.b64decode("${encodedCode}").decode("utf-8")
_cb_tests = json.loads(base64.b64decode("${encodedTests}").decode("utf-8"))
_cb_ns = {"__name__": "__main__"}
_cb_out = io.StringIO()
_cb_err = io.StringIO()
_cb_init_err = None

with contextlib.redirect_stdout(_cb_out), contextlib.redirect_stderr(_cb_err):
    try:
        exec(compile(_cb_code, "project.py", "exec"), _cb_ns)
    except Exception:
        _cb_init_err = traceback.format_exc(limit=3)

_cb_results = []
for _tc in _cb_tests:
    if _cb_init_err:
        _cb_results.append({"label": _tc["label"], "passed": False, "error": "Code raised an error before tests could run."})
        continue
    try:
        with contextlib.redirect_stdout(io.StringIO()):
            exec(compile(_tc["assertCode"], "test_suite.py", "exec"), _cb_ns)
        _cb_results.append({"label": _tc["label"], "passed": True})
    except AssertionError as _ae:
        msg = str(_ae).strip() or "Assertion failed — check expected return value or behavior."
        _cb_results.append({"label": _tc["label"], "passed": False, "error": msg})
    except Exception as _ex:
        _cb_results.append({"label": _tc["label"], "passed": False, "error": f"{type(_ex).__name__}: {_ex}"})

print(_cb_out.getvalue(), end="")
if _cb_init_err:
    print(_cb_init_err, end="")
print("__CB_PROJECT_TESTS__" + json.dumps(_cb_results))
`;

  const exec = await executePython(runner, '');
  const marker = '__CB_PROJECT_TESTS__';
  const idx = exec.stdout.lastIndexOf(marker);
  if (idx === -1) {
    return {
      allPassed: false,
      stdout: exec.stdout,
      stderr: exec.stderr || 'Syntax or runtime error prevented running project tests.',
      results: testCases.map((tc) => ({
        label: tc.label,
        passed: false,
        error: exec.stderr || 'Check Python syntax and fix errors before submitting.',
      })),
    };
  }

  const userStdout = exec.stdout.slice(0, idx).trimEnd();
  let parsedResults: Array<{ label: string; passed: boolean; error?: string }> = [];
  try {
    parsedResults = JSON.parse(exec.stdout.slice(idx + marker.length).trim());
  } catch {
    parsedResults = testCases.map((tc) => ({ label: tc.label, passed: false, error: 'Failed to parse test output.' }));
  }

  const allPassed = exec.exitCode === 0 && parsedResults.length > 0 && parsedResults.every((r) => r.passed);
  return {
    allPassed,
    stdout: userStdout,
    stderr: exec.stderr,
    results: parsedResults,
  };
}
