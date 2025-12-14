import { CheckCircle2, XCircle } from 'lucide-react';

interface SubmissionResultProps {
  runResults: any;
  challenge: any;
}

export const SubmissionResult = ({ runResults, challenge }: SubmissionResultProps) => {
  if (!runResults) {
    return (
      <div className="text-center text-muted-foreground py-8">
        <p>Run your code to see test results</p>
      </div>
    );
  }

  const passedCount = runResults.results?.filter((r: any) => r.passed).length || 0;
  const totalCount = runResults.results?.length || 0;
  const hiddenTestsFailed = !runResults.passedAllTests && runResults.results?.some((r: any) => r.isHidden && !r.passed);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-4 p-4 bg-slate-100/50 dark:bg-slate-900/50 rounded-lg">
        {runResults.passedAllTests ? (
          <>
            <CheckCircle2 className="h-5 w-5 text-green-500" />
            <span className="font-medium text-green-500">Accepted</span>
            <span className="text-sm text-muted-foreground ml-2">
              All {totalCount} test cases passed
            </span>
          </>
        ) : (
          <>
            <XCircle className="h-5 w-5 text-red-500" />
            <span className="font-medium text-red-500">Wrong Answer</span>
            <span className="text-sm text-muted-foreground ml-2">
              {passedCount} / {totalCount} visible test cases passed
            </span>
            {hiddenTestsFailed && (
              <span className="text-xs bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300 px-2 py-1 rounded ml-2">
                Failed on hidden test case
              </span>
            )}
          </>
        )}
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
                    <span className="ml-2 text-xs bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300 px-2 py-1 rounded">
                      Hidden
                    </span>
                  )}
                </span>
              </div>
              
              {!result.passed && (
                <div className="space-y-2 text-xs">
                  {!result.isHidden ? (
                    <>
                      <div>
                        <span className="font-medium text-muted-foreground">Input:</span>
                        <div className="mt-1 p-2 bg-muted rounded font-mono">
                          {result.input}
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
                    </>
                  ) : (
                    <div className="text-orange-600 dark:text-orange-400 text-center py-2 bg-orange-50/50 dark:bg-orange-950/20 rounded">
                      Hidden test case - details not shown
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
