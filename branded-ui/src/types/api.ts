// API Types for QAFlow and Activepieces integration

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  platformId?: string;
  created: string;
  updated: string;
}

export interface Flow {
  id: string;
  displayName: string;
  description?: string;
  status: 'ENABLED' | 'DISABLED';
  created: string;
  updated: string;
  version: {
    id: string;
    displayName: string;
    trigger: FlowTrigger;
    actions: Record<string, FlowAction>;
    created: string;
    updated: string;
  };
  publishedVersionId?: string;
  projectId: string;
}

export interface FlowTrigger {
  name: string;
  displayName: string;
  type: 'WEBHOOK' | 'SCHEDULE' | 'PIECE_TRIGGER';
  settings: Record<string, any>;
  nextAction?: string;
}

export interface FlowAction {
  name: string;
  displayName: string;
  type: 'PIECE' | 'CODE' | 'BRANCH' | 'LOOP';
  settings: Record<string, any>;
  nextAction?: string;
  onSuccessAction?: string;
  onFailureAction?: string;
}

export interface FlowRun {
  id: string;
  flowId: string;
  flowVersionId: string;
  projectId: string;
  status: 'RUNNING' | 'SUCCEEDED' | 'FAILED' | 'PAUSED' | 'STOPPED';
  startTime: string;
  finishTime?: string;
  logsFileId?: string;
  tasks?: number;
  tags?: string[];
  environment: 'PRODUCTION' | 'TESTING';
  pauseMetadata?: any;
  executionOutput?: FlowExecutionOutput;
}

export interface FlowExecutionOutput {
  duration: number;
  tasks: number;
  executionState: {
    steps: Record<string, StepOutput>;
  };
}

export interface StepOutput {
  type: 'PIECE' | 'CODE' | 'BRANCH' | 'LOOP';
  status: 'SUCCEEDED' | 'FAILED' | 'RUNNING' | 'STOPPED';
  input: Record<string, any>;
  output?: Record<string, any>;
  duration?: number;
  errorMessage?: string;
}

export interface Connection {
  id: string;
  name: string;
  type: string;
  pieceName: string;
  projectId: string;
  value: Record<string, any>;
  created: string;
  updated: string;
}

export interface Piece {
  name: string;
  displayName: string;
  description: string;
  version: string;
  minimumSupportedRelease: string;
  maximumSupportedRelease: string;
  auth?: PieceAuth;
  actions: Record<string, PieceAction>;
  triggers: Record<string, PieceTrigger>;
}

export interface PieceAuth {
  type: 'OAUTH2' | 'SECRET_TEXT' | 'BASIC' | 'API_KEY' | 'CUSTOM';
  required: boolean;
  description?: string;
  displayName: string;
}

export interface PieceAction {
  displayName: string;
  description: string;
  props: Record<string, PieceProperty>;
  sampleData?: Record<string, any>;
}

export interface PieceTrigger {
  displayName: string;
  description: string;
  props: Record<string, PieceProperty>;
  sampleData?: Record<string, any>;
  type: 'POLLING' | 'WEBHOOK';
}

export interface PieceProperty {
  displayName: string;
  description: string;
  required: boolean;
  type: 'SHORT_TEXT' | 'LONG_TEXT' | 'NUMBER' | 'CHECKBOX' | 'DROPDOWN' | 'STATIC_DROPDOWN' | 'DYNAMIC_DROPDOWN' | 'JSON' | 'ARRAY' | 'OBJECT' | 'FILE' | 'DATE_TIME';
  defaultValue?: any;
  options?: Array<{ label: string; value: any }>;
}

export interface Platform {
  id: string;
  name: string;
  primaryColor: string;
  logoIconUrl: string;
  fullLogoUrl: string;
  favIconUrl: string;
  created: string;
  updated: string;
  filteredPieceNames: string[];
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPassword?: string;
  smtpSenderEmail?: string;
  smtpUseSSL?: boolean;
  privacyPolicyUrl?: string;
  termsOfServiceUrl?: string;
  cloudAuthEnabled: boolean;
  emailAuthEnabled: boolean;
  federatedAuthProviders: Record<string, any>;
  enforceAllowedAuthDomains: boolean;
  allowedAuthDomains: string[];
  showPoweredBy: boolean;
  embeddingEnabled: boolean;
}

// QAFlow specific types
export interface QAFlowExecution extends FlowRun {
  workflowName?: string;
  trigger?: string;
  duration?: string;
  testResults?: {
    totalTests: number;
    passedTests: number;
    failedTests: number;
    status: 'success' | 'failed';
    logs: string;
    artifacts: string[];
  };
  aiAnalysis?: {
    rootCause: string;
    suggestedFixes: string[];
    priority: 'High' | 'Medium' | 'Low';
    estimatedFixTime: string;
    confidence: number;
    affectedComponents: string[];
  };
}

export interface QAFlowStats {
  totalExecutions: number;
  successfulExecutions: number;
  failedExecutions: number;
  activeWorkflows: number;
  averageDuration: number;
  successRate: number;
}

// API Response types
export interface ApiResponse<T> {
  data: T;
  status: number;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  cursor?: string;
  next?: string;
  previous?: string;
}

export interface ErrorResponse {
  message: string;
  code: string;
  details?: Record<string, any>;
}
