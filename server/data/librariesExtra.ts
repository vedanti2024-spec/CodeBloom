import type { LibraryCourseSeed } from './lessonTypes.ts';

export const LIBRARIES_EXTRA_SEED: LibraryCourseSeed[] = [
  {
    slug: 'fastapi',
    name: 'FastAPI',
    category: 'Web & APIs',
    difficulty: 'intermediate',
    prerequisites: ['Functions', 'Type Hints', 'JSON Handling'],
    prerequisiteLessonSlugs: ['functions', 'json-handling', 'working-with-apis'],
    requiredLevel: 'intermediate',
    introduction:
      'FastAPI is a modern, high-performance Python web framework for building REST APIs using standard Python type hints and Pydantic validation.',
    purposeAndUseCases:
      'Building typed production APIs, microservice backends, and AI model serving endpoints with automatic interactive Swagger docs.',
    installCommand: 'pip install fastapi uvicorn',
    runtimeNote:
      'Running an HTTP server with FastAPI + Uvicorn requires `pip install fastapi uvicorn` locally. The pure-Python type & schema simulation example runs natively in CodeBloom’s sandbox.',
    importantFunctions: [
      { name: 'FastAPI()', signature: 'app = FastAPI(title="My API")', summary: 'Creates the ASGI application instance.' },
      { name: '@app.get()', signature: '@app.get("/items/{item_id}")', summary: 'Registers an HTTP GET route with automatic path parsing.' },
      { name: '@app.post()', signature: '@app.post("/items", status_code=201)', summary: 'Registers an HTTP POST route validating JSON body via Pydantic.' },
      { name: 'HTTPException()', signature: 'raise HTTPException(status_code=404, detail="Not found")', summary: 'Returns clean structured HTTP error payloads.' },
    ],
    miniProjectTitle: 'Student Progress API Endpoint',
    miniProjectBrief:
      'Design typed GET/POST endpoints with Pydantic models, status codes, and automatic 422 validation errors.',
    orderIndex: 10,
    richContent: {
      learningObjectives: [
        'Define typed path parameters, query parameters, and JSON request bodies with Pydantic `BaseModel`.',
        'Understand how FastAPI generates automatic OpenAPI (`/docs`) documentation from Python type hints.',
        'Handle missing resources cleanly with `HTTPException`.',
      ],
      whyUseful:
        'FastAPI eliminates manual JSON parsing and repetitive validation boilerplate while delivering near-Go/Node performance via Starlette and ASGI.',
      importStatements: ['from fastapi import FastAPI, HTTPException', 'from pydantic import BaseModel'],
      importantFunctionsDetailed: [
        {
          name: 'FastAPI()',
          signature: 'app = FastAPI(title="...", version="1.0")',
          parameters: 'title, description, version',
          returns: 'FastAPI ASGI app instance',
          summary: 'Entrypoint object managing routes, middleware, dependency injection, and OpenAPI schema.',
        },
        {
          name: '@app.get() / @app.post()',
          signature: '@app.get("/students/{student_id}")',
          parameters: 'path string, status_code, response_model',
          returns: 'Route decorator',
          summary: 'Maps HTTP methods and URLs directly to Python functions.',
        },
        {
          name: 'BaseModel (Pydantic)',
          signature: 'class StudentIn(BaseModel): name: str; xp: int = 0',
          parameters: 'Typed class attributes with defaults/constraints',
          returns: 'Validated Python model',
          summary: 'Parses and validates incoming JSON payloads automatically, returning HTTP 422 on invalid fields.',
        },
      ],
      practicalExamples: [
        {
          title: 'Example 1: Typed Endpoint Logic (Sandbox Runnable)',
          code: `def get_student_profile(student_id: int, include_xp: bool = True) -> dict:\n    if student_id <= 0:\n        return {"error": "Invalid student_id", "status": 400}\n    data = {"id": student_id, "track": "Python"}\n    if include_xp:\n        data["xp"] = 250\n    return data\n\nprint(get_student_profile(7))\nprint(get_student_profile(-1))`,
          expectedOutput: `{'id': 7, 'track': 'Python', 'xp': 250}\n{'error': 'Invalid student_id', 'status': 400}`,
          lineByLine: [
            'Python type hints (`student_id: int`, `include_xp: bool`) document expected inputs.',
            'FastAPI uses these exact type hints to validate URL path and query parameters.',
          ],
          isExecutableInSandbox: true,
        },
        {
          title: 'Example 2: Full FastAPI + Pydantic POST Endpoint',
          code: `from fastapi import FastAPI, HTTPException\nfrom pydantic import BaseModel\n\napp = FastAPI(title="CodeBloom API")\n\nclass ChallengeSubmission(BaseModel):\n    slug: str\n    passed: bool\n\n@app.post("/submissions", status_code=201)\ndef record_submission(payload: ChallengeSubmission):\n    if not payload.slug:\n        raise HTTPException(status_code=400, detail="Slug required")\n    return {"saved": payload.slug, "xp": 50 if payload.passed else 0}`,
          expectedOutput: `POST /submissions -> HTTP 201 {"saved": "reverse-a-string", "xp": 50}`,
          lineByLine: [
            '`BaseModel` validates `slug: str` and `passed: bool` automatically.',
            '`status_code=201` marks resource creation cleanly.',
          ],
          isExecutableInSandbox: false,
        },
      ],
      commonMistakes: [
        {
          title: 'Blocking Synchronous Calls Inside async def Routes',
          whyIncorrect: 'Using slow blocking `requests.get()` inside `async def` stalls the entire asyncio event loop.',
          correctedCode: `# Use regular def for blocking I/O, or async def with httpx.AsyncClient\n@app.get("/health")\ndef health_check():\n    return {"ok": True}`,
        },
      ],
      bestPractices: [
        'Use Pydantic `BaseModel` for both request inputs and `response_model` outputs to avoid leaking private fields.',
        'Run `uvicorn main:app --reload` during local development and inspect `/docs` immediately.',
      ],
      realWorldApplications: [
        'Serving ML/LLM inference APIs behind validated JSON endpoints.',
        'Building clean microservices with automatic Swagger UI and OpenAPI specs.',
      ],
      editablePractice: {
        prompt: 'Add a `bonus: int = 0` parameter to `build_badge_response(student_id: int, badge: str)` and print the payload.',
        starterCode: `def build_badge_response(student_id: int, badge: str, bonus: int = 10):\n    return {"student_id": student_id, "badge": badge, "xp": 50 + bonus}\n\nprint(build_badge_response(12, "Python Pro", 25))`,
        solution: `def build_badge_response(student_id: int, badge: str, bonus: int = 10):\n    return {"student_id": student_id, "badge": badge, "xp": 50 + bonus}\n\nprint(build_badge_response(12, "Python Pro", 25))`,
        isExecutableInSandbox: true,
      },
      miniExercises: [
        {
          question: 'What HTTP status code does FastAPI automatically return when a JSON request violates a Pydantic type?',
          hint: 'Think of "Unprocessable Entity".',
          solution: '422 Unprocessable Entity',
          explanation: 'Pydantic validation failures return structured JSON details with HTTP 422 before your route body runs.',
        },
        {
          question: 'Which command starts a FastAPI app defined as `app` inside `main.py`?',
          hint: 'FastAPI is an ASGI app served by Uvicorn.',
          solution: 'uvicorn main:app --reload',
          explanation: 'Uvicorn runs ASGI applications and `--reload` watches code edits locally.',
        },
      ],
      summary: {
        revisionNotes: [
          'FastAPI leverages standard Python type hints for parsing, validation, and OpenAPI docs.',
          'Use Pydantic `BaseModel` for JSON bodies and `HTTPException` for error responses.',
        ],
        keySyntax: ['@app.get("/items/{id}")', 'class Item(BaseModel): name: str', 'uvicorn main:app --reload'],
      },
    },
    lessons: [
      {
        title: 'FastAPI Typed Routing & Validation',
        explanation: 'Use Python type annotations to build self-documenting, validated API handlers.',
        codeExample: `def get_student_profile(student_id: int, include_xp: bool = True) -> dict:\n    data = {"id": student_id, "track": "Python"}\n    if include_xp:\n        data["xp"] = 250\n    return data\n\nprint(get_student_profile(7))`,
        expectedOutput: `{'id': 7, 'track': 'Python', 'xp': 250}`,
        isExecutableInSandbox: true,
      },
    ],
    quiz: [
      {
        prompt: 'What does FastAPI use to automatically validate request JSON and generate `/docs`?',
        options: ['HTML templates', 'Python type hints and Pydantic models', 'CSS stylesheets', 'SQL triggers'],
        correctOptionIndex: 1,
        explanation: 'FastAPI inspects Python type annotations and Pydantic `BaseModel` schemas.',
      },
      {
        prompt: 'Which ASGI server is standard for running FastAPI in development and production?',
        options: ['uvicorn', 'sqlite3', 'pytest', 'matplotlib'],
        correctOptionIndex: 0,
        explanation: '`uvicorn main:app` runs FastAPI ASGI apps.',
      },
    ],
  },
  {
    slug: 'os-module',
    name: 'os',
    category: 'Automation',
    difficulty: 'beginner',
    prerequisites: ['Variables', 'Strings', 'Functions'],
    prerequisiteLessonSlugs: ['variables', 'strings', 'functions'],
    requiredLevel: 'beginner',
    introduction:
      'The built-in `os` module lets Python interact cleanly with your operating system: paths, directories, environment variables, and process metadata.',
    purposeAndUseCases:
      'Cross-platform path joining, reading `.env` / environment secrets safely, listing directories, and automating file tasks.',
    installCommand: 'Standard Library (Built-in)',
    runtimeNote: 'Included in Python’s Standard Library — no `pip install` needed. Runs natively in CodeBloom.',
    importantFunctions: [
      { name: 'os.path.join()', signature: 'os.path.join(*paths)', summary: 'Joins folder and file segments using the OS separator.' },
      { name: 'os.getenv()', signature: 'os.getenv(key, default=None)', summary: 'Reads an environment variable safely without KeyError.' },
      { name: 'os.makedirs()', signature: 'os.makedirs(path, exist_ok=True)', summary: 'Creates nested directories safely without crashing if they exist.' },
    ],
    miniProjectTitle: 'Config & Path Inspector',
    miniProjectBrief: 'Join project directories safely and read fallback configuration values from environment variables.',
    orderIndex: 11,
    richContent: {
      learningObjectives: [
        'Construct OS-safe file paths with `os.path.join()` instead of hardcoded `"/"` or `"\\\\"`.',
        'Read environment variables safely with `os.getenv(key, default)`.',
        'Split filenames and extensions via `os.path.splitext()` and `os.path.basename()`.',
      ],
      whyUseful:
        'Hardcoding Windows backslashes breaks on Linux servers; `os` writes portable scripts that run reliably across Windows, macOS, and Linux.',
      importStatements: ['import os'],
      importantFunctionsDetailed: [
        { name: 'os.path.join()', signature: 'os.path.join("dir", "sub", "file.py")', parameters: 'path parts', returns: 'str path', summary: 'Portable path concatenation.' },
        { name: 'os.getenv()', signature: 'os.getenv("PORT", "3000")', parameters: 'key, optional default', returns: 'str | None', summary: 'Safe environment variable lookup.' },
        { name: 'os.path.splitext()', signature: 'os.path.splitext("report.csv")', parameters: 'filename string', returns: '(stem, ext) tuple', summary: 'Separates file extension cleanly.' },
      ],
      practicalExamples: [
        {
          title: 'Example 1: Cross-Platform Path Construction & Env Fallbacks',
          code: `import os\npath = os.path.join("projects", "lesson1", "main.py")\nprint("Joined path:", path)\nprint("Filename:", os.path.basename(path))\nprint("Split ext:", os.path.splitext(path)[1])\nprint("Env mode:", os.getenv("CODEBLOOM_MODE", "learning"))`,
          expectedOutput: `Joined path: projects/lesson1/main.py\nFilename: main.py\nSplit ext: .py\nEnv mode: learning`,
          lineByLine: [
            '`os.path.join()` connects path segments cleanly.',
            '`os.getenv(..., "learning")` supplies a safe fallback when unset.',
          ],
          isExecutableInSandbox: true,
        },
        {
          title: 'Example 2: Inspecting Current Working Dir & Path Split',
          code: `import os\nhead, tail = os.path.split("courses/beginner/operators.py")\nprint("Folder:", head, "| File:", tail)\nprint("Has OS name?", bool(os.name))`,
          expectedOutput: `Folder: courses/beginner | File: operators.py\nHas OS name? True`,
          lineByLine: ['`os.path.split()` cleanly divides a file path into directory head and filename tail.'],
          isExecutableInSandbox: true,
        },
      ],
      commonMistakes: [
        {
          title: 'Crashing with Direct os.environ["MISSING_KEY"]',
          whyIncorrect: 'Bracket indexing raises `KeyError` if the environment variable is unset.',
          correctedCode: `import os\napi_key = os.getenv("API_KEY", "")`,
        },
      ],
      bestPractices: [
        'Prefer `os.getenv()` for optional env vars instead of direct `os.environ[...]` indexing.',
        'Pass `exist_ok=True` to `os.makedirs()` so repeated script runs never fail on existing folders.',
      ],
      realWorldApplications: ['Reading API keys securely in backend servers.', 'Batch-renaming exported datasets across folders.'],
      editablePractice: {
        prompt: 'Use `os.path.splitext()` on `"archive.backup.tar.gz"` and check `os.getenv("PYTHON_ENV", "dev")`.',
        starterCode: `import os\nname, ext = os.path.splitext("notes_final.py")\nprint(name, ext)\nprint(os.getenv("PYTHON_ENV", "dev"))`,
        solution: `import os\nname, ext = os.path.splitext("notes_final.py")\nprint(name, ext)\nprint(os.getenv("PYTHON_ENV", "dev"))`,
        isExecutableInSandbox: true,
      },
      miniExercises: [
        {
          question: 'Why use `os.path.join("data", "scores.csv")` instead of `"data\\\\scores.csv"`?',
          hint: 'Think of Windows vs Linux servers.',
          solution: '`os.path.join` chooses `/` on Linux/macOS and `\\` on Windows automatically.',
          explanation: 'Portable code runs unchanged across developer laptops and Linux cloud hosts.',
        },
      ],
      summary: {
        revisionNotes: [
          '`os.path.join()` builds portable paths across operating systems cleanly.',
          '`os.getenv(key, default)` reads env vars safely without `KeyError`.',
        ],
        keySyntax: ['os.path.join("dir", "file.py")', 'os.getenv("KEY", "default")'],
      },
    },
    lessons: [
      {
        title: 'Portable Paths & Environment Variables',
        explanation: 'Build cross-platform paths and read env config cleanly.',
        codeExample: `import os\nprint(os.path.join("courses", "python", "app.py"))\nprint(os.getenv("APP_STAGE", "local"))`,
        expectedOutput: `courses/python/app.py\nlocal`,
        isExecutableInSandbox: true,
      },
    ],
    quiz: [
      {
        prompt: 'Which call safely returns a fallback if an environment variable is not set?',
        options: ['os.environ["KEY"]', 'os.getenv("KEY", "fallback")', 'os.path.join("KEY")', 'os.system("KEY")'],
        correctOptionIndex: 1,
        explanation: '`os.getenv()` returns `None` or the supplied fallback instead of raising `KeyError`.',
      },
    ],
  },
  {
    slug: 'pathlib',
    name: 'pathlib',
    category: 'Automation',
    difficulty: 'beginner',
    prerequisites: ['Strings', 'OOP Overview'],
    prerequisiteLessonSlugs: ['strings', 'functions'],
    requiredLevel: 'beginner',
    introduction:
      '`pathlib` (introduced in Python 3.4) offers modern object-oriented `Path` objects where `/` joins paths intuitively.',
    purposeAndUseCases:
      'Readable file/folder navigation, reading extensions (`.suffix`), parent folders (`.parent`), and glob pattern matching.',
    installCommand: 'Standard Library (Built-in)',
    runtimeNote: 'Built into Python 3 Standard Library. Runs natively in CodeBloom.',
    importantFunctions: [
      { name: 'Path()', signature: 'Path("folder") / "file.py"', summary: 'Composes clean cross-platform paths with `/`.' },
      { name: '.stem / .suffix / .parent', signature: 'p.stem, p.suffix, p.parent', summary: 'Reads name stem, extension, and parent directory.' },
      { name: '.with_suffix()', signature: 'p.with_suffix(".json")', summary: 'Returns a new Path with swapped file extension.' },
    ],
    miniProjectTitle: 'Smart File Sorter Previewer',
    miniProjectBrief: 'Inspect filenames, extract extensions via `.suffix`, and swap extensions via `.with_suffix()`.',
    orderIndex: 12,
    richContent: {
      learningObjectives: [
        'Join directories and filenames cleanly using `Path("a") / "b"`.',
        'Extract `.name`, `.stem`, `.suffix`, and `.parent` without fragile string splitting.',
      ],
      whyUseful: '`pathlib` replaces nested `os.path.dirname(os.path.join(...))` calls with clean, chainable properties.',
      importStatements: ['from pathlib import Path'],
      importantFunctionsDetailed: [
        { name: 'Path / operator', signature: 'Path("courses") / "lesson.py"', parameters: 'str or Path segments', returns: 'Path', summary: 'Clean path joining.' },
        { name: 'p.suffix & p.stem', signature: 'p.suffix, p.stem', parameters: 'none (properties)', returns: 'str', summary: 'Extension and basename without extension.' },
        { name: 'p.with_suffix()', signature: 'p.with_suffix(".md")', parameters: 'new extension including dot', returns: 'Path', summary: 'Creates modified Path cleanly.' },
      ],
      practicalExamples: [
        {
          title: 'Example 1: Inspecting Path Parts & Changing Extensions',
          code: `from pathlib import Path\np = Path("courses") / "python" / "lesson_01.py"\nprint("Name:", p.name)\nprint("Stem:", p.stem, "| Suffix:", p.suffix)\nprint("Parent:", p.parent)\nprint("Markdown path:", p.with_suffix(".md"))`,
          expectedOutput: `Name: lesson_01.py\nStem: lesson_01 | Suffix: .py\nParent: courses/python\nMarkdown path: courses/python/lesson_01.md`,
          lineByLine: ['`/` joins folders cleanly; `.with_suffix(".md")` replaces `.py` cleanly.'],
          isExecutableInSandbox: true,
        },
        {
          title: 'Example 2: Changing Filename Stems & Filtering .py Extensions',
          code: `from pathlib import Path\nreports = [Path("q1_scores.csv"), Path("notes.md"), Path("app.py")]\npy_files = [p.name for p in reports if p.suffix == ".py"]\nprint("Python files:", py_files)\nprint("Path parts:", Path("a/b/c.py").parts)`,
          expectedOutput: `Python files: ['app.py']\nPath parts: ('a', 'b', 'c.py')`,
          lineByLine: ['`Path.parts` splits path segments cross-platform cleanly.'],
          isExecutableInSandbox: true,
        },
      ],
      commonMistakes: [
        {
          title: 'Passing Suffix Without Leading Dot to with_suffix',
          whyIncorrect: '`p.with_suffix("txt")` raises `ValueError: Invalid suffix`.',
          correctedCode: `from pathlib import Path\np = Path("notes.py").with_suffix(".txt")`,
        },
      ],
      bestPractices: [
        'Prefer `pathlib.Path` over raw `os.path` string slicing in all new Python 3 code.',
        'Always pass `encoding="utf-8"` explicitly when calling `read_text()` or `write_text()`.',
      ],
      realWorldApplications: ['Batch-converting `.csv` exports into `.json` outputs.', 'Scanning `src/**/*.py` recursively with `Path("src").rglob("*.py")`.'],
      editablePractice: {
        prompt: 'Classify a list of `Path` filenames by `.suffix` (`".py"` -> Code, `".csv"` -> Data).',
        starterCode: `from pathlib import Path\nfor f in ["main.py", "sales.csv", "notes.txt"]:\n    p = Path(f)\n    print(p.stem, "->", p.suffix)`,
        solution: `from pathlib import Path\nfor f in ["main.py", "sales.csv", "notes.txt"]:\n    p = Path(f)\n    kind = "Code" if p.suffix == ".py" else "Data" if p.suffix == ".csv" else "Doc"\n    print(p.name, "=>", kind)`,
        isExecutableInSandbox: true,
      },
      miniExercises: [
        {
          question: 'What is `Path("docs/guide.pdf").stem`?',
          hint: '`.stem` removes both the folder path and the extension.',
          solution: `'guide'`,
          explanation: '`.name` is `"guide.pdf"`, `.suffix` is `".pdf"`, and `.stem` is `"guide"`.',
        },
      ],
      summary: {
        revisionNotes: [
          '`Path` uses `/` for joining and exposes `.name`, `.stem`, `.suffix`, `.parent`, and `.with_suffix()`.',
          'Use `read_text(encoding="utf-8")` and `write_text(..., encoding="utf-8")` for concise UTF-8 I/O.',
        ],
        keySyntax: ['Path("dir") / "file.py"', 'p.suffix', 'p.with_suffix(".json")'],
      },
    },
    lessons: [
      {
        title: 'Object-Oriented Paths with pathlib',
        explanation: 'Navigate paths cleanly using `Path` objects and `/` operators.',
        codeExample: `from pathlib import Path\np = Path("src") / "app.py"\nprint(p.name, p.stem, p.suffix)`,
        expectedOutput: `app.py app .py`,
        isExecutableInSandbox: true,
      },
    ],
    quiz: [
      {
        prompt: 'What does `Path("reports/2026_summary.csv").stem` return?',
        options: ['.csv', '2026_summary.csv', '2026_summary', 'reports'],
        correctOptionIndex: 2,
        explanation: '`.stem` returns the filename without its final extension.',
      },
    ],
  },
  {
    slug: 'shutil',
    name: 'shutil',
    category: 'Automation',
    difficulty: 'intermediate',
    prerequisites: ['File Handling', 'pathlib'],
    prerequisiteLessonSlugs: ['file-handling', 'pathlib'],
    requiredLevel: 'intermediate',
    introduction:
      '`shutil` (shell utilities) handles high-level filesystem operations: copying files with metadata, moving directories, checking disk space, and building ZIP archives.',
    purposeAndUseCases:
      'Automated project backups, packaging release folders into `.zip`, and checking disk usage.',
    installCommand: 'Standard Library (Built-in)',
    runtimeNote: 'Built into Python Standard Library. Note that disk/archive writes in CodeBloom’s sandbox are blocked outside temp isolation; non-destructive queries like `get_archive_formats()` run safely.',
    importantFunctions: [
      { name: 'shutil.copy2()', signature: 'shutil.copy2(src, dst)', summary: 'Copies file contents plus timestamps & permissions.' },
      { name: 'shutil.make_archive()', signature: 'shutil.make_archive(base, "zip", root_dir)', summary: 'Compresses an entire folder tree into a ZIP/TAR archive.' },
      { name: 'shutil.which()', signature: 'shutil.which("python")', summary: 'Finds the executable path of a CLI tool.' },
    ],
    miniProjectTitle: 'Automated Backup Planner',
    miniProjectBrief: 'Inspect archive formats and design a metadata-preserving backup routine with `shutil.copy2`.',
    orderIndex: 13,
    richContent: {
      learningObjectives: [
        'Understand `shutil.copy()` vs `shutil.copy2()` (metadata preservation).',
        'Compress directories cleanly with `shutil.make_archive()`.',
      ],
      whyUseful: 'Writing raw byte copy loops or manual zipfile walks is error-prone; `shutil` handles high-level file trees in one line.',
      importStatements: ['import shutil'],
      importantFunctionsDetailed: [
        { name: 'shutil.copy2()', signature: 'shutil.copy2(src, dst)', parameters: 'src path, dst path', returns: 'str destination path', summary: 'Copies file and preserves modification times.' },
        { name: 'shutil.make_archive()', signature: 'shutil.make_archive("backup", "zip", "src_dir")', parameters: 'base name, archive format, root folder', returns: 'archive filename', summary: 'Bundles folder into ZIP/TAR.' },
        { name: 'shutil.get_archive_formats()', signature: 'shutil.get_archive_formats()', parameters: 'none', returns: 'list of (name, description)', summary: 'Lists supported compression formats.' },
      ],
      practicalExamples: [
        {
          title: 'Example 1: Inspecting Supported Archive Formats',
          code: `import shutil\nformats = [fmt[0] for fmt in shutil.get_archive_formats()]\nprint("Archive formats:", formats)\nprint("Executable check:", shutil.which("python") is not None)`,
          expectedOutput: `Archive formats: ['bztar', 'gztar', 'tar', 'xztar', 'zip']\nExecutable check: True`,
          lineByLine: ['Queries supported archive formats safely without touching external files.'],
          isExecutableInSandbox: true,
        },
        {
          title: 'Example 2: Formatting Terminal Column Width & Safe Cleanup Guard',
          code: `import shutil\ncols = shutil.get_terminal_size((80, 24)).columns\nprint("=" * min(20, cols))\nprint("Backup plan target:", shutil.disk_usage(".").total > 0)`,
          expectedOutput: `====================\nBackup plan target: True`,
          lineByLine: ['`shutil.disk_usage(".")` queries storage capacity safely read-only.'],
          isExecutableInSandbox: true,
        },
      ],
      commonMistakes: [
        {
          title: 'Confusing copy() with rmtree() Safety',
          whyIncorrect: 'Calling `shutil.rmtree(path)` deletes an entire directory permanently without using the Recycle Bin!',
          correctedCode: `# Always validate target folder before cleanup\nimport pathlib\ntarget = pathlib.Path("tmp_build")\nprint("Would inspect:", target.name)`,
        },
      ],
      bestPractices: [
        'Always prefer `shutil.copy2()` over `shutil.copy()` when timestamps and file metadata matter.',
        'Verify directory paths inside `tempfile` test sandboxes before ever calling `shutil.rmtree()`.',
      ],
      realWorldApplications: ['Nightly folder ZIP backups.', 'Packaging Python build artifacts for deployment.'],
      editablePractice: {
        prompt: 'Print each supported `shutil` archive format and its description cleanly.',
        starterCode: `import shutil\nfor name, desc in shutil.get_archive_formats():\n    print(f"{name}: {desc}")`,
        solution: `import shutil\nfor name, desc in shutil.get_archive_formats():\n    print(f"{name}: {desc}")`,
        isExecutableInSandbox: true,
      },
      miniExercises: [
        {
          question: 'How does `shutil.copy2(src, dst)` differ from `shutil.copy(src, dst)`?',
          hint: 'Think of timestamps and permissions.',
          solution: '`copy2` also copies file metadata (such as original modification timestamps).',
          explanation: 'Preserving timestamps helps backup and build tools know when files actually changed.',
        },
      ],
      summary: {
        revisionNotes: [
          '`shutil` handles high-level file copying (`copy2`), directory trees, ZIP/TAR archives, and executable lookup (`which`).',
          'Guard `rmtree()` targets carefully to prevent accidental folder deletion.',
        ],
        keySyntax: ['shutil.copy2(src, dst)', 'shutil.make_archive("out", "zip", "dir")'],
      },
    },
    lessons: [
      {
        title: 'High-Level File Utilities with shutil',
        explanation: 'Inspect archive tools and design portable copy/backup workflows.',
        codeExample: `import shutil\nprint([f[0] for f in shutil.get_archive_formats()])`,
        expectedOutput: `['bztar', 'gztar', 'tar', 'xztar', 'zip']`,
        isExecutableInSandbox: true,
      },
    ],
    quiz: [
      {
        prompt: 'Which `shutil` function compresses a whole directory into a `.zip` file in one call?',
        options: ['shutil.compress()', 'shutil.make_archive(..., "zip", ...)', 'shutil.copy2()', 'shutil.which()'],
        correctOptionIndex: 1,
        explanation: '`shutil.make_archive(base_name, "zip", root_dir)` builds a ZIP archive directly.',
      },
    ],
  },
  {
    slug: 'selenium',
    name: 'Selenium',
    category: 'Automation',
    difficulty: 'intermediate',
    prerequisites: ['Functions', 'Classes & Objects', 'Working with APIs'],
    prerequisiteLessonSlugs: ['functions', 'classes-and-objects', 'working-with-apis'],
    requiredLevel: 'intermediate',
    introduction:
      'Selenium automates real web browsers (Chrome, Firefox, Edge) from Python to click buttons, fill forms, wait for dynamic UI, and run end-to-end QA tests.',
    purposeAndUseCases:
      'Automated browser regression testing, verifying login/checkout flows, and scraping JavaScript-rendered web apps.',
    installCommand: 'pip install selenium',
    runtimeNote:
      'Controlling a live Chrome/Firefox driver requires `pip install selenium` and a browser binary locally. Pure-Python test step modeling runs natively in CodeBloom.',
    importantFunctions: [
      { name: 'webdriver.Chrome()', signature: 'driver = webdriver.Chrome()', summary: 'Starts a new automated Chrome browser session.' },
      { name: 'WebDriverWait()', signature: 'WebDriverWait(driver, 10).until(...)', summary: 'Explicitly waits cleanly for elements instead of fragile time.sleep().' },
      { name: 'driver.find_element()', signature: 'driver.find_element(By.CSS_SELECTOR, sel)', summary: 'Locates interactive DOM elements.' },
    ],
    miniProjectTitle: 'End-to-End QA Test Plan & Assertion Runner',
    miniProjectBrief: 'Model a multi-step login + search Selenium QA flow with explicit waits and cleanup.',
    orderIndex: 14,
    richContent: {
      learningObjectives: [
        'Locate web elements using `By.CSS_SELECTOR`, `By.ID`, and `By.NAME`.',
        'Prefer `WebDriverWait` + `expected_conditions` over fixed `time.sleep()`.',
      ],
      whyUseful: 'Unlike `requests` or `BeautifulSoup`, Selenium runs real browser JavaScript, clicks buttons, and sees rendered UI.',
      importStatements: ['from selenium import webdriver', 'from selenium.webdriver.common.by import By', 'from selenium.webdriver.support.ui import WebDriverWait'],
      importantFunctionsDetailed: [
        { name: 'driver.get(url)', signature: 'driver.get("https://example.com")', parameters: 'URL string', returns: 'None', summary: 'Navigates browser tab to the URL.' },
        { name: 'el.send_keys() / .click()', signature: 'box.send_keys("Python"); btn.click()', parameters: 'text string', returns: 'None', summary: 'Simulates typing and clicking.' },
        { name: 'WebDriverWait', signature: 'WebDriverWait(driver, 10).until(EC.visibility_of_element_located(...))', parameters: 'driver, timeout seconds', returns: 'WebElement', summary: 'Waits reliably until UI renders.' },
      ],
      practicalExamples: [
        {
          title: 'Example 1: QA Test Runner Simulation (Sandbox Runnable)',
          code: `steps = [\n    ("Open login page", True),\n    ("Wait for email input", True),\n    ("Submit credentials", True),\n    ("Assert dashboard welcome visible", True),\n]\nfor idx, (desc, ok) in enumerate(steps, 1):\n    print(f"[{ 'PASS' if ok else 'FAIL' }] Step {idx}: {desc}")`,
          expectedOutput: `[PASS] Step 1: Open login page\n[PASS] Step 2: Wait for email input\n[PASS] Step 3: Submit credentials\n[PASS] Step 4: Assert dashboard welcome visible`,
          lineByLine: ['Models structured step-by-step assertions used in browser QA suites.'],
          isExecutableInSandbox: true,
        },
        {
          title: 'Example 2: Real Selenium Script with Explicit Wait & Cleanup',
          code: `from selenium import webdriver\nfrom selenium.webdriver.common.by import By\nfrom selenium.webdriver.support.ui import WebDriverWait\nfrom selenium.webdriver.support import expected_conditions as EC\n\ndriver = webdriver.Chrome()\ntry:\n    driver.get("https://example.com")\n    heading = WebDriverWait(driver, 10).until(\n        EC.visibility_of_element_located((By.TAG_NAME, "h1"))\n    )\n    print("Heading:", heading.text)\nfinally:\n    driver.quit()`,
          expectedOutput: `Heading: Example Domain`,
          lineByLine: [
            '`WebDriverWait` polls cleanly instead of sleeping arbitrarily.',
            '`try ... finally: driver.quit()` guarantees browser cleanup even on failure.',
          ],
          isExecutableInSandbox: false,
        },
      ],
      commonMistakes: [
        {
          title: 'Using Hardcoded time.sleep(5) Everywhere',
          whyIncorrect: 'Slows tests down unnecessarily and still flakes on slow networks.',
          correctedCode: `# Use WebDriverWait(driver, 10).until(EC.element_to_be_clickable(...))`,
        },
      ],
      bestPractices: [
        'Always wrap `driver` in `try/finally: driver.quit()` so headless browser processes never leak RAM.',
        'Replace fixed `time.sleep()` pauses with explicit `WebDriverWait(..., 10).until(...)` conditions.',
      ],
      realWorldApplications: ['Automated smoke tests for web logins and checkouts.', 'Visual UI regression verification across releases.'],
      editablePractice: {
        prompt: 'Extend the QA assertion helper to fail cleanly if any step returns `False`.',
        starterCode: `checks = [("Open /challenges", True), ("Verify 30 buttons", True)]\nprint("All passed?", all(ok for _, ok in checks))`,
        solution: `checks = [("Open /challenges", True), ("Verify 30 buttons", True)]\nprint("All passed?", all(ok for _, ok in checks))`,
        isExecutableInSandbox: true,
      },
      miniExercises: [
        {
          question: 'Why should `driver.quit()` be placed inside a `finally:` block?',
          hint: 'What happens if an assertion raises an error halfway through a test?',
          solution: '`finally:` guarantees the browser closes even when a test step fails.',
          explanation: 'Leaked Chrome processes consume memory across CI test runs.',
        },
      ],
      summary: {
        revisionNotes: [
          'Selenium automates real browsers via WebDriver selectors and explicit `WebDriverWait` checks.',
          'Always wrap `driver` in `try / finally: driver.quit()` so headless sessions terminate cleanly.',
        ],
        keySyntax: ['driver.find_element(By.CSS_SELECTOR, ".btn")', 'WebDriverWait(driver, 10).until(...)'],
      },
    },
    lessons: [
      {
        title: 'Browser Automation Patterns with Selenium',
        explanation: 'Wait explicitly for dynamic elements and guarantee teardown.',
        codeExample: `checks = [("Open page", True), ("Click button", True)]\nprint("Suite passed:", all(ok for _, ok in checks))`,
        expectedOutput: `Suite passed: True`,
        isExecutableInSandbox: true,
      },
    ],
    quiz: [
      {
        prompt: 'Why is `WebDriverWait` preferred over `time.sleep()` in Selenium tests?',
        options: [
          'It proceeds immediately once the condition is met instead of wasting fixed wait time',
          'It disables JavaScript',
          'It replaces CSS selectors with SQL',
          'It skips closing the browser',
        ],
        correctOptionIndex: 0,
        explanation: 'Explicit waits poll dynamically and return as soon as the element appears.',
      },
    ],
  },
  {
    slug: 'random-module',
    name: 'random',
    category: 'Other Libraries',
    difficulty: 'beginner',
    prerequisites: ['Lists', 'Loops', 'Functions'],
    prerequisiteLessonSlugs: ['lists', 'for-loops', 'functions'],
    requiredLevel: 'beginner',
    introduction:
      'Python’s `random` module generates pseudo-random integers/floats, selects random elements (`choice`, `sample`), and shuffles lists in place.',
    purposeAndUseCases:
      'Games, dice rolls, quiz question shuffling, Monte Carlo simulations, and reproducible testing via `random.seed()`.',
    installCommand: 'Standard Library (Built-in)',
    runtimeNote: 'Included in Python Standard Library. Runs natively in CodeBloom.',
    importantFunctions: [
      { name: 'random.randint()', signature: 'random.randint(a, b)', summary: 'Returns random integer with BOTH `a` and `b` inclusive.' },
      { name: 'random.choice()', signature: 'random.choice(seq)', summary: 'Picks one random item from a non-empty list/tuple/string.' },
      { name: 'random.sample()', signature: 'random.sample(pop, k)', summary: 'Picks `k` unique items without replacement.' },
      { name: 'random.shuffle()', signature: 'random.shuffle(lst)', summary: 'Reorders a mutable list randomly in place.' },
    ],
    miniProjectTitle: 'Reproducible Quiz Question Shuffler',
    miniProjectBrief: 'Use `random.seed()` and `random.sample()` to deal a unique set of quiz questions.',
    orderIndex: 15,
    richContent: {
      learningObjectives: [
        'Use `randint`, `choice`, `sample`, and `shuffle` cleanly.',
        'Understand reproducible randomness via `random.seed()` and why security tokens require `secrets`.',
      ],
      whyUseful: 'Simulations, games, and quiz assessments need controlled, unbiased sampling without manual index math.',
      importStatements: ['import random'],
      importantFunctionsDetailed: [
        { name: 'random.randint(a, b)', signature: 'random.randint(1, 6)', parameters: 'inclusive ints a, b', returns: 'int', summary: 'Dice-style uniform integer.' },
        { name: 'random.sample(seq, k)', signature: 'random.sample(items, 3)', parameters: 'sequence, sample size k', returns: 'new list', summary: 'Unique elements without repeats.' },
        { name: 'random.seed(n)', signature: 'random.seed(42)', parameters: 'int/str seed', returns: 'None', summary: 'Makes pseudo-random runs repeatable for debugging.' },
      ],
      practicalExamples: [
        {
          title: 'Example 1: Seeded Sampling, Choice & Dice Rolls',
          code: `import random\nrandom.seed(42)\ncards = ["A", "K", "Q", "J", "10"]\nprint("Choice:", random.choice(cards))\nprint("Unique 3:", random.sample(cards, 3))\nprint("Dice roll (1-6):", random.randint(1, 6))`,
          expectedOutput: `Choice: A\nUnique 3: ['10', 'Q', 'A']\nDice roll (1-6): 2`,
          lineByLine: ['`seed(42)` ensures repeatable output; `sample` picks 3 unique cards without replacement.'],
          isExecutableInSandbox: true,
        },
        {
          title: 'Example 2: Reproducible Question Shuffling with random.shuffle',
          code: `import random\nrng = random.Random(101)\nquiz = ["Q1", "Q2", "Q3", "Q4"]\nrng.shuffle(quiz)\nprint("Shuffled quiz:", quiz)`,
          expectedOutput: `Shuffled quiz: ['Q2', 'Q4', 'Q1', 'Q3']`,
          lineByLine: ['Using an isolated `random.Random(101)` avoids mutating global RNG state.'],
          isExecutableInSandbox: true,
        },
      ],
      commonMistakes: [
        {
          title: 'Using random Instead of secrets for Passwords/Tokens',
          whyIncorrect: 'Mersenne Twister (`random`) is predictable and NOT cryptographically secure.',
          correctedCode: `import secrets\ntoken = secrets.token_hex(8)\nprint(len(token))`,
        },
      ],
      bestPractices: [
        'Use `secrets` for passwords/tokens and `random` strictly for games/simulations.',
        'Call `random.seed(...)` inside unit tests and benchmarks when you need deterministic reproducibility.',
      ],
      realWorldApplications: ['Shuffling quiz question banks.', 'A/B sampling and randomized simulations.'],
      editablePractice: {
        prompt: 'Roll two 6-sided dice 3 times with `seed(7)` and print their sums.',
        starterCode: `import random\nrandom.seed(7)\nfor r in range(1, 4):\n    d1, d2 = random.randint(1, 6), random.randint(1, 6)\n    print(f"Roll {r}: {d1} + {d2} = {d1 + d2}")`,
        solution: `import random\nrandom.seed(7)\nfor r in range(1, 4):\n    d1, d2 = random.randint(1, 6), random.randint(1, 6)\n    print(f"Roll {r}: {d1} + {d2} = {d1 + d2}")`,
        isExecutableInSandbox: true,
      },
      miniExercises: [
        {
          question: 'Which `random` function picks `k` unique winners from a list of 100 participants with no duplicates?',
          hint: 'Think of choosing a sample without replacement.',
          solution: 'random.sample(participants, k)',
          explanation: '`random.sample()` guarantees no element is drawn twice.',
        },
      ],
      summary: {
        revisionNotes: [
          '`randint(a, b)` includes both endpoints; `sample()` draws unique items; `shuffle()` mutates in place.',
          'Reserve `secrets` for tokens and passwords, and `random` with seeds for tests/simulations.',
        ],
        keySyntax: ['random.randint(1, 6)', 'random.sample(lst, 3)', 'random.seed(42)'],
      },
    },
    lessons: [
      {
        title: 'Random Selection, Sampling & Seeding',
        explanation: 'Generate reproducible simulations with `random`.',
        codeExample: `import random\nrandom.seed(1)\nprint(random.randint(1, 10), random.choice(["red", "blue"]))`,
        expectedOutput: `3 red`,
        isExecutableInSandbox: true,
      },
    ],
    quiz: [
      {
        prompt: 'Which module should you use instead of `random` when generating passwords or API tokens?',
        options: ['math', 'secrets', 'json', 'shutil'],
        correctOptionIndex: 1,
        explanation: '`secrets` uses OS cryptographic entropy safe for tokens and passwords.',
      },
    ],
  },
  {
    slug: 'math-module',
    name: 'math',
    category: 'Other Libraries',
    difficulty: 'beginner',
    prerequisites: ['Operators', 'Functions'],
    prerequisiteLessonSlugs: ['operators', 'functions'],
    requiredLevel: 'beginner',
    introduction:
      'The built-in `math` module gives fast, high-precision mathematical functions (`sqrt`, `ceil`, `floor`, `gcd`, `factorial`, `sin`, `log`) and constants (`math.pi`, `math.e`).',
    purposeAndUseCases:
      'Geometry, rounding pagination pages up with `math.ceil`, Euclidean distances (`math.hypot`), and scientific formulas.',
    installCommand: 'Standard Library (Built-in)',
    runtimeNote: 'Included in Python Standard Library. Runs natively in CodeBloom.',
    importantFunctions: [
      { name: 'math.sqrt()', signature: 'math.sqrt(x)', summary: 'Computes square root accurately as a float.' },
      { name: 'math.ceil() / math.floor()', signature: 'math.ceil(x), math.floor(x)', summary: 'Rounds strictly up or down to an integer.' },
      { name: 'math.gcd() / math.hypot()', signature: 'math.gcd(a, b), math.hypot(dx, dy)', summary: 'Greatest common divisor and 2D distance.' },
    ],
    miniProjectTitle: 'Geometry & Pagination Math Helper',
    miniProjectBrief: 'Compute circle areas, pagination page counts via `math.ceil`, and 2D distance via `math.hypot`.',
    orderIndex: 16,
    richContent: {
      learningObjectives: [
        'Use `math.ceil` and `math.floor` accurately vs Python `round()`.',
        'Apply `math.sqrt`, `math.hypot`, `math.gcd`, and `math.pi`.',
      ],
      whyUseful: 'Backed directly by C math libraries (`libm`), giving faster and more accurate precision than manual loops.',
      importStatements: ['import math'],
      importantFunctionsDetailed: [
        { name: 'math.ceil(x)', signature: 'math.ceil(4.1)  # 5', parameters: 'float or int', returns: 'int', summary: 'Rounds strictly UP to nearest int.' },
        { name: 'math.floor(x)', signature: 'math.floor(4.9)  # 4', parameters: 'float or int', returns: 'int', summary: 'Rounds strictly DOWN to nearest int.' },
        { name: 'math.isclose()', signature: 'math.isclose(0.1 + 0.2, 0.3)', parameters: 'a, b, rel_tol', returns: 'bool', summary: 'Compares floats safely despite tiny rounding noise.' },
      ],
      practicalExamples: [
        {
          title: 'Example 1: Geometry, Ceil Rounding & Float Comparison',
          code: `import math\nradius = 5\nprint(f"Circle area: {math.pi * radius ** 2:.2f}")\nprint("Pages for 23 items (10/page):", math.ceil(23 / 10))\nprint("0.1+0.2 close to 0.3?", math.isclose(0.1 + 0.2, 0.3))`,
          expectedOutput: `Circle area: 78.54\nPages for 23 items (10/page): 3\n0.1+0.2 close to 0.3? True`,
          lineByLine: [
            '`math.ceil(2.3)` gives `3` pages for 23 items.',
            '`math.isclose()` avoids binary floating-point equality pitfalls.',
          ],
          isExecutableInSandbox: true,
        },
        {
          title: 'Example 2: Distance & Factorial Helpers',
          code: `import math\nprint("Hypotenuse (3, 4):", math.hypot(3, 4))\nprint("Integer sqrt of 50:", math.isqrt(50))\nprint("5!:", math.factorial(5))`,
          expectedOutput: `Hypotenuse (3, 4): 5.0\nInteger sqrt of 50: 7\n5!: 120`,
          lineByLine: ['`math.hypot` computes Euclidean distance safely; `math.isqrt` stays exact on large integers.'],
          isExecutableInSandbox: true,
        },
      ],
      commonMistakes: [
        {
          title: 'Passing a Negative Number to math.sqrt()',
          whyIncorrect: '`math.sqrt(-4)` raises `ValueError: math domain error` (use `cmath` for complex numbers).',
          correctedCode: `import math\nx = -4\nprint(math.sqrt(abs(x)))`,
        },
      ],
      bestPractices: [
        'Use `math.isclose(a, b)` whenever checking equality between computed floats.',
        'Prefer exact `math.ceil()` / `math.floor()` / `math.isqrt()` instead of rounding heuristics.',
      ],
      realWorldApplications: ['Calculating UI pagination (`math.ceil(total / page_size)`).', 'Game physics & distance calculations (`math.hypot`).'],
      editablePractice: {
        prompt: 'Compute `math.gcd(48, 18)` and total pages for `95` students at `12` per group.',
        starterCode: `import math\nprint("GCD:", math.gcd(48, 18))\nprint("Groups needed:", math.ceil(95 / 12))`,
        solution: `import math\nprint("GCD:", math.gcd(48, 18))\nprint("Groups needed:", math.ceil(95 / 12))`,
        isExecutableInSandbox: true,
      },
      miniExercises: [
        {
          question: 'Why does `math.ceil(21 / 10)` return `3` instead of `2`?',
          hint: '`21 / 10` is `2.1`.',
          solution: '`math.ceil()` rounds ANY fractional value strictly upward to the next integer.',
          explanation: 'Ideal for pagination where even 1 leftover item needs another page.',
        },
      ],
      summary: {
        revisionNotes: [
          '`math` provides constants (`pi`, `e`) plus `sqrt`, `ceil`, `floor`, `gcd`, and `isqrt`.',
          'Compare floating-point calculations safely with `math.isclose(a, b)`.',
        ],
        keySyntax: ['math.ceil(total / size)', 'math.isclose(a, b)', 'math.hypot(dx, dy)'],
      },
    },
    lessons: [
      {
        title: 'Precision Calculations with math',
        explanation: 'Compute roots, ceiling division, and safe float comparisons.',
        codeExample: `import math\nprint(math.ceil(11 / 5), math.hypot(3, 4))`,
        expectedOutput: `3 5.0`,
        isExecutableInSandbox: true,
      },
    ],
    quiz: [
      {
        prompt: 'Which function safely checks if two floating-point results like `0.1 + 0.2` and `0.3` are equal?',
        options: ['math.floor()', 'math.isclose()', 'math.ceil()', 'math.fabs()'],
        correctOptionIndex: 1,
        explanation: '`math.isclose()` compares floats within floating-point tolerance.',
      },
    ],
  },
  {
    slug: 'datetime-module',
    name: 'datetime',
    category: 'Other Libraries',
    difficulty: 'beginner',
    prerequisites: ['Strings', 'Type Conversion'],
    prerequisiteLessonSlugs: ['strings', 'type-conversion'],
    requiredLevel: 'beginner',
    introduction:
      '`datetime` lets Python represent calendar dates (`date`), timestamps (`datetime`), durations (`timedelta`), and formatted date strings (`strftime` / `strptime`).',
    purposeAndUseCases:
      'Learning streaks, subscription expiration dates, formatting timestamps, and parsing ISO-8601 logs.',
    installCommand: 'Standard Library (Built-in)',
    runtimeNote: 'Included in Python Standard Library. Runs natively in CodeBloom.',
    importantFunctions: [
      { name: 'date / datetime', signature: 'date(2026, 12, 6), datetime.now(timezone.utc)', summary: 'Creates date or timezone-aware UTC datetime objects.' },
      { name: 'timedelta()', signature: 'timedelta(days=7, hours=2)', summary: 'Represents durations for date arithmetic.' },
      { name: 'strftime() / fromisoformat()', signature: 'dt.strftime("%b %d, %Y")', summary: 'Formats or parses date strings.' },
    ],
    miniProjectTitle: 'Study Streak & Milestone Scheduler',
    miniProjectBrief: 'Parse ISO start dates, compute +7 and +30 day targets with `timedelta`, and format human labels.',
    orderIndex: 17,
    richContent: {
      learningObjectives: [
        'Parse ISO date strings via `date.fromisoformat()` and format output with `.strftime()`.',
        'Compute future or elapsed dates safely with `timedelta`.',
      ],
      whyUseful: 'Date arithmetic across month lengths (28/30/31 days) and leap years is buggy by hand; `timedelta` handles every calendar edge case.',
      importStatements: ['from datetime import date, datetime, timedelta, timezone'],
      importantFunctionsDetailed: [
        { name: 'date.fromisoformat()', signature: 'date.fromisoformat("2026-05-01")', parameters: 'YYYY-MM-DD string', returns: 'date', summary: 'Parses standard ISO dates cleanly.' },
        { name: 'timedelta()', signature: 'timedelta(days=7)', parameters: 'days, seconds, hours, weeks', returns: 'timedelta', summary: 'Adds or subtracts exact durations.' },
        { name: 'dt.strftime()', signature: 'd.strftime("%d %b %Y")', parameters: 'format code string', returns: 'str', summary: 'Formats readable calendar labels.' },
      ],
      practicalExamples: [
        {
          title: 'Example 1: Parsing, Arithmetic & Formatting',
          code: `from datetime import date, timedelta\nstart = date.fromisoformat("2026-01-28")\ntarget = start + timedelta(days=7)\nprint("Start:", start.strftime("%b %d, %Y"))\nprint("7 days later:", target.isoformat())`,
          expectedOutput: `Start: Jan 28, 2026\n7 days later: 2026-02-04`,
          lineByLine: ['Notice `Jan 28 + 7 days` rolls cleanly across month boundary to `Feb 04`.'],
          isExecutableInSandbox: true,
        },
        {
          title: 'Example 2: Parsing Timestamps with strptime & UTC Check',
          code: `from datetime import datetime, timezone\ndt = datetime.strptime("2026-12-06 09:30", "%Y-%m-%d %H:%M").replace(tzinfo=timezone.utc)\nprint("ISO UTC:", dt.isoformat())`,
          expectedOutput: `ISO UTC: 2026-12-06T09:30:00+00:00`,
          lineByLine: ['Attaching `timezone.utc` prevents naive-vs-aware datetime comparison crashes.'],
          isExecutableInSandbox: true,
        },
      ],
      commonMistakes: [
        {
          title: 'Adding Plain Integers to Dates',
          whyIncorrect: '`start + 7` raises `TypeError` because integers have no unit (days? seconds?).',
          correctedCode: `from datetime import date, timedelta\nprint(date(2026, 5, 1) + timedelta(days=7))`,
        },
      ],
      bestPractices: [
        'Store backend timestamps in UTC (`datetime.now(timezone.utc)`) or ISO-8601 strings.',
        'Subtract two `date` or `datetime` objects cleanly to produce accurate `timedelta` intervals.',
      ],
      realWorldApplications: ['Computing daily study streaks.', 'Scheduling subscription renewal reminders.'],
      editablePractice: {
        prompt: 'Calculate how many days are between `2026-01-01` and `2026-12-31` by subtracting two `date` objects.',
        starterCode: `from datetime import date\ndiff = date(2026, 12, 31) - date(2026, 1, 1)\nprint("Days span:", diff.days)`,
        solution: `from datetime import date\ndiff = date(2026, 12, 31) - date(2026, 1, 1)\nprint("Days span:", diff.days)`,
        isExecutableInSandbox: true,
      },
      miniExercises: [
        {
          question: 'What object type do you get when subtracting two `date` objects (`d2 - d1`)?',
          hint: 'It has a `.days` attribute.',
          solution: 'timedelta',
          explanation: 'Subtracting two `date` or `datetime` objects returns a `timedelta` representing the duration.',
        },
      ],
      summary: {
        revisionNotes: [
          'Use `timedelta` for safe calendar arithmetic across month and leap-year boundaries.',
          'Format dates cleanly with `strftime()` / `isoformat()` and parse inputs via `strptime()` / `fromisoformat()`.',
        ],
        keySyntax: ['date.fromisoformat("2026-05-01")', 'd + timedelta(days=7)', 'd.strftime("%b %d, %Y")'],
      },
    },
    lessons: [
      {
        title: 'Date Arithmetic & Formatting with datetime',
        explanation: 'Add durations and format readable dates cleanly.',
        codeExample: `from datetime import date, timedelta\nprint(date(2026, 5, 1) + timedelta(days=10))`,
        expectedOutput: `2026-05-11`,
        isExecutableInSandbox: true,
      },
    ],
    quiz: [
      {
        prompt: 'Which class must you add to a `date` object to advance it by 7 days?',
        options: ['int(7)', 'timedelta(days=7)', 'time(7)', 'str("7d")'],
        correctOptionIndex: 1,
        explanation: 'Python requires `timedelta(days=7)` for calendar arithmetic.',
      },
    ],
  },
  {
    slug: 'json-module',
    name: 'json',
    category: 'Other Libraries',
    difficulty: 'beginner',
    prerequisites: ['Dictionaries', 'Lists', 'Strings'],
    prerequisiteLessonSlugs: ['dictionaries', 'lists', 'strings'],
    requiredLevel: 'beginner',
    introduction:
      'Python’s `json` module converts Python dictionaries and lists into JSON strings (`json.dumps`) and parses JSON strings back into Python objects (`json.loads`).',
    purposeAndUseCases:
      'REST API payloads, saving structured settings, reading datasets, and exchanging data between Python backends and web frontends.',
    installCommand: 'Standard Library (Built-in)',
    runtimeNote: 'Included in Python Standard Library. Runs natively in CodeBloom.',
    importantFunctions: [
      { name: 'json.dumps()', signature: 'json.dumps(obj, indent=2)', summary: 'Serializes Python dict/list to JSON string.' },
      { name: 'json.loads()', signature: 'json.loads(text)', summary: 'Parses JSON string back to Python dict/list.' },
    ],
    miniProjectTitle: 'Student Settings Serializer',
    miniProjectBrief: 'Serialize nested student preferences into pretty JSON and parse values safely.',
    orderIndex: 18,
    richContent: {
      learningObjectives: [
        'Distinguish `dumps`/`loads` (strings) from `dump`/`load` (file streams).',
        'Handle malformed JSON safely with `json.JSONDecodeError`.',
      ],
      whyUseful: 'JSON is the universal data format of web APIs, configs, and modern databases.',
      importStatements: ['import json'],
      importantFunctionsDetailed: [
        { name: 'json.dumps()', signature: 'json.dumps(data, indent=2, sort_keys=True)', parameters: 'dict/list/primitives', returns: 'JSON str', summary: 'Python -> JSON text.' },
        { name: 'json.loads()', signature: 'json.loads(json_str)', parameters: 'JSON str', returns: 'dict/list', summary: 'JSON text -> Python objects.' },
      ],
      practicalExamples: [
        {
          title: 'Example 1: Round-Trip Serialization & Safe Parsing',
          code: `import json\npayload = {"course": "Python", "topics": 28, "active": True}\ntext = json.dumps(payload, sort_keys=True)\nprint("JSON text:", text)\nrestored = json.loads(text)\nprint("Active?", restored["active"], type(restored["active"]).__name__)`,
          expectedOutput: `JSON text: {"active": true, "course": "Python", "topics": 28}\nActive? True bool`,
          lineByLine: ['Notice JSON `true` converts cleanly back to Python `True`.'],
          isExecutableInSandbox: true,
        },
        {
          title: 'Example 2: Pretty-Printing Nested Structures & Error Catching',
          code: `import json\npretty = json.dumps({"student": "Riya", "scores": [90, 95]}, indent=2)\nprint(pretty)\ntry:\n    json.loads("{bad json}")\nexcept json.JSONDecodeError:\n    print("Caught malformed JSON cleanly!")`,
          expectedOutput: `{\n  "student": "Riya",\n  "scores": [\n    90,\n    95\n  ]\n}\nCaught malformed JSON cleanly!`,
          lineByLine: ['Handles malformed JSON safely using `json.JSONDecodeError`.'],
          isExecutableInSandbox: true,
        },
      ],
      commonMistakes: [
        {
          title: 'Single Quotes Inside Raw JSON Strings',
          whyIncorrect: 'Valid JSON strictly requires double quotes `"key"`, never single quotes `\'key\'`.',
          correctedCode: `import json\nprint(json.loads('{"name": "Maya"}'))`,
        },
      ],
      bestPractices: [
        'Wrap `json.loads()` on untrusted input in `try/except json.JSONDecodeError:`.',
        'Use `indent=2` for human-readable configs and `default=str` only when converting simple display logs.',
      ],
      realWorldApplications: ['Calling REST APIs and parsing responses.', 'Exporting configuration profiles.'],
      editablePractice: {
        prompt: 'Serialize a list of 2 student score dicts with `indent=2` and print it cleanly.',
        starterCode: `import json\nrows = [{"name": "Asha", "xp": 120}, {"name": "Dev", "xp": 95}]\nprint(json.dumps(rows, indent=2))`,
        solution: `import json\nrows = [{"name": "Asha", "xp": 120}, {"name": "Dev", "xp": 95}]\nprint(json.dumps(rows, indent=2))`,
        isExecutableInSandbox: true,
      },
      miniExercises: [
        {
          question: 'What is the difference between `json.loads()` and `json.dumps()`?',
          hint: 'Look at the letters `l` (load) and `d` (dump) plus `s` (string).',
          solution: '`loads` parses a JSON string into Python; `dumps` serializes Python into a JSON string.',
          explanation: 'Remember: **l**oad = parse into Python, **d**ump = serialize out to JSON.',
        },
      ],
      summary: {
        revisionNotes: [
          '`json.dumps()` serializes Python dicts/lists to JSON text; `json.loads()` parses JSON text back.',
          'Protect `json.loads()` against malformed inputs with `except json.JSONDecodeError:`.',
        ],
        keySyntax: ['json.dumps(obj, indent=2)', 'json.loads(text)'],
      },
    },
    lessons: [
      {
        title: 'Encoding & Decoding JSON Payloads',
        explanation: 'Serialize Python dicts and parse JSON strings cleanly.',
        codeExample: `import json\ns = json.dumps({"ok": True})\nprint(s, json.loads(s)["ok"])`,
        expectedOutput: `{"ok": true} True`,
        isExecutableInSandbox: true,
      },
    ],
    quiz: [
      {
        prompt: 'Which function converts a Python dictionary into a JSON-formatted string?',
        options: ['json.loads()', 'json.dumps()', 'json.parse()', 'json.dict()'],
        correctOptionIndex: 1,
        explanation: '`json.dumps()` serializes Python objects into a JSON string.',
      },
    ],
  },
  {
    slug: 'collections-module',
    name: 'collections',
    category: 'Other Libraries',
    difficulty: 'intermediate',
    prerequisites: ['Dictionaries', 'Lists', 'Comprehensions'],
    prerequisiteLessonSlugs: ['dictionaries', 'lists', 'comprehensions'],
    requiredLevel: 'intermediate',
    introduction:
      'Python’s `collections` module provides specialized container datatypes—`Counter`, `defaultdict`, `deque`, and `namedtuple`—that simplify common patterns dramatically.',
    purposeAndUseCases:
      'Frequency counting (`Counter`), grouping records (`defaultdict(list)`), and O(1) queues (`deque`) for BFS & sliding windows.',
    installCommand: 'Standard Library (Built-in)',
    runtimeNote: 'Included in Python Standard Library. Runs natively in CodeBloom.',
    importantFunctions: [
      { name: 'Counter()', signature: 'Counter(iterable).most_common(n)', summary: 'Counts frequencies and retrieves top items in 1 line.' },
      { name: 'defaultdict()', signature: 'defaultdict(list)', summary: 'Auto-creates missing keys with a default factory.' },
      { name: 'deque()', signature: 'deque(maxlen=5)', summary: 'O(1) append/pop from BOTH ends (unlike list.pop(0)).' },
    ],
    miniProjectTitle: 'Tag Frequency & Grouping Analyzer',
    miniProjectBrief: 'Count top tags with `Counter.most_common()` and group students by track with `defaultdict(list)`.',
    orderIndex: 19,
    richContent: {
      learningObjectives: [
        'Tally frequencies cleanly using `Counter` and `.most_common(k)`.',
        'Group related records without `if key not in d:` boilerplate using `defaultdict(list)`.',
        'Use `deque` when popping from the front (`popleft()`) in `O(1)` time.',
      ],
      whyUseful: '`collections` eliminates repetitive dictionary initialization code and avoids slow `list.pop(0)` shifts.',
      importStatements: ['from collections import Counter, defaultdict, deque'],
      importantFunctionsDetailed: [
        { name: 'Counter', signature: 'Counter(["a", "b", "a"]).most_common(1)', parameters: 'iterable', returns: 'Counter subclass of dict', summary: 'Counts hashable items cleanly.' },
        { name: 'defaultdict', signature: 'groups = defaultdict(list)', parameters: 'factory callable like list, int, set', returns: 'defaultdict', summary: 'Initializes missing keys automatically.' },
        { name: 'deque', signature: 'q = deque([1, 2]); q.popleft()', parameters: 'iterable, optional maxlen', returns: 'deque', summary: 'Fast double-ended queue.' },
      ],
      practicalExamples: [
        {
          title: 'Example 1: Counter, defaultdict & deque in Action',
          code: `from collections import Counter, defaultdict, deque\ntags = ["python", "loops", "python", "lists", "python", "loops"]\nprint("Top 2 tags:", Counter(tags).most_common(2))\n\ngroups = defaultdict(list)\nfor name, level in [("Asha", "Beg"), ("Dev", "Int"), ("Riya", "Beg")]:\n    groups[level].append(name)\nprint("Grouped:", dict(groups))\n\nq = deque(["task1", "task2"])\nprint("Pop left:", q.popleft(), "| Remaining:", list(q))`,
          expectedOutput: `Top 2 tags: [('python', 3), ('loops', 2)]\nGrouped: {'Beg': ['Asha', 'Riya'], 'Int': ['Dev']}\nPop left: task1 | Remaining: ['task2']`,
          lineByLine: [
            '`Counter.most_common(2)` returns the top 2 frequent tags.',
            '`defaultdict(list)` appends without pre-checking if `"Beg"` existed.',
            '`deque.popleft()` removes the first item in `O(1)` time.',
          ],
          isExecutableInSandbox: true,
        },
        {
          title: 'Example 2: Named Records with namedtuple',
          code: `from collections import namedtuple\nLessonMeta = namedtuple("LessonMeta", ["slug", "xp"])\nitem = LessonMeta("operators", 35)\nprint(f"{item.slug} -> {item.xp} XP")`,
          expectedOutput: `operators -> 35 XP`,
          lineByLine: ['`namedtuple` adds readable field access on top of lightweight tuples.'],
          isExecutableInSandbox: true,
        },
      ],
      commonMistakes: [
        {
          title: 'Using list.pop(0) for Large Queues',
          whyIncorrect: '`list.pop(0)` shifts every remaining element (`O(n)`).',
          correctedCode: `from collections import deque\nq = deque([1, 2, 3])\nq.popleft()`,
        },
      ],
      bestPractices: [
        'Pass `defaultdict(list)` only factory functions without `()` (`list`, not `list()`).',
        'Prefer `deque` over `list.pop(0)` whenever managing FIFO queues or bounded logs (`maxlen=`).',
      ],
      realWorldApplications: ['Log frequency aggregation and trending topics.', 'Breadth-first graph traversal queues (`deque`).'],
      editablePractice: {
        prompt: 'Use `Counter` on `"banana"` to print the 2 most common characters.',
        starterCode: `from collections import Counter\nprint(Counter("banana").most_common(2))`,
        solution: `from collections import Counter\nprint(Counter("banana").most_common(2))`,
        isExecutableInSandbox: true,
      },
      miniExercises: [
        {
          question: 'Why is `deque.popleft()` faster than `list.pop(0)` on a 100,000-element queue?',
          hint: 'Think of memory shifting.',
          solution: '`deque` removes from the left end in `O(1)` without shifting all other items.',
          explanation: 'Double-ended queues avoid `O(n)` array shifting.',
        },
      ],
      summary: {
        revisionNotes: [
          '`Counter` computes frequencies and top items via `.most_common(n)`, while `defaultdict(list)` avoids missing-key checks.',
          '`deque` supports constant-time `O(1)` appends and pops from both left and right ends.',
        ],
        keySyntax: ['Counter(items).most_common(3)', 'defaultdict(list)', 'deque().popleft()'],
      },
    },
    lessons: [
      {
        title: 'Specialized Containers: Counter, defaultdict & deque',
        explanation: 'Write cleaner counting, grouping, and queue code.',
        codeExample: `from collections import Counter\nprint(Counter(["a", "b", "a"]).most_common(1))`,
        expectedOutput: `[('a', 2)]`,
        isExecutableInSandbox: true,
      },
    ],
    quiz: [
      {
        prompt: 'Which `collections` class provides `O(1)` `.append()` and `.popleft()` from both ends?',
        options: ['Counter', 'defaultdict', 'deque', 'OrderedDict'],
        correctOptionIndex: 2,
        explanation: '`deque` ("double-ended queue") supports `O(1)` pops/appends at both ends.',
      },
    ],
  },
];
