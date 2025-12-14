import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronRight, Code, Target, AlertCircle, Lightbulb, CheckCircle } from 'lucide-react';
import { Badge } from '@/components/UI/badge';
import { Card, CardContent } from '@/components/UI/card';

interface StyledDescriptionProps {
  description: string;
  testCases: Array<{
    input: string;
    expectedOutput: string;
  }>;
  difficulty: string;
  challengeId?: string;
}

export const StyledDescription: React.FC<StyledDescriptionProps> = ({
  description,
  testCases,
  difficulty,
  challengeId
}) => {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['problem']));


  const toggleSection = (section: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(section)) {
        next.delete(section);
      } else {
        next.add(section);
      }
      return next;
    });
  };

  // Parse the description - handle both JSON and plain text
  const parseDescription = (desc: string) => {
    // Try to parse as JSON first
    try {
      const jsonData = JSON.parse(desc);
      return {
        problem: jsonData.problem || '',
        examples: jsonData.examples || [],
        constraints: jsonData.constraints || [],
        approach: jsonData.approach || '',
        hints: [] as string[],
        followUp: ''
      };
    } catch {
      // Fallback to old text parsing for backward compatibility
      const sections = {
        problem: '',
        examples: [] as Array<{ input: string; output: string; explanation?: string }>,
        constraints: [] as string[],
        approach: '',
        hints: [] as string[],
        followUp: ''
      };

      const lines = desc.split('\n');
      let currentSection = 'problem';
      let currentExample: any = {};
      
      for (const line of lines) {
        const trimmed = line.trim();
        
        if (trimmed.startsWith('Example')) {
          currentSection = 'examples';
          if (Object.keys(currentExample).length > 0) {
            sections.examples.push(currentExample);
          }
          currentExample = {};
        } else if (trimmed.startsWith('Constraints:')) {
          currentSection = 'constraints';
        } else if (trimmed.startsWith('Hint:') || trimmed.startsWith('Follow-up:')) {
          currentSection = 'hints';
          sections.hints.push(trimmed);
        } else if (trimmed.startsWith('Input:')) {
          currentExample.input = trimmed.replace('Input:', '').trim();
        } else if (trimmed.startsWith('Output:')) {
          currentExample.output = trimmed.replace('Output:', '').trim();
        } else if (trimmed.startsWith('Explanation:')) {
          currentExample.explanation = trimmed.replace('Explanation:', '').trim();
        } else if (trimmed.startsWith('- ') && currentSection === 'constraints') {
          sections.constraints.push(trimmed.substring(2));
        } else if (currentSection === 'problem' && trimmed) {
          sections.problem += (sections.problem ? '\n' : '') + trimmed;
        }
      }
      
      if (Object.keys(currentExample).length > 0) {
        sections.examples.push(currentExample);
      }

      return sections;
    }
  };

  const sections = parseDescription(description);

  const SectionHeader = ({ 
    icon: Icon, 
    title, 
    sectionKey, 
    badge 
  }: { 
    icon: any; 
    title: string; 
    sectionKey: string; 
    badge?: string;
  }) => (
    <motion.div
      className="flex items-center justify-between p-3 cursor-pointer hover:bg-muted/50 rounded-lg transition-colors"
      onClick={() => toggleSection(sectionKey)}
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
    >
      <div className="flex items-center gap-3">
        <Icon className="h-5 w-5 text-primary" />
        <h3 className="font-semibold text-lg">{title}</h3>
        {badge && <Badge variant="secondary" className="text-xs">{badge}</Badge>}
      </div>
      <motion.div
        animate={{ rotate: expandedSections.has(sectionKey) ? 90 : 0 }}
        transition={{ duration: 0.2 }}
      >
        <ChevronRight className="h-4 w-4" />
      </motion.div>
    </motion.div>
  );

  return (
    <div className="space-y-4">
      {/* Problem Statement */}
      <Card className="overflow-hidden">
        <SectionHeader 
          icon={Target} 
          title="Problem Statement" 
          sectionKey="problem"
          badge={difficulty}
        />
        <AnimatePresence>
          {expandedSections.has('problem') && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <CardContent className="pt-0">
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                    {sections.problem}
                  </p>
                </div>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* Examples */}
      {sections.examples.length > 0 && (
        <Card className="overflow-hidden">
          <SectionHeader 
            icon={Code} 
            title="Examples" 
            sectionKey="examples"
            badge={`${sections.examples.length} example${sections.examples.length > 1 ? 's' : ''}`}
          />
          <AnimatePresence>
            {expandedSections.has('examples') && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <CardContent className="pt-0">
                  <div className="space-y-4">
                    {sections.examples.map((example, index) => (
                      <motion.div
                        key={index}
                        className="bg-gradient-to-r from-muted/50 to-muted/30 rounded-lg p-4 border-l-4 border-primary"
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <h4 className="font-semibold mb-3 flex items-center gap-2">
                          <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm">
                            {index + 1}
                          </span>
                          Example {index + 1}
                        </h4>
                        <div className="space-y-3">
                          <div>
                            <span className="font-medium text-sm text-green-600 dark:text-green-400">Input:</span>
                            <div className="mt-1 p-3 bg-background rounded border font-mono text-sm">
                              {example.input}
                            </div>
                          </div>
                          <div>
                            <span className="font-medium text-sm text-blue-600 dark:text-blue-400">Output:</span>
                            <div className="mt-1 p-3 bg-background rounded border font-mono text-sm">
                              {example.output}
                            </div>
                          </div>
                          {example.explanation && (
                            <div>
                              <span className="font-medium text-sm text-purple-600 dark:text-purple-400">Explanation:</span>
                              <div className="mt-1 p-3 bg-background rounded border text-sm text-muted-foreground">
                                {example.explanation}
                              </div>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      )}

      {/* Test Cases Preview */}
      <Card className="overflow-hidden">
        <SectionHeader 
          icon={CheckCircle} 
          title="Test Cases" 
          sectionKey="testcases"
          badge={`${testCases.length} cases`}
        />
        <AnimatePresence>
          {expandedSections.has('testcases') && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <CardContent className="pt-0">
                <div className="space-y-3">
                  {testCases.slice(0, 2).map((testCase, index) => (
                    <motion.div
                      key={index}
                      className="bg-muted/30 rounded-lg p-3 border"
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <span className="bg-secondary text-secondary-foreground rounded px-2 py-1 text-xs font-medium">
                          Case {index + 1}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <span className="font-medium text-muted-foreground">Input:</span>
                          <div className="mt-1 p-2 bg-background rounded font-mono">
                            {testCase.input}
                          </div>
                        </div>
                        <div>
                          <span className="font-medium text-muted-foreground">Expected:</span>
                          <div className="mt-1 p-2 bg-background rounded font-mono">
                            {testCase.expectedOutput}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {testCases.length > 2 && (
                    <div className="text-center text-sm text-muted-foreground">
                      ... and {testCases.length - 2} more test cases
                    </div>
                  )}
                </div>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* Constraints */}
      {sections.constraints.length > 0 && (
        <Card className="overflow-hidden">
          <SectionHeader 
            icon={AlertCircle} 
            title="Constraints" 
            sectionKey="constraints"
            badge={`${sections.constraints.length} items`}
          />
          <AnimatePresence>
            {expandedSections.has('constraints') && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <CardContent className="pt-0">
                  <ul className="space-y-2">
                    {sections.constraints.map((constraint, index) => (
                      <motion.li
                        key={index}
                        className="flex items-start gap-3 text-sm"
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <span className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0" />
                        <span className="text-muted-foreground">{constraint}</span>
                      </motion.li>
                    ))}
                  </ul>
                </CardContent>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      )}

      {/* Approach/Solution Strategy */}
      {sections.approach && (
        <Card className="overflow-hidden">
          <SectionHeader 
            icon={Lightbulb} 
            title="Approach & Strategy" 
            sectionKey="approach"
          />
          <AnimatePresence>
            {expandedSections.has('approach') && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <CardContent className="pt-0">
                  <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20 rounded-lg p-4 border-l-4 border-blue-500">
                    <div className="flex items-start gap-3">
                      <Lightbulb className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Solution Strategy</h4>
                        <p className="text-sm text-blue-700 dark:text-blue-300 leading-relaxed">
                          {sections.approach}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      )}





      {/* Hints */}
      {sections.hints.length > 0 && (
        <Card className="overflow-hidden">
          <SectionHeader 
            icon={Lightbulb} 
            title="Hints & Tips" 
            sectionKey="hints"
            badge={`${sections.hints.length} tip${sections.hints.length > 1 ? 's' : ''}`}
          />
          <AnimatePresence>
            {expandedSections.has('hints') && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <CardContent className="pt-0">
                  <div className="space-y-3">
                    {sections.hints.map((hint, index) => (
                      <motion.div
                        key={index}
                        className="bg-gradient-to-r from-yellow-50 to-yellow-100 dark:from-yellow-950/20 dark:to-yellow-900/20 rounded-lg p-3 border-l-4 border-yellow-500"
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <div className="flex items-start gap-3">
                          <Lightbulb className="h-4 w-4 text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0" />
                          <p className="text-sm text-yellow-800 dark:text-yellow-200">{hint}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      )}
    </div>
  );
};