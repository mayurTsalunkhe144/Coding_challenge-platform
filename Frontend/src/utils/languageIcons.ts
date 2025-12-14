import { SiPython, SiJavascript, SiJava, SiCsharp, SiCplusplus, SiC, SiGo, SiRust, SiPhp, SiRuby } from 'react-icons/si';

export const getLanguageIcon = (language: string) => {
  const icons: Record<string, any> = {
    python: SiPython,
    javascript: SiJavascript,
    java: SiJava,
    csharp: SiCsharp,
    cpp: SiCplusplus,
    c: SiC,
    go: SiGo,
    rust: SiRust,
    php: SiPhp,
    ruby: SiRuby,
  };
  return icons[language.toLowerCase()] || null;
};
