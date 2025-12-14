import { useRef, useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { useThemeStore } from '@/store/themeStore';
import { LANGUAGES } from '@/utils/constants';
import { Code2, RotateCcw, Maximize2, Minimize2, Clock, Play, Pause, RotateCcw as Reset, Send } from 'lucide-react';
import { Button } from '@/components/UI/button';

interface CodeEditorProps {
  value: string;
  onChange: (value: string | undefined) => void;
  language: string;
  height?: string;
  readOnly?: boolean;
  onLanguageChange?: (language: string) => void;
  onReset?: () => void;
  onFullscreen?: () => void;
  isFullscreen?: boolean;
  isRunning?: boolean;
  onRun?: () => void;
  onSubmit?: () => void;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  onChange,
  language,
  height = '600px',
  readOnly = false,
  onLanguageChange,
  onReset,
  onFullscreen,
  isFullscreen = false,
  isRunning = false,
  onRun,
  onSubmit,
}) => {
  const { theme } = useThemeStore();
  const editorRef = useRef<any>(null);
  
  const [time, setTime] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [hasStartedTyping, setHasStartedTyping] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  
  useEffect(() => {
    if (isTimerRunning) {
      intervalRef.current = setInterval(() => {
        setTime(prev => prev + 1);
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isTimerRunning]);
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  const startTimer = () => setIsTimerRunning(true);
  const pauseTimer = () => setIsTimerRunning(false);
  const resetTimer = () => {
    setTime(0);
    setIsTimerRunning(false);
    setHasStartedTyping(false);
  };
  
  const handleCodeChange = (newValue: string | undefined) => {
    onChange(newValue);
    
    if (!hasStartedTyping && newValue && newValue.length > 0) {
      setHasStartedTyping(true);
      setIsTimerRunning(true);
    }
  };

  const handleEditorDidMount = (editor: any, monaco: any) => {
    editorRef.current = editor;
    setupLanguageProviders(monaco);
    
    // Force trigger suggestions
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Space, () => {
      editor.trigger('', 'editor.action.triggerSuggest', {});
    });
  };

  const setupLanguageProviders = (monaco: any) => {
    // Python completions
    monaco.languages.registerCompletionItemProvider('python', {
      provideCompletionItems: () => ({
        suggestions: [
          { label: 'print', kind: monaco.languages.CompletionItemKind.Function, insertText: 'print(${1:value})', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
          { label: 'len', kind: monaco.languages.CompletionItemKind.Function, insertText: 'len(${1:obj})', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
          { label: 'range', kind: monaco.languages.CompletionItemKind.Function, insertText: 'range(${1:stop})', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
          { label: 'int', kind: monaco.languages.CompletionItemKind.Class, insertText: 'int' },
          { label: 'str', kind: monaco.languages.CompletionItemKind.Class, insertText: 'str' },
          { label: 'list', kind: monaco.languages.CompletionItemKind.Class, insertText: 'list' },
          { label: 'dict', kind: monaco.languages.CompletionItemKind.Class, insertText: 'dict' },
          { label: 'def', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'def ${1:name}(${2:params}):\n    ${3:pass}', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
          { label: 'if', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'if ${1:condition}:\n    ${2:pass}', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
          { label: 'for', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'for ${1:item} in ${2:iterable}:\n    ${3:pass}', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
          { label: 'True', kind: monaco.languages.CompletionItemKind.Constant, insertText: 'True' },
          { label: 'False', kind: monaco.languages.CompletionItemKind.Constant, insertText: 'False' },
          { label: 'None', kind: monaco.languages.CompletionItemKind.Constant, insertText: 'None' },
        ]
      })
    });

    // Java completions
    monaco.languages.registerCompletionItemProvider('java', {
      provideCompletionItems: () => ({
        suggestions: [
          { label: 'System.out.println', kind: monaco.languages.CompletionItemKind.Method, insertText: 'System.out.println(${1:message});', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
          { label: 'public', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'public' },
          { label: 'private', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'private' },
          { label: 'static', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'static' },
          { label: 'int', kind: monaco.languages.CompletionItemKind.Class, insertText: 'int' },
          { label: 'String', kind: monaco.languages.CompletionItemKind.Class, insertText: 'String' },
          { label: 'boolean', kind: monaco.languages.CompletionItemKind.Class, insertText: 'boolean' },
          { label: 'double', kind: monaco.languages.CompletionItemKind.Class, insertText: 'double' },
          { label: 'class', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'class ${1:ClassName} {\n    ${2:// body}\n}', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
          { label: 'if', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'if (${1:condition}) {\n    ${2:// code}\n}', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
          { label: 'for', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'for (int ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n    ${3:// code}\n}', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
          { label: 'main', kind: monaco.languages.CompletionItemKind.Method, insertText: 'public static void main(String[] args) {\n    ${1:// code}\n}', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
          { label: 'true', kind: monaco.languages.CompletionItemKind.Constant, insertText: 'true' },
          { label: 'false', kind: monaco.languages.CompletionItemKind.Constant, insertText: 'false' },
          { label: 'null', kind: monaco.languages.CompletionItemKind.Constant, insertText: 'null' },
        ]
      })
    });



    // C# completions
    monaco.languages.registerCompletionItemProvider('csharp', {
      provideCompletionItems: () => ({
        suggestions: [
          { label: 'Console.WriteLine', kind: monaco.languages.CompletionItemKind.Method, insertText: 'Console.WriteLine(${1:message});', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
          { label: 'Console.ReadLine', kind: monaco.languages.CompletionItemKind.Method, insertText: 'Console.ReadLine()' },
          { label: 'public', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'public' },
          { label: 'private', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'private' },
          { label: 'static', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'static' },
          { label: 'int', kind: monaco.languages.CompletionItemKind.Class, insertText: 'int' },
          { label: 'string', kind: monaco.languages.CompletionItemKind.Class, insertText: 'string' },
          { label: 'bool', kind: monaco.languages.CompletionItemKind.Class, insertText: 'bool' },
          { label: 'double', kind: monaco.languages.CompletionItemKind.Class, insertText: 'double' },
          { label: 'var', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'var' },
          { label: 'List', kind: monaco.languages.CompletionItemKind.Class, insertText: 'List<${1:T}>', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
          { label: 'class', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'class ${1:ClassName}\n{\n    ${2:// body}\n}', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
          { label: 'if', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'if (${1:condition})\n{\n    ${2:// code}\n}', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
          { label: 'for', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'for (int ${1:i} = 0; ${1:i} < ${2:length}; ${1:i}++)\n{\n    ${3:// code}\n}', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
          { label: 'Main', kind: monaco.languages.CompletionItemKind.Method, insertText: 'static void Main(string[] args)\n{\n    ${1:// code}\n}', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
          { label: 'true', kind: monaco.languages.CompletionItemKind.Constant, insertText: 'true' },
          { label: 'false', kind: monaco.languages.CompletionItemKind.Constant, insertText: 'false' },
          { label: 'null', kind: monaco.languages.CompletionItemKind.Constant, insertText: 'null' },
        ]
      })
    });
  };

  const getMonacoLanguage = (lang: string) => {
    const map: Record<string, string> = {
      python: 'python',
      java: 'java',
      csharp: 'csharp',
      javascript: 'javascript'
    };
    return map[lang] || 'javascript';
  };

  const editorTheme = theme === 'dark' ? 'vs-dark' : 'vs';

  return (
    <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-md rounded-2xl border border-white/20 dark:border-slate-700/50 shadow-xl overflow-hidden flex flex-col h-full">
      <div className="bg-white/50 dark:bg-slate-900/50 border-b border-white/20 dark:border-slate-700/50 px-6 py-4 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-primary" />
            <span className="font-medium text-sm">Code</span>
          </div>
          
          {onLanguageChange && (
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value)}
              className="bg-white/50 dark:bg-slate-800/50 border border-white/30 dark:border-slate-600/50 rounded-lg px-3 py-2 text-sm font-medium backdrop-blur-sm focus:bg-white dark:focus:bg-slate-800 transition-all duration-200 min-w-[120px]"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.value} value={lang.value}>
                  {lang.label}
                </option>
              ))}
            </select>
          )}
          
          <div className="relative group">
            <Button
              onClick={!isTimerRunning ? startTimer : pauseTimer}
              variant="ghost"
              size="sm"
              className={`h-8 w-8 p-0 bg-white/30 dark:bg-slate-700/30 hover:bg-white/50 dark:hover:bg-slate-700/50 border border-white/20 dark:border-slate-600/50 backdrop-blur-sm ${
                isTimerRunning ? 'text-green-600' : 'text-blue-500'
              }`}
              title={isTimerRunning ? 'Pause timer' : 'Start timer'}
            >
              <Clock className="h-4 w-4" />
            </Button>
            
            {/* Hover tooltip with timer controls */}
            <div className="absolute top-full right-0 mt-2 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md rounded-lg border border-white/20 dark:border-slate-700/50 shadow-xl p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none group-hover:pointer-events-auto z-50 min-w-[160px]">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-sm font-bold text-slate-700 dark:text-slate-300">{formatTime(time)}</span>
                <div className="flex items-center gap-1">
                  {!isTimerRunning ? (
                    <Button
                      onClick={startTimer}
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 hover:bg-green-500/20 hover:text-green-600"
                    >
                      <Play className="h-3 w-3" />
                    </Button>
                  ) : (
                    <Button
                      onClick={pauseTimer}
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 hover:bg-orange-500/20 hover:text-orange-600"
                    >
                      <Pause className="h-3 w-3" />
                    </Button>
                  )}
                  <Button
                    onClick={resetTimer}
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 hover:bg-red-500/20 hover:text-red-600"
                  >
                    <Reset className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Click to {isTimerRunning ? 'pause' : 'start'} timer
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {onRun && (
            <Button
              onClick={onRun}
              disabled={isRunning}
              variant="outline"
              size="sm"
              className="bg-white/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 border-white/30 dark:border-slate-600/50 backdrop-blur-sm"
            >
              <Play className="h-4 w-4 mr-2" />
              {isRunning ? 'Running...' : 'Run'}
            </Button>
          )}
          {onSubmit && (
            <Button
              onClick={onSubmit}
              disabled={isRunning}
              size="sm"
              className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg"
            >
              <Send className="h-4 w-4 mr-2" />
              Submit
            </Button>
          )}
          {onReset && (
            <Button
              onClick={onReset}
              disabled={isRunning}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 bg-white/30 dark:bg-slate-700/30 hover:bg-white/50 dark:hover:bg-slate-700/50 border border-white/20 dark:border-slate-600/50 backdrop-blur-sm"
              title="Reset code to template"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          )}
          {onFullscreen && (
            <Button
              onClick={onFullscreen}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 bg-white/30 dark:bg-slate-700/30 hover:bg-white/50 dark:hover:bg-slate-700/50 border border-white/20 dark:border-slate-600/50 backdrop-blur-sm"
              title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </Button>
          )}
        </div>
      </div>
      
      <div className="flex-1">
        <Editor
          height={height === '100%' ? '100%' : height}
          language={getMonacoLanguage(language)}
          value={value}
          onChange={handleCodeChange}
          theme={editorTheme}
          onMount={handleEditorDidMount}
          options={{
            fontSize: 14,
            lineNumbers: 'on',
            automaticLayout: true,
            
            quickSuggestions: true,
            suggestOnTriggerCharacters: true,
            acceptSuggestionOnEnter: 'on',
            
            suggest: {
              showKeywords: true,
              showSnippets: true,
              showFunctions: true,
              showVariables: true,
              showClasses: true,
              showMethods: true,
              showProperties: true,
              showConstructors: true,
              showFields: true,
              showModules: true,
              filterGraceful: true
            },
            
            parameterHints: { enabled: true },
            hover: { enabled: true }
          }}
        />
      </div>
      
      <div className="p-3 text-xs text-slate-500 dark:text-slate-400 border-t border-white/20 dark:border-slate-700/50 bg-white/30 dark:bg-slate-900/30 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <span>Press Ctrl+Space for suggestions</span>
          <div className="flex items-center gap-4">
            <span className="font-medium">{language.toUpperCase()}</span>
            <span className="text-green-600 dark:text-green-400">✓ IntelliSense Active</span>
          </div>
        </div>
      </div>
    </div>
  );
};