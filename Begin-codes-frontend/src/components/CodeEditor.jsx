import CodeMirror from '@uiw/react-codemirror';
import { java } from '@codemirror/lang-java';
import { python } from '@codemirror/lang-python';
import { cpp } from '@codemirror/lang-cpp';
import { javascript } from '@codemirror/lang-javascript';
import { githubLight, githubDark } from '@uiw/codemirror-theme-github';
import { useTheme } from '../context/ThemeContext';

const LANGUAGE_EXTENSIONS = {
  java: java(),
  python: python(),
  cpp: cpp(),
  c: cpp(),
  javascript: javascript(),
};

export default function CodeEditor({ value, onChange, language }) {
  const { theme } = useTheme();
  return (
    <div className="bc-editor-wrap">
      <CodeMirror
        value={value}
        height="420px"
        theme={theme === 'dark' ? githubDark : githubLight}
        extensions={[LANGUAGE_EXTENSIONS[language] || javascript()]}
        onChange={onChange}
        basicSetup={{ tabSize: 4 }}
        aria-label="Code editor"
      />
    </div>
  );
}
