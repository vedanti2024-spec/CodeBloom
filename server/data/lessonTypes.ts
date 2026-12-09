export interface LessonExample {
  title: string;
  levelLabel: 'Basic Understanding' | 'Practical Application' | 'Real-World Scenario';
  code: string;
  expectedOutput: string;
  lineByLine: string[];
  approachNote?: string;
}

export interface CommonMistake {
  title: string;
  errorType: string;
  incorrectCode: string;
  whyIncorrect: string;
  correctedCode: string;
  expectedOutput?: string;
  explanation: string;
}

export interface LessonSubtopic {
  title: string;
  explanation: string;
  syntax?: string;
  code: string;
  expectedOutput: string;
  whenToUse: string;
  differencesNote?: string;
}

export interface LessonComparisonTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface PracticeExercise {
  type: 'Understanding' | 'Predict Output' | 'Find Error' | 'Write Code' | 'Problem Solving' | 'MCQ' | 'Fill in the Blank';
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  question: string;
  codeSnippet?: string;
  codeTemplate?: string;
  options?: string[];
  correctOptionIndex?: number;
  hint?: string;
  solution: string;
  explanation: string;
}

export interface LessonSummary {
  revisionNotes: string[];
  keyDefinitions?: { term: string; definition: string }[];
  keySyntax?: string[];
  mainConcepts?: string[];
}

export interface ConceptQAItem {
  question: string;
  answer: string;
  details?: string[];
}

export interface RichLessonContent {
  learningObjectives?: string[];
  whyImportant?: string;
  detailedOverview: string[];
  conceptQA?: ConceptQAItem[];
  syntaxGuide?: {
    syntax: string;
    breakdown: { token: string; meaning: string }[];
    structureNotes: string;
    variations: string[];
  };
  subtopics?: LessonSubtopic[];
  comparisonTable?: LessonComparisonTable;
  examples: LessonExample[];
  realWorldApplications: { title: string; description: string }[];
  commonMistakes: CommonMistake[];
  bestPractices: string[];
  tipsAndTricks?: string[];
  warningsAndLimitations?: string[];
  performanceNotes?: string[];
  relatedTopics?: string[];
  exercises: PracticeExercise[];
  summary?: LessonSummary;
}

export interface LessonQuizQuestionSeed {
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  questionType?: 'mcq' | 'output_prediction' | 'find_error';
}

export interface LessonSeed {
  slug: string;
  moduleSlug: string;
  moduleTitle: string;
  title: string;
  topicCategory: string;
  orderIndex: number;
  durationMinutes: number;
  xpReward: number;
  explanation: string;
  realLifeExample: string;
  codeExample: string;
  expectedOutput: string;
  stepByStep: string[];
  practicePrompt: string;
  practiceStarterCode: string;
  practiceSolution: string;
  richContent?: RichLessonContent;
  quiz: LessonQuizQuestionSeed[];
}

export interface RichLibraryContent {
  learningObjectives?: string[];
  whyUseful: string;
  importStatements: string[];
  syntaxRules?: string[];
  subtopics?: {
    title: string;
    explanation: string;
    code: string;
    expectedOutput: string;
    isExecutableInSandbox: boolean;
  }[];
  comparisonTable?: LessonComparisonTable;
  importantFunctionsDetailed: {
    name: string;
    signature: string;
    parameters: string;
    returns: string;
    summary: string;
  }[];
  practicalExamples: {
    title: string;
    code: string;
    expectedOutput: string;
    lineByLine: string[];
    isExecutableInSandbox: boolean;
  }[];
  commonMistakes?: {
    title: string;
    whyIncorrect: string;
    correctedCode: string;
  }[];
  bestPractices?: string[];
  realWorldApplications: string[];
  editablePractice?: {
    prompt: string;
    starterCode: string;
    solution: string;
    isExecutableInSandbox: boolean;
  };
  miniExercises: {
    question: string;
    hint?: string;
    solution: string;
    explanation: string;
  }[];
  summary?: {
    revisionNotes: string[];
    keySyntax: string[];
  };
}

export interface LibraryCourseSeed {
  slug: string;
  name: string;
  category:
    | 'Data Analysis'
    | 'Data Visualization'
    | 'Web & APIs'
    | 'Web & Internet'
    | 'Web Development'
    | 'Automation'
    | 'Other Libraries'
    | 'Machine Learning Introduction';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  prerequisites: string[];
  prerequisiteLessonSlugs: string[];
  requiredLevel: 'beginner' | 'intermediate' | 'advanced';
  introduction: string;
  purposeAndUseCases: string;
  installCommand: string;
  runtimeNote: string;
  importantFunctions: { name: string; signature: string; summary: string }[];
  miniProjectTitle: string;
  miniProjectBrief: string;
  orderIndex: number;
  richContent?: RichLibraryContent;
  lessons: {
    title: string;
    explanation: string;
    codeExample: string;
    expectedOutput: string;
    isExecutableInSandbox: boolean;
  }[];
  quiz: {
    prompt: string;
    options: string[];
    correctOptionIndex: number;
    explanation: string;
  }[];
}

export interface FinalAssessmentSeed {
  courseSlug: string;
  title: string;
  description: string;
  passPercentage: number;
  xpReward: number;
  timeLimitSeconds: number;
  questions: LessonQuizQuestionSeed[];
}
