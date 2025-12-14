import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MainLayout } from '@/layouts/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/UI/card';
import { Button } from '@/components/UI/button';
import { Badge } from '@/components/UI/badge';
import { CodeEditor } from '@/components/Editor/CodeEditor';
import { challengeApi } from '@/api/challengeApi';
import { submissionApi } from '@/api/submissionApi';
import { DIFFICULTY_BADGES, LANGUAGES } from '@/utils/constants';
import { useAuthStore } from '@/store/authStore';
import { useToast } from '@/components/UI/toast';
import { saveEditorCode, loadEditorCode, getLanguageTemplate, getEditorStorageKey } from '@/utils/helpers';
import ReactMarkdown from 'react-markdown';
import { Play, Send, CheckCircle2, XCircle, GripHorizontal, RotateCcw, Maximize2, Minimize2, Users, Code, Calendar, User, Copy, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMemo } from 'react';
import { Avatar } from '@/components/UI/Avatar';
import { StyledDescription } from '@/components/Challenge/StyledDescription';


export const ChallengeDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const solutionId = searchParams.get('solution');
  const { isAuthenticated } = useAuthStore();
  const { addToast } = useToast();
  const queryClient = useQueryClient();

  const [language, setLanguage] = useState(LANGUAGES[0].value);
  const [code, setCode] = useState('');
  const [selectedTestCase, setSelectedTestCase] = useState<number>(0);
  const [runResults, setRunResults] = useState<any>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState<'testcases' | 'testresult' | 'submissions'>('testcases');
  const [problemTab, setProblemTab] = useState<'description' | 'submissions' | 'solutions'>('description');
  const [bottomPanelHeight, setBottomPanelHeight] = useState(200);
  const [leftPanelWidth, setLeftPanelWidth] = useState(50); // percentage
  const [isResizing, setIsResizing] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const { data: challenge, isLoading } = useQuery({
    queryKey: ['challenge', id],
    queryFn: () => (id ? challengeApi.getById(id) : Promise.reject('No ID')),
    enabled: !!id,
  });

  const { user } = useAuthStore();
  
  const { data: submissions } = useQuery({
    queryKey: ['submissions', 'user', user?.id, id],
    queryFn: () => (id && user?.id ? submissionApi.listByUser(user.id) : Promise.reject('No ID or User')),
    enabled: !!id && !!user?.id,
  });

  // Filter submissions for current challenge only
  const challengeSubmissions = submissions?.filter(s => s.challengeId === id) || [];

  // Fetch community solutions with user details
  const { data: communitySolutions } = useQuery({
    queryKey: ['solutions', id],
    queryFn: async () => {
      if (!id) return [];
      try {
        const response = await fetch(`http://localhost:5000/api/submissions/challenge/${id}/solutions`);
        const data = await response.json();
        if (data.success) {
          return data.data;
        }
        return [];
      } catch (error) {
        console.error('Failed to fetch solutions:', error);
        return [];
      }
    },
    enabled: !!id,
  });

  // Group solutions by user
  const groupedSolutions = useMemo(() => {
    if (!communitySolutions) return [];
    
    const grouped = communitySolutions.reduce((acc: any, solution: any) => {
      const userId = solution.userId;
      if (!acc[userId]) {
        acc[userId] = {
          userId,
          username: solution.username || "Anonymous",
          profileImage: solution.profileImage || null,
          solutions: []
        };
      }
      acc[userId].solutions.push(solution);
      return acc;
    }, {});
    

    return Object.values(grouped);
  }, [communitySolutions]);

  const [selectedSolution, setSelectedSolution] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    if (selectedSolution?.code) {
      try {
        await navigator.clipboard.writeText(selectedSolution.code);
        setCopied(true);
        addToast('Code copied to clipboard!', 'success');
        setTimeout(() => setCopied(false), 2000);
      } catch (error) {
        addToast('Failed to copy code', 'error');
      }
    }
  };

  // Language flag mapping
  const getLanguageFlag = (language: string) => {
    const flags: Record<string, string> = {
      'javascript': '🟨',
      'python': '🐍',
      'java': '☕',
      'csharp': '🔷',
      'cpp': '⚡',
      'c': '🔧',
      'go': '🐹',
      'rust': '🦀',
      'php': '🐘',
      'ruby': '💎'
    };
    return flags[language.toLowerCase()] || '💻';
  };

  const { data: challengeTemplate, isLoading: templateLoading, refetch: refetchTemplate } = useQuery({
    queryKey: ['challengeTemplate', id, language],
    queryFn: () => (id ? challengeApi.getTemplate(id, language) : Promise.reject('No ID')),
    enabled: !!id && !!language,
    staleTime: 0,
    cacheTime: 0,
    refetchOnWindowFocus: false,
    refetchOnMount: true,
  });

  // Auto-refetch template when language changes
  useEffect(() => {
    if (id && language) {
      console.log('Language changed, refetching template:', { id, language });
      refetchTemplate();
    }
  }, [language, id, refetchTemplate]);

  // Debug logging
  useEffect(() => {
    console.log('Challenge Template Debug:', {
      id,
      language,
      challengeTemplate,
      templateLoading,
      challenge: challenge?.title
    });
  }, [id, language, challengeTemplate, templateLoading, challenge]);

  // Set initial code when challenge loads
  useEffect(() => {
    if (challenge && id && !templateLoading) {
      const savedCode = loadEditorCode(id, language);
      if (savedCode) {
        console.log('Loading saved code for:', { language, savedLength: savedCode.length });
        setCode(savedCode);
      } else if (challengeTemplate) {
        console.log('Setting fresh template:', { language, template: challengeTemplate.substring(0, 50) });
        setCode(challengeTemplate);
      } else {
        console.log('Using fallback template for:', language);
        setCode(getLanguageTemplate(language, challenge.starterCode));
      }
    }
  }, [challenge, id, templateLoading, challengeTemplate, language]);

  // Update code when language changes
  useEffect(() => {
    if (id && challenge && language) {
      const savedCode = loadEditorCode(id, language);
      console.log('Language changed effect:', { 
        language, 
        hasSavedCode: !!savedCode,
        templateAvailable: !!challengeTemplate
      });
      
      if (savedCode) {
        console.log('Found saved code, loading user code:', { language, savedLength: savedCode.length });
        setCode(savedCode);
      } else if (challengeTemplate) {
        console.log('No saved code, setting template:', { language, template: challengeTemplate.substring(0, 50) });
        setCode(challengeTemplate);
      } else {
        console.log('No template yet, using fallback:', language);
        setCode(getLanguageTemplate(language, challenge.starterCode));
      }
    }
  }, [language, id, challenge, challengeTemplate]);

  // Auto-open solution from query parameter
  useEffect(() => {
    if (solutionId && communitySolutions) {
      const solution = communitySolutions.find(s => s.id === solutionId);
      if (solution) {
        setSelectedSolution(solution);
        setProblemTab('solutions');
      }
    }
  }, [solutionId, communitySolutions]);

  // Removed auto-save - now only saves when running code

  const runMutation = useMutation({
    mutationFn: () => {
      if (!id || !challenge) throw new Error('Challenge not loaded');
      return submissionApi.execute({
        challengeId: id,
        language,
        code,
        tests: challenge.testCases.map((tc) => ({
          input: tc.input,
          expected: tc.expectedOutput,
        })),
      });
    },
    onSuccess: (data) => {
      console.log('API Response:', data);
      console.log('Results:', data.results);
      setRunResults(data);
      setIsRunning(false);
      if (data.passedAllTests) {
        addToast('All tests passed!', 'success');
      } else {
        addToast('Some tests failed', 'warning');
      }
    },
    onError: (error) => {
      setIsRunning(false);
      addToast(error instanceof Error ? error.message : 'Failed to run code', 'error');
    },
  });

  const handleRun = () => {
    // Save code to localStorage when running
    if (code && id) {
      saveEditorCode(id, language, code);
      console.log('Code saved on run:', { language, codeLength: code.length });
    }
    setIsRunning(true);
    runMutation.mutate();
  };

  const handleSubmit = async () => {
    const token = localStorage.getItem('token');
    const { user } = useAuthStore.getState();
    console.log('Submit - Full auth state:', { 
      isAuthenticated, 
      hasToken: !!token, 
      user: user?.username,
      userId: user?.id,
      tokenPreview: token?.substring(0, 50) + '...',
      tokenLength: token?.length
    });
    
    // Test the token by making a simple authenticated request first
    try {
      const testResponse = await fetch('http://localhost:5000/api/submissions/user/' + user?.id, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      console.log('Token test response:', testResponse.status, testResponse.statusText);
      if (testResponse.status === 401) {
        addToast('Authentication failed. Please login again.', 'error');
        localStorage.clear();
        navigate('/login');
        return;
      }
    } catch (testError) {
      console.error('Token test failed:', testError);
    }
    
    if (!token) {
      addToast('Please login to submit', 'warning');
      navigate('/login');
      return;
    }
    
    // Save code to localStorage when submitting
    if (code && id) {
      saveEditorCode(id, language, code);
      console.log('Code saved on submit:', { language, codeLength: code.length });
    }
    
    setIsRunning(true);
    try {
      if (!id || !challenge) throw new Error('Challenge not loaded');
      
      console.log('Making submission request with token:', token?.substring(0, 50) + '...');
      const result = await submissionApi.run({
        challengeId: id,
        language,
        code,
        tests: challenge.testCases.map((tc) => ({
          input: tc.input,
          expected: tc.expectedOutput,
        })),
      });
      
      console.log('Submission result:', result);
      setRunResults({
        passedAllTests: result.passedAllTests,
        results: result.results
      });
      
      if (result.passedAllTests) {
        addToast('🎉 Submission successful! Problem solved! (+10 XP)', 'success');
        // Refresh user data to update XP display
        const { refreshUser } = useAuthStore.getState();
        try {
          await refreshUser();
          console.log('User data refreshed after successful submission');
        } catch (error) {
          console.error('Failed to refresh user data:', error);
        }
      } else {
        addToast('Submission failed. Fix errors and try again.', 'error');
      }
    } catch (error: any) {
      console.error('Submit error:', error);
      if (error?.response?.status === 401) {
        addToast('Session expired. Please login again.', 'warning');
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        navigate('/login');
      } else {
        addToast(error instanceof Error ? error.message : 'Submission failed', 'error');
      }
    } finally {
      setIsRunning(false);
      // Refresh submissions list and solutions
      queryClient.invalidateQueries({ queryKey: ['submissions', 'user', user?.id, id] });
      queryClient.invalidateQueries({ queryKey: ['solutions', id] });
    }
  };

  const handleReset = () => {
    if (id) {
      localStorage.removeItem(getEditorStorageKey(id, language));
      const template = challengeTemplate || getLanguageTemplate(language, challenge?.starterCode);
      setCode(template);
      addToast('Code reset to template', 'success');
    }
  };

  const handleClearAllCode = () => {
    if (id && challenge) {
      // Clear saved code for all languages
      ['python', 'java', 'javascript', 'csharp', 'cpp'].forEach(lang => {
        localStorage.removeItem(getEditorStorageKey(id, lang));
      });
      // Set current language to template
      const template = challengeTemplate || getLanguageTemplate(language, challenge?.starterCode);
      setCode(template);
      addToast('All code cleared for this challenge', 'success');
    }
  };

  const handleRefreshTemplate = async () => {
    if (id) {
      try {
        console.log('Manually fetching template for:', { id, language });
        const freshTemplate = await challengeApi.getTemplate(id, language);
        console.log('Got fresh template:', freshTemplate);
        setCode(freshTemplate);
        addToast('Template refreshed', 'success');
      } catch (error) {
        console.error('Failed to refresh template:', error);
        addToast('Failed to refresh template', 'error');
      }
    }
  };

  const testDirectAPI = async () => {
    if (id) {
      try {
        const response = await fetch(`http://localhost:5000/api/challenges/${id}/template/${language}`);
        const data = await response.json();
        console.log('Direct API test result:', data);
        if (data.success && data.data?.template) {
          setCode(data.data.template);
          addToast('Direct API test successful', 'success');
        }
      } catch (error) {
        console.error('Direct API test failed:', error);
      }
    }
  };



  if (isLoading) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-8">
          <p>Loading challenge...</p>
        </div>
      </MainLayout>
    );
  }

  if (!challenge) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-8">
          <p>Challenge not found</p>
        </div>
      </MainLayout>
    );
  }

  if (isFullscreen) {
    return (
      <div className="fixed inset-0 bg-background z-50 flex flex-col">
        {/* Fullscreen Header */}
        <div className="p-4 border-b flex items-center justify-end gap-2">
          <Button onClick={handleRun} disabled={isRunning} variant="outline" size="sm">
            <Play className="mr-2 h-4 w-4" />
            {isRunning ? 'Running...' : 'Run'}
          </Button>
          <Button onClick={handleSubmit} disabled={isRunning} size="sm">
            <Send className="mr-2 h-4 w-4" />
            Submit
          </Button>
        </div>

        {/* Fullscreen Code Editor */}
        <div className="flex-1 flex flex-col min-h-0">
          <div 
            className="border-b overflow-hidden" 
            style={{ height: `calc(100% - ${bottomPanelHeight}px)` }}
          >
            <CodeEditor 
              value={code} 
              onChange={setCode} 
              language={language}
              height="100%"
              onLanguageChange={setLanguage}
              onReset={handleClearAllCode}
              onFullscreen={() => setIsFullscreen(false)}
              isFullscreen={true}
              isRunning={isRunning}
            />
          </div>
          
          <div
            className="h-1 cursor-row-resize bg-border hover:bg-muted transition-colors flex items-center justify-center"
            onMouseDown={(e) => {
              setIsResizing(true);
              const startY = e.clientY;
              const startHeight = bottomPanelHeight;
              const container = e.currentTarget.parentElement;
              const maxHeight = container ? container.clientHeight - 200 : 400;
              
              const handleMouseMove = (e: MouseEvent) => {
                const deltaY = startY - e.clientY;
                const newHeight = Math.max(150, Math.min(maxHeight, startHeight + deltaY));
                setBottomPanelHeight(newHeight);
              };
              
              const handleMouseUp = () => {
                setIsResizing(false);
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
              };
              
              document.addEventListener('mousemove', handleMouseMove);
              document.addEventListener('mouseup', handleMouseUp);
            }}
          >
            <GripHorizontal className="h-3 w-3 text-muted-foreground" />
          </div>

          <div 
            className="bg-background flex flex-col min-h-0"
            style={{ height: `${bottomPanelHeight}px` }}
          >
            <div className="flex border-b border-border bg-background">
              <button
                onClick={() => setActiveTab('testcases')}
                className={`px-4 py-3 text-sm font-medium relative ${
                  activeTab === 'testcases'
                    ? 'text-foreground border-b-2 border-orange-500'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Testcase
              </button>
              <button
                onClick={() => setActiveTab('testresult')}
                className={`px-4 py-3 text-sm font-medium relative ${
                  activeTab === 'testresult'
                    ? 'text-foreground border-b-2 border-orange-500'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Test Result
                {runResults && (
                  <span className={`ml-2 inline-flex items-center justify-center w-5 h-5 text-xs rounded-full ${
                    runResults.passedAllTests ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                  }`}>
                    {runResults.results?.filter((r: any) => r.passed).length || 0}
                  </span>
                )}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 min-h-0">
              {activeTab === 'testcases' && (
                <div className="flex h-full">
                  {/* Vertical Tab List */}
                  <div className="w-32 border-r border-border bg-muted/30">
                    <div className="p-2 space-y-1">
                      {challenge.testCases.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setSelectedTestCase(index)}
                          className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-colors ${
                            selectedTestCase === index
                              ? 'bg-primary text-primary-foreground shadow-sm'
                              : 'text-muted-foreground hover:bg-muted/50'
                          }`}
                        >
                          Case {index + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  {/* Test Case Content */}
                  <div className="flex-1 p-4">
                    {selectedTestCase !== null && challenge.testCases[selectedTestCase] && (
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 mb-4">
                          <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm font-semibold">
                            {selectedTestCase + 1}
                          </span>
                          <h3 className="font-semibold text-lg">
                            Test Case {selectedTestCase + 1}
                          </h3>
                        </div>
                        
                        <div className="space-y-4">
                          <div>
                            <span className="text-sm font-semibold text-green-600 dark:text-green-400 uppercase tracking-wide">Input:</span>
                            <div className="mt-2 p-4 bg-muted rounded-lg text-sm font-mono border">
                              {challenge.testCases[selectedTestCase].input}
                            </div>
                          </div>
                          <div>
                            <span className="text-sm font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wide">Expected Output:</span>
                            <div className="mt-2 p-4 bg-muted rounded-lg text-sm font-mono border">
                              {challenge.testCases[selectedTestCase].expectedOutput}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'testresult' && (
                <div className="space-y-3">
                  {runResults ? (
                    <>
                      <div className="flex items-center gap-2 mb-4">
                        {runResults.passedAllTests ? (
                          <>
                            <CheckCircle2 className="h-5 w-5 text-green-500" />
                            <span className="font-medium text-green-500">Accepted</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-5 w-5 text-red-500" />
                            <span className="font-medium text-red-500">Wrong Answer</span>
                          </>
                        )}
                        <span className="text-sm text-muted-foreground ml-2">
                          {runResults.results?.filter((r: any) => r.passed).length || 0} / {runResults.results?.length || 0} test cases passed
                        </span>
                      </div>
                      
                      {runResults.results && (
                        <div className="space-y-2">
                          {runResults.results.map((result: any, index: number) => (
                            <div key={index} className="border rounded-lg p-3">
                              <div className="flex items-center gap-2 mb-2">
                                {result.passed ? (
                                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                                ) : (
                                  <XCircle className="h-4 w-4 text-red-500" />
                                )}
                                <span className="font-medium text-sm">Test Case {index + 1}</span>
                              </div>
                              
                              {!result.passed && (
                                <div className="space-y-2 text-xs">
                                  <div>
                                    <span className="font-medium text-muted-foreground">Input:</span>
                                    <div className="mt-1 p-2 bg-muted rounded font-mono">
                                      {challenge.testCases[index]?.input}
                                    </div>
                                  </div>
                                  <div>
                                    <span className="font-medium text-muted-foreground">Expected:</span>
                                    <div className="mt-1 p-2 bg-muted rounded font-mono">
                                      {result.expected}
                                    </div>
                                  </div>
                                  <div>
                                    <span className="font-medium text-muted-foreground">Your Output:</span>
                                    <div className="mt-1 p-2 bg-red-50 dark:bg-red-950/20 rounded font-mono text-red-700 dark:text-red-400">
                                      {result.output || 'No output'}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center text-muted-foreground py-8">
                      <p>Run your code to see test results</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'submissions' && (
                <div className="space-y-3">
                  {submissions && submissions.length > 0 ? (
                    <div className="space-y-2">
                      {submissions.map((submission: any) => (
                        <div key={submission.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              {submission.passedAllTests ? (
                                <CheckCircle2 className="h-5 w-5 text-green-500" />
                              ) : (
                                <XCircle className="h-5 w-5 text-red-500" />
                              )}
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className={`font-medium ${
                                    submission.passedAllTests ? 'text-green-600' : 'text-red-600'
                                  }`}>
                                    {submission.passedAllTests ? 'Accepted' : 'Wrong Answer'}
                                  </span>
                                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                                    {submission.language}
                                  </span>
                                </div>
                                <div className="text-sm text-muted-foreground mt-1">
                                  {new Date(submission.submittedAt).toLocaleString()}
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          {submission.code && (
                            <details className="mt-3">
                              <summary className="cursor-pointer text-sm font-medium text-blue-600 hover:text-blue-800">
                                View Code
                              </summary>
                              <div className="mt-2 p-3 bg-muted rounded text-xs font-mono whitespace-pre-wrap overflow-x-auto">
                                {submission.code}
                              </div>
                            </details>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center text-muted-foreground py-8">
                      <p>No submissions yet</p>
                      <p className="text-sm mt-2">Submit your solution to see submission history</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
        <div className="h-screen flex">
        {/* Left Panel - Problem Description */}
        <div className="flex flex-col bg-white/70 dark:bg-slate-800/70 backdrop-blur-md border-r border-white/20 dark:border-slate-700/50" style={{ width: `${leftPanelWidth}%` }}>
          {/* Problem Navigation Tabs - LeetCode Style */}
          <div className="border-b border-white/20 dark:border-slate-700/50 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
            <div className="flex items-center justify-between px-2">
              <nav className="flex">
                <button
                  onClick={() => setProblemTab('description')}
                  className={`px-6 py-4 text-sm font-semibold relative transition-all duration-200 ${
                    problemTab === 'description'
                      ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-500 bg-blue-50/50 dark:bg-blue-900/20'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-white/50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  Description
                </button>
                <button
                  onClick={() => setProblemTab('submissions')}
                  className={`px-6 py-4 text-sm font-semibold relative transition-all duration-200 ${
                    problemTab === 'submissions'
                      ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-500 bg-blue-50/50 dark:bg-blue-900/20'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-white/50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  Submissions
                </button>
                <button
                  onClick={() => setProblemTab('solutions')}
                  className={`px-6 py-4 text-sm font-semibold relative transition-all duration-200 ${
                    problemTab === 'solutions'
                      ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-500 bg-blue-50/50 dark:bg-blue-900/20'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-white/50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  Solutions
                </button>

              </nav>
              <div className="flex items-center gap-2">
                <Button onClick={handleReset} variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-red-500/20 hover:text-red-600" title="Reset code">
                  <RotateCcw className="h-4 w-4" />
                </Button>
                <Button onClick={() => setIsFullscreen(true)} variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-blue-500/20 hover:text-blue-600" title="Fullscreen">
                  <Maximize2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Problem Title */}
          <div className="px-6 py-4 border-b border-white/20 dark:border-slate-700/50 bg-white/30 dark:bg-slate-900/30 backdrop-blur-sm">
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-bold text-slate-800 dark:text-white">{challenge.title}</h1>
              <Badge className={`${DIFFICULTY_BADGES[challenge.difficulty]} font-semibold px-3 py-1 shadow-sm`}>
                {challenge.difficulty}
              </Badge>
            </div>
          </div>
          
          {/* Problem Content */}
          <div className="flex-1 overflow-y-auto scrollbar-hide">
            <div className="p-6">
              {problemTab === 'description' && (
                <StyledDescription 
                  description={challenge.description}
                  testCases={challenge.testCases}
                  difficulty={challenge.difficulty}
                  challengeId={id}
                />
              )}
              {problemTab === 'submissions' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Your Submissions</h3>
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                      {challengeSubmissions.length} submission{challengeSubmissions.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                  {challengeSubmissions && challengeSubmissions.length > 0 ? (
                    <div className="space-y-3">
                      {challengeSubmissions.map((submission: any) => {
                        const visibleTests = submission.results?.filter((r: any) => !r.isHidden) || [];
                        const hiddenTests = submission.results?.filter((r: any) => r.isHidden) || [];
                        const visiblePassed = visibleTests.filter((r: any) => r.passed).length;
                        const hiddenPassed = hiddenTests.filter((r: any) => r.passed).length;
                        const hasError = submission.results?.some((r: any) => r.stderr || r.compile_output);
                        const errorMessage = submission.results?.find((r: any) => r.stderr || r.compile_output)?.stderr || submission.results?.find((r: any) => r.compile_output)?.compile_output;

                        return (
                          <div key={submission.id} className="bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm border border-white/30 dark:border-slate-600/50 rounded-xl p-4 hover:bg-white/70 dark:hover:bg-slate-800/70 transition-all duration-200 shadow-sm">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-3">
                                {submission.passedAllTests ? (
                                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                                ) : (
                                  <XCircle className="h-5 w-5 text-red-500" />
                                )}
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className={`font-medium ${
                                      submission.passedAllTests ? 'text-green-600' : 'text-red-600'
                                    }`}>
                                      {submission.passedAllTests ? 'Accepted' : 'Wrong Answer'}
                                    </span>
                                    <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
                                      {submission.language}
                                    </span>
                                  </div>
                                  <div className="text-sm text-muted-foreground mt-1">
                                    {new Date(submission.submittedAt).toLocaleString()}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Test Results Summary */}
                            <div className="mb-3 space-y-2 text-sm">
                              {visibleTests.length > 0 && (
                                <div className="flex items-center gap-2">
                                  <span className="text-muted-foreground">Visible:</span>
                                  <span className={visiblePassed === visibleTests.length ? 'text-green-600' : 'text-red-600'}>
                                    {visiblePassed}/{visibleTests.length} passed
                                  </span>
                                </div>
                              )}
                              {hiddenTests.length > 0 && (
                                <div className="flex items-center gap-2">
                                  <span className="text-muted-foreground">Hidden:</span>
                                  <span className={hiddenPassed === hiddenTests.length ? 'text-green-600' : 'text-orange-600'}>
                                    {hiddenPassed}/{hiddenTests.length} passed
                                  </span>
                                </div>
                              )}
                            </div>

                            {/* Error Display - Show all errors */}
                            {submission.results?.map((result: any, idx: number) => (
                              (result.stderr || result.error) && (
                                <div key={idx} className="mb-3 p-3 bg-red-50 dark:bg-red-950/30 rounded text-xs text-red-700 dark:text-red-300 font-mono whitespace-pre-wrap overflow-x-auto max-h-40 border border-red-300 dark:border-red-700">
                                  <div className="font-bold mb-2 text-red-800 dark:text-red-200">Error in Test {idx + 1}:</div>
                                  <div>{result.stderr || result.error}</div>
                                </div>
                              )
                            ))}

                            {/* View Test Results */}
                            {submission.results && submission.results.length > 0 && (
                              <details className="mt-3">
                                <summary className="cursor-pointer text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300">
                                  View Test Results
                                </summary>
                                <div className="mt-2 space-y-2 text-xs">
                                  {submission.results.map((result: any, idx: number) => (
                                    <div key={idx} className="p-2 bg-muted rounded border">
                                      <div className="flex items-center gap-2 mb-1">
                                        {result.passed ? (
                                          <CheckCircle2 className="h-3 w-3 text-green-500" />
                                        ) : (
                                          <XCircle className="h-3 w-3 text-red-500" />
                                        )}
                                        <span className="font-medium">Test {idx + 1}</span>
                                      </div>
                                      {!result.passed && (
                                        <div className="space-y-1 ml-5">
                                          <div><span className="text-muted-foreground">Input:</span> {result.input}</div>
                                          <div><span className="text-muted-foreground">Expected:</span> {result.expected}</div>
                                          <div><span className="text-muted-foreground">Got:</span> {result.output || 'No output'}</div>
                                          {result.stderr && <div className="text-red-600 dark:text-red-400 font-mono">{result.stderr}</div>}
                                          {result.error && <div className="text-red-600 dark:text-red-400 font-mono">{result.error}</div>}
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </details>
                            )}

                            
                            {submission.results?.some((r: any) => r.stderr || r.error) && (
                              <div className="mt-3 p-3 bg-red-50 dark:bg-red-950/30 rounded border border-red-300 dark:border-red-700">
                                <div className="font-bold text-red-800 dark:text-red-200 mb-2">Errors:</div>
                                {submission.results?.map((r: any, idx: number) => (
                                  (r.stderr || r.error) && (
                                    <div key={idx} className="text-xs text-red-700 dark:text-red-300 font-mono whitespace-pre-wrap mb-2">
                                      {r.stderr || r.error}
                                    </div>
                                  )
                                ))}
                              </div>
                            )}
                            
                            {submission.code && (
                              <details className="mt-3">
                                <summary className="cursor-pointer text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300">
                                  View Code
                                </summary>
                                <div className="mt-2 p-3 bg-muted rounded text-xs font-mono whitespace-pre-wrap overflow-x-auto">
                                  {submission.code}
                                </div>
                              </details>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center text-muted-foreground py-8">
                      <p>No submissions yet</p>
                      <p className="text-sm mt-2">Submit your solution to see submission history</p>
                    </div>
                  )}
                </div>
              )}

              {problemTab === 'solutions' && (
                <div className="space-y-4">
                  {selectedSolution ? (
                    <div className="space-y-6">
                      {/* Back Button */}
                      <div className="flex items-center gap-2 pb-4 border-b border-white/20 dark:border-slate-600/50">
                        <button
                          onClick={() => setSelectedSolution(null)}
                          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 shadow-lg text-sm font-medium"
                        >
                          ← Back to Solutions
                        </button>
                      </div>

                      {/* Solution Header */}
                      <div className="bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-950/30 dark:to-green-950/30 rounded-xl p-6 border border-emerald-200/50 dark:border-emerald-700/30">
                        <div className="flex items-center gap-4">
                          <div className="relative">
                            <Avatar 
                              src={selectedSolution.profileImage || ''} 
                              alt={selectedSolution.username || 'Anonymous'} 
                              size="lg" 
                              className="ring-4 ring-emerald-200 dark:ring-emerald-700/50" 
                            />
                            <div className="absolute -bottom-1 -right-1 bg-emerald-500 rounded-full p-1">
                              <CheckCircle2 className="h-4 w-4 text-white" />
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="text-xl font-bold text-emerald-800 dark:text-emerald-200">
                                {selectedSolution.userId === user?.id ? 'Your Solution' : 
                                 (selectedSolution.username || 'Anonymous Developer')}
                              </h3>
                              {selectedSolution.userId === user?.id && (
                                <span className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-3 py-1 rounded-full text-xs font-semibold">
                                  YOU
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-4 text-sm">
                              <div className="flex items-center gap-2">
                                <span className="text-2xl">{getLanguageFlag(selectedSolution.language)}</span>
                                <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                                  {selectedSolution.language}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                                <Calendar className="h-4 w-4" />
                                <span>{new Date(selectedSolution.submittedAt).toLocaleDateString()}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Solution Code */}
                      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl overflow-hidden shadow-2xl border border-slate-700">
                        <div className="bg-gradient-to-r from-slate-800 to-slate-700 px-6 py-4 border-b border-slate-600">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="flex gap-2">
                                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                              </div>
                              <span className="text-slate-300 font-medium">
                                {selectedSolution.language} Solution
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              <button
                                onClick={handleCopyCode}
                                className="flex items-center gap-2 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white rounded-lg transition-all duration-200 text-sm font-medium"
                              >
                                {copied ? (
                                  <>
                                    <Check className="h-4 w-4 text-green-400" />
                                    <span className="text-green-400">Copied!</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-4 w-4" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                              <div className="flex items-center gap-2 text-xs text-slate-400">
                                <span>✓ Accepted</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="p-6">
                          <pre className="text-sm font-mono text-green-400 whitespace-pre-wrap overflow-x-auto leading-relaxed">
                            <code>{selectedSolution.code}</code>
                          </pre>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Community Solutions</h3>
                        <span className="text-sm text-slate-500 dark:text-slate-400">
                          {groupedSolutions.length} developer{groupedSolutions.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                      {groupedSolutions.length > 0 ? (
                        <div className="space-y-3">
                          {groupedSolutions.map((userGroup: any) => (
                            <div key={userGroup.userId} className="bg-gradient-to-r from-white/60 to-slate-50/60 dark:from-slate-800/60 dark:to-slate-700/60 backdrop-blur-sm border border-white/40 dark:border-slate-600/40 rounded-xl p-5 hover:shadow-lg transition-all duration-200">
                              <div className="flex items-center gap-4 mb-4">
                                <div className="relative">
                                  <button
                                    onClick={() => userGroup.userId !== user?.id && navigate(`/user/${userGroup.username}`)}
                                    className={userGroup.userId !== user?.id ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}
                                  >
                                    <Avatar 
                                      src={userGroup.profileImage} 
                                      alt={userGroup.username} 
                                      size="md" 
                                      className="ring-2 ring-blue-200 dark:ring-blue-700/50" 
                                    />
                                  </button>
                                  {userGroup.userId === user?.id && (
                                    <div className="absolute -top-1 -right-1 bg-blue-500 rounded-full p-1">
                                      <User className="h-3 w-3 text-white" />
                                    </div>
                                  )}
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    {userGroup.userId === user?.id ? (
                                      <span className="font-semibold text-slate-800 dark:text-white">Your Solutions</span>
                                    ) : (
                                      <button
                                        onClick={() => navigate(`/user/${userGroup.username}`)}
                                        className="font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 underline"
                                      >
                                        {userGroup.username}
                                      </button>
                                    )}
                                    {userGroup.userId === user?.id && (
                                      <span className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-2 py-1 rounded-full text-xs font-semibold">
                                        YOU
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-sm text-slate-500 dark:text-slate-400">
                                    {userGroup.solutions.length} solution{userGroup.solutions.length !== 1 ? 's' : ''}
                                  </p>
                                </div>
                              </div>
                              <div className="flex flex-wrap gap-3">
                                {userGroup.solutions.map((solution: any) => (
                                  <button
                                    key={solution.id}
                                    onClick={() => setSelectedSolution(solution)}
                                    className="group flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50 border border-blue-200/50 dark:border-blue-700/50 rounded-lg hover:from-blue-100 hover:to-indigo-100 dark:hover:from-blue-900/70 dark:hover:to-indigo-900/70 transition-all duration-200 shadow-sm hover:shadow-md"
                                  >
                                    <span className="text-xl">{getLanguageFlag(solution.language)}</span>
                                    <div className="text-left">
                                      <div className="font-medium text-blue-800 dark:text-blue-200 text-sm">
                                        {solution.language}
                                      </div>
                                      <div className="text-xs text-blue-600 dark:text-blue-400">
                                        {new Date(solution.submittedAt).toLocaleDateString()}
                                      </div>
                                    </div>
                                    <Code className="h-4 w-4 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform" />
                                  </button>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center text-muted-foreground py-12">
                          <div className="relative mb-6">
                            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full blur-xl" />
                            <Users className="relative h-16 w-16 text-slate-400 dark:text-slate-500 mx-auto" />
                          </div>
                          <h4 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-2">
                            No Community Solutions Yet
                          </h4>
                          <p className="text-slate-500 dark:text-slate-400 mb-4">
                            Be the first to solve this challenge and share your solution!
                          </p>
                          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30 rounded-lg border border-blue-200/50 dark:border-blue-700/30">
                            <Code className="h-4 w-4 text-blue-500" />
                            <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                              Solve & Share First
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>
        </div>

        {/* Vertical Resize Handle */}
        <div
          className="w-1 cursor-col-resize bg-border hover:bg-muted transition-colors flex items-center justify-center"
          onMouseDown={(e) => {
            setIsResizing(true);
            const startX = e.clientX;
            const startWidth = leftPanelWidth;
            
            const handleMouseMove = (e: MouseEvent) => {
              const containerWidth = window.innerWidth;
              const deltaX = e.clientX - startX;
              const deltaPercent = (deltaX / containerWidth) * 100;
              const newWidth = Math.max(25, Math.min(75, startWidth + deltaPercent));
              setLeftPanelWidth(newWidth);
            };
            
            const handleMouseUp = () => {
              setIsResizing(false);
              document.removeEventListener('mousemove', handleMouseMove);
              document.removeEventListener('mouseup', handleMouseUp);
            };
            
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
          }}
        >
        </div>

        {/* Right Panel - Code Editor and Test Panel */}
        <div className="flex flex-col bg-white/70 dark:bg-slate-800/70 backdrop-blur-md" style={{ width: `${100 - leftPanelWidth}%` }}>

          {/* Code Editor and Test Panel Container */}
          <div className="flex-1 flex flex-col min-h-0">
            {/* Code Editor */}
            <div 
              className="border-b overflow-hidden" 
              style={{ height: `calc(100% - ${bottomPanelHeight}px)` }}
            >
              <CodeEditor 
                value={code} 
                onChange={setCode} 
                language={language}
                height="100%"
                onLanguageChange={setLanguage}
                onReset={handleClearAllCode}
                onFullscreen={() => setIsFullscreen(true)}
                isFullscreen={false}
                isRunning={isRunning}
                onRun={handleRun}
                onSubmit={handleSubmit}
              />
            </div>
            
            {/* Resize Handle */}
            <div
              className="h-1 cursor-row-resize bg-border hover:bg-muted transition-colors flex items-center justify-center"
              onMouseDown={(e) => {
                setIsResizing(true);
                const startY = e.clientY;
                const startHeight = bottomPanelHeight;
                const container = e.currentTarget.parentElement;
                const maxHeight = container ? container.clientHeight - 200 : 400;
                
                const handleMouseMove = (e: MouseEvent) => {
                  const deltaY = startY - e.clientY;
                  const newHeight = Math.max(150, Math.min(maxHeight, startHeight + deltaY));
                  setBottomPanelHeight(newHeight);
                };
                
                const handleMouseUp = () => {
                  setIsResizing(false);
                  document.removeEventListener('mousemove', handleMouseMove);
                  document.removeEventListener('mouseup', handleMouseUp);
                };
                
                document.addEventListener('mousemove', handleMouseMove);
                document.addEventListener('mouseup', handleMouseUp);
              }}
            >
              <GripHorizontal className="h-3 w-3 text-muted-foreground" />
            </div>

            {/* Bottom Panel - Test Cases and Results */}
            <div 
              className="bg-background flex flex-col min-h-0"
              style={{ height: `${bottomPanelHeight}px` }}
            >
              {/* Tab Headers - LeetCode Style */}
              <div className="flex items-center justify-between border-b border-white/20 dark:border-slate-700/50 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm px-2">
                <div className="flex">
                  <button
                    onClick={() => setActiveTab('testcases')}
                    className={`px-6 py-4 text-sm font-semibold relative transition-all duration-200 ${
                      activeTab === 'testcases'
                        ? 'text-orange-600 dark:text-orange-400 border-b-2 border-orange-500 bg-orange-50/50 dark:bg-orange-900/20'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-white/50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    Testcase
                  </button>
                  <button
                    onClick={() => setActiveTab('testresult')}
                    className={`px-6 py-4 text-sm font-semibold relative transition-all duration-200 ${
                      activeTab === 'testresult'
                        ? 'text-orange-600 dark:text-orange-400 border-b-2 border-orange-500 bg-orange-50/50 dark:bg-orange-900/20'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-white/50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    Test Result
                    {runResults && (
                      <span className={`ml-2 inline-flex items-center justify-center w-5 h-5 text-xs rounded-full shadow-sm ${
                        runResults.passedAllTests ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                      }`}>
                        {runResults.results?.filter((r: any) => r.passed).length || 0}
                      </span>
                    )}
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {challenge.testCases.length} test cases
                  </span>
                  <Button onClick={handleClearAllCode} variant="ghost" size="sm" className="h-8 px-3 text-xs hover:bg-red-500/20 hover:text-red-600" title="Clear all code">
                    Clear All
                  </Button>
                </div>
              </div>

              {/* Tab Content */}
              <div className="flex-1 overflow-y-auto scrollbar-hide p-6 min-h-0">
                {activeTab === 'testcases' && (
                  <div className="flex h-full">
                    {/* Vertical Tab List */}
                    <div className="w-32 border-r border-white/20 dark:border-slate-600/50 bg-white/30 dark:bg-slate-900/30">
                      <div className="p-2 space-y-1">
                        {challenge.testCases.map((_, index) => (
                          <button
                            key={index}
                            onClick={() => setSelectedTestCase(index)}
                            className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-colors ${
                              selectedTestCase === index
                                ? 'bg-blue-500 text-white shadow-sm'
                                : 'text-slate-600 dark:text-slate-400 hover:bg-white/50 dark:hover:bg-slate-800/50'
                            }`}
                          >
                            Case {index + 1}
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    {/* Test Case Content */}
                    <div className="flex-1 p-4">
                      {selectedTestCase !== null && challenge.testCases[selectedTestCase] && (
                        <div className="space-y-4">
                          <div className="flex items-center gap-2 mb-4">
                            <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-semibold">
                              {selectedTestCase + 1}
                            </span>
                            <h3 className="font-semibold text-lg text-slate-800 dark:text-white">
                              Test Case {selectedTestCase + 1}
                            </h3>
                          </div>
                          
                          <div className="space-y-4">
                            <div>
                              <span className="text-sm font-semibold text-green-600 dark:text-green-400 uppercase tracking-wide">Input:</span>
                              <div className="mt-2 p-4 bg-slate-100/50 dark:bg-slate-900/50 rounded-lg text-sm font-mono border border-slate-200/50 dark:border-slate-700/50">
                                {challenge.testCases[selectedTestCase].input}
                              </div>
                            </div>
                            <div>
                              <span className="text-sm font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wide">Expected Output:</span>
                              <div className="mt-2 p-4 bg-slate-100/50 dark:bg-slate-900/50 rounded-lg text-sm font-mono border border-slate-200/50 dark:border-slate-700/50">
                                {challenge.testCases[selectedTestCase].expectedOutput}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'testresult' && (
                  <div className="space-y-3">
                    {runResults ? (
                      <>
                        <div className="flex items-center gap-2 mb-4">
                          {runResults.passedAllTests ? (
                            <>
                              <CheckCircle2 className="h-5 w-5 text-green-500" />
                              <span className="font-medium text-green-500">Accepted</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="h-5 w-5 text-red-500" />
                              <span className="font-medium text-red-500">Wrong Answer</span>
                            </>
                          )}
                          <span className="text-sm text-muted-foreground ml-2">
                            {runResults.results?.filter((r: any) => r.passed).length || 0} / {runResults.results?.length || 0} test cases passed
                          </span>
                        </div>
                        
                        {runResults.results && (
                          <div className="space-y-2">
                            {runResults.results.map((result: any, index: number) => (
                              <div key={index} className="border rounded-lg p-3">
                                <div className="flex items-center gap-2 mb-2">
                                  {result.passed ? (
                                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                                  ) : (
                                    <XCircle className="h-4 w-4 text-red-500" />
                                  )}
                                  <span className="font-medium text-sm">
                                    Test Case {index + 1}
                                    {result.isHidden && (
                                      <span className="ml-2 text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded">
                                        Hidden
                                      </span>
                                    )}
                                  </span>
                                </div>
                                
                                {!result.passed && (
                                  <div className="space-y-2 text-xs">
                                    {!result.isHidden ? (
                                      <div>
                                        <span className="font-medium text-muted-foreground">Input:</span>
                                        <div className="mt-1 p-2 bg-muted rounded font-mono">
                                          {result.input}
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="text-orange-600 dark:text-orange-400 text-center py-2">
                                        Hidden test case details not shown
                                      </div>
                                    )}
                                    {!result.isHidden && (
                                      <>
                                        <div>
                                          <span className="font-medium text-muted-foreground">Expected:</span>
                                          <div className="mt-1 p-2 bg-muted rounded font-mono">
                                            {result.expected}
                                          </div>
                                        </div>
                                        <div>
                                          <span className="font-medium text-muted-foreground">Your Output:</span>
                                          <div className="mt-1 p-2 bg-red-50 dark:bg-red-950/20 rounded font-mono text-red-700 dark:text-red-400">
                                            {result.output || 'No output'}
                                          </div>
                                        </div>
                                      </>
                                    )}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-center text-muted-foreground py-8">
                        <p>Run your code to see test results</p>
                      </div>
                    )}
                  </div>
                )}


              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </MainLayout>
  );
};

