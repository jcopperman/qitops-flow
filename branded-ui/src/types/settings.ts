// Settings and Configuration Types

export interface AIProviderConfig {
  id: string;
  name: string;
  type: 'groq' | 'openai' | 'anthropic' | 'custom';
  enabled: boolean;
  apiKey: string;
  model: string;
  baseUrl?: string;
  maxTokens?: number;
  temperature?: number;
  timeout?: number;
  rateLimitRpm?: number;
  rateLimitTpm?: number;
  created: string;
  updated: string;
}

export interface NotificationConfig {
  id: string;
  type: 'email' | 'slack' | 'teams' | 'webhook';
  name: string;
  enabled: boolean;
  settings: Record<string, any>;
  created: string;
  updated: string;
}

export interface EmailNotificationSettings {
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPassword: string;
  smtpSecure: boolean;
  fromEmail: string;
  fromName: string;
  recipients: string[];
}

export interface SlackNotificationSettings {
  botToken: string;
  defaultChannel: string;
  channels: string[];
  username?: string;
  iconEmoji?: string;
}

export interface TeamsNotificationSettings {
  webhookUrl: string;
  title?: string;
  themeColor?: string;
}

export interface WebhookNotificationSettings {
  url: string;
  method: 'POST' | 'PUT' | 'PATCH';
  headers: Record<string, string>;
  timeout: number;
  retries: number;
}

export interface GeneralSettings {
  testTimeout: number;
  logRetention: number;
  enableMetrics: boolean;
  enableTelemetry: boolean;
  maxConcurrentExecutions: number;
  defaultEnvironment: 'development' | 'staging' | 'production';
  timezone: string;
}

export interface SecuritySettings {
  sessionTimeout: number;
  requireHttps: boolean;
  enableRateLimit: boolean;
  rateLimitWindow: number;
  rateLimitMax: number;
  enableCors: boolean;
  corsOrigins: string[];
  enableApiKeyAuth: boolean;
  apiKeyExpiration: number;
}

export interface PlatformSettings {
  aiProviders: AIProviderConfig[];
  notifications: NotificationConfig[];
  general: GeneralSettings;
  security: SecuritySettings;
  branding: {
    platformName: string;
    logoUrl?: string;
    primaryColor: string;
    secondaryColor: string;
    customCss?: string;
  };
}

export interface AIProviderTestResult {
  success: boolean;
  responseTime: number;
  model: string;
  tokensUsed?: number;
  error?: string;
  testMessage?: string;
}

export interface NotificationTestResult {
  success: boolean;
  responseTime: number;
  error?: string;
  deliveryId?: string;
}

// Default configurations
export const DEFAULT_AI_PROVIDERS: Partial<AIProviderConfig>[] = [
  {
    type: 'groq',
    name: 'Groq',
    model: 'llama3-8b-8192',
    maxTokens: 8192,
    temperature: 0.1,
    timeout: 30000,
    rateLimitRpm: 30,
    rateLimitTpm: 6000,
  },
  {
    type: 'openai',
    name: 'OpenAI',
    model: 'gpt-4',
    maxTokens: 4096,
    temperature: 0.1,
    timeout: 30000,
    rateLimitRpm: 60,
    rateLimitTpm: 10000,
  },
  {
    type: 'anthropic',
    name: 'Anthropic',
    model: 'claude-3-sonnet-20240229',
    maxTokens: 4096,
    temperature: 0.1,
    timeout: 30000,
    rateLimitRpm: 50,
    rateLimitTpm: 8000,
  },
];

export const DEFAULT_GENERAL_SETTINGS: GeneralSettings = {
  testTimeout: 3600,
  logRetention: 30,
  enableMetrics: true,
  enableTelemetry: false,
  maxConcurrentExecutions: 10,
  defaultEnvironment: 'production',
  timezone: 'UTC',
};

export const DEFAULT_SECURITY_SETTINGS: SecuritySettings = {
  sessionTimeout: 60,
  requireHttps: true,
  enableRateLimit: true,
  rateLimitWindow: 15,
  rateLimitMax: 100,
  enableCors: true,
  corsOrigins: ['http://localhost:3000'],
  enableApiKeyAuth: true,
  apiKeyExpiration: 365,
};
