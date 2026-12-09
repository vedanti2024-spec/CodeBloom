import React from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { oneDark } from '@codemirror/theme-one-dark';

interface PythonEditorProps {
  value: string;
  onChange?: (val: string) => void;
  height?: string;
  readOnly?: boolean;
}

export const PythonEditor: React.FC<PythonEditorProps> = ({
  value,
  onChange,
  height = '260px',
  readOnly = false,
}) => {
  return (
    <div className="rounded-2xl overflow-hidden border border-[#DCD2FF] dark:border-[#7555D9]/35 bg-[#171936] shadow-sm text-sm min-w-0 max-w-full">
      <div className="flex items-center justify-between px-3.5 py-2 bg-[#12142B] border-b border-white/10 select-none">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-400/85" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400/85" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/85" />
        </div>
        <span className="text-[11px] font-mono font-semibold text-[#C8C6E8] bg-white/10 px-2 py-0.5 rounded-md">
          python3 {readOnly ? '• example' : '• editor'}
        </span>
      </div>
      <CodeMirror
        value={value}
        height={height}
        theme={oneDark}
        extensions={[python()]}
        editable={!readOnly}
        onChange={(val) => onChange?.(val)}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLine: !readOnly,
          autocompletion: true,
          indentOnInput: true,
        }}
      />
    </div>
  );
};
