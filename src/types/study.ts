export type OptionKey = 'A' | 'B' | 'C' | 'D' | 'E';

export type QuestionType = 'mcq' | 'open';

export interface QuestionOption {
  key: OptionKey;
  text: string;
}

export type ErCardinality =
  | 'one-mandatory'
  | 'one-optional'
  | 'many-mandatory'
  | 'many-optional';

export interface ErDiagramSpec {
  leftEntity: string;
  leftCardinality: ErCardinality;
  rightEntity: string;
  rightCardinality: ErCardinality;
  relationLabel?: string;
}

export type FlowchartShapeType =
  | 'terminator'
  | 'process'
  | 'decision'
  | 'input-output'
  | 'loop'
  | 'connector'
  | 'offpage-connector'
  | 'predefined-process'
  | 'document'
  | 'display'
  | 'flow-arrow';

export interface FlowchartShapeSpec {
  shape: FlowchartShapeType;
  label?: string;
  caption?: string;
}

export interface StudyQuestion {
  id: string;
  number: number;
  type?: QuestionType;
  text: string;
  codeSnippet?: string;
  erDiagram?: ErDiagramSpec;
  flowchartShape?: FlowchartShapeSpec;
  hint?: string;
  openTaskLabel?: string;
  openPlaceholder?: string;
  options: QuestionOption[];
  correctKey?: OptionKey;
  explanation?: string;
  modelAnswer?: string;
  modelAnswerIsCode?: boolean;
  subtopicId: string;
  subtopicTitle: string;
}

export interface SubtopicDefinition {
  id: string;
  title: string;
  startNumber: number;
  endNumber: number;
}

export interface ReferenceSchema {
  name: string;
  definition: string;
}

export interface DeduplicationReport {
  submittedCount: number;
  removedExactDuplicates: number;
  keptCount: number;
  removedExamples?: string[];
}

export interface ExamMixRule {
  subtopicId: string;
  ratio?: number;
  count?: number;
  min?: number;
}

export interface StudyTopic {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  createdAt: string;
  referenceTitle?: string;
  referenceShortLabel?: string;
  referenceSchemas?: ReferenceSchema[];
  deduplicationReport?: DeduplicationReport;
  examMixRules?: ExamMixRule[];
  subtopics: SubtopicDefinition[];
  questions: StudyQuestion[];
}

export interface QuestionAttempt {
  selectedKey?: OptionKey;
  userResponse?: string;
  isCorrect: boolean;
  updatedAt: number;
}

export interface TopicProgress {
  attempts: Record<string, QuestionAttempt>;
  bookmarks: string[];
  notes: Record<string, string>;
}

export type StudyViewMode = 'worksheet' | 'exam' | 'topics';

export type QuestionFilterStatus = 'all' | 'unanswered' | 'wrong' | 'correct' | 'bookmarked';
