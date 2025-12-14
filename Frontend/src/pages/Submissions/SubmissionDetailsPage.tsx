import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { MainLayout } from '@/layouts/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/UI/card';
import { Badge } from '@/components/UI/badge';
import { CodeEditor } from '@/components/Editor/CodeEditor';
import { submissionApi } from '@/api/submissionApi';
import { formatDate, formatTime, formatMemory } from '@/utils/helpers';
import { CheckCircle2, XCircle, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/UI/button';

export const SubmissionDetailsPage = () => {
  const { id } = useParams<{ id: string }>();

  const { data: submission, isLoading } = useQuery({
    queryKey: ['submission', id],
    queryFn: () => (id ? submissionApi.getById(id) : Promise.reject('No ID')),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-8">
          <p>Loading submission...</p>
        </div>
      </MainLayout>
    );
  }

  if (!submission) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-8">
          <p>Submission not found</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        <Link to="/submissions">
          <Button variant="ghost" className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Submissions
          </Button>
        </Link>

        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="mb-2 text-3xl font-bold">{submission.challengeTitle || 'Challenge'}</h1>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span>{formatDate(submission.submittedAt)}</span>
                <Badge>{submission.language}</Badge>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {submission.passedAllTests ? (
                <>
                  <CheckCircle2 className="h-6 w-6 text-green-500" />
                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                    Passed
                  </Badge>
                </>
              ) : (
                <>
                  <XCircle className="h-6 w-6 text-red-500" />
                  <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                    Failed
                  </Badge>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Code */}
          <Card>
            <CardHeader>
              <CardTitle>Code</CardTitle>
            </CardHeader>
            <CardContent>
              <CodeEditor
                value={submission.code}
                onChange={() => {}}
                language={submission.language}
                height="500px"
                readOnly
              />
            </CardContent>
          </Card>

          {/* Results */}
          <Card>
            <CardHeader>
              <CardTitle>Test Results</CardTitle>
              {submission.runtime !== undefined && (
                <CardDescription>
                  Runtime: {formatTime(submission.runtime)}
                  {submission.memory !== undefined && (
                    <> | Memory: {formatMemory(submission.memory)}</>
                  )}
                </CardDescription>
              )}
            </CardHeader>
            <CardContent>
              {submission.results && submission.results.length > 0 ? (
                <div className="space-y-4">
                  {submission.results.map((result, index) => (
                    <div
                      key={index}
                      className={`rounded-lg border p-4 ${
                        result.passed
                          ? 'border-green-500 bg-green-50 dark:bg-green-950'
                          : 'border-red-500 bg-red-50 dark:bg-red-950'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-3">
                        {result.passed ? (
                          <CheckCircle2 className="h-5 w-5 text-green-500" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-500" />
                        )}
                        <span className="font-semibold">
                          Test Case {index + 1} - {result.passed ? 'Passed' : 'Failed'}
                        </span>
                        {result.timeMs !== undefined && (
                          <span className="ml-auto text-sm text-muted-foreground">
                            {formatTime(result.timeMs)}
                          </span>
                        )}
                      </div>

                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="font-medium">Input:</span>
                          <pre className="mt-1 rounded bg-background p-2">{result.input}</pre>
                        </div>
                        <div>
                          <span className="font-medium">Expected:</span>
                          <pre className="mt-1 rounded bg-background p-2">{result.expected}</pre>
                        </div>
                        {result.output && (
                          <div>
                            <span className="font-medium">Output:</span>
                            <pre className="mt-1 rounded bg-background p-2">{result.output}</pre>
                          </div>
                        )}
                        {result.error && (
                          <div>
                            <span className="font-medium text-red-500">Error:</span>
                            <pre className="mt-1 rounded bg-background p-2 text-red-500">
                              {result.error}
                            </pre>
                          </div>
                        )}
                        {result.stderr && (
                          <div>
                            <span className="font-medium text-yellow-500">Stderr:</span>
                            <pre className="mt-1 rounded bg-background p-2 text-yellow-500">
                              {result.stderr}
                            </pre>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">No test results available</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
};


