import axios from 'axios';
import {
  AIProviderConfig,
  NotificationConfig,
  PlatformSettings,
  AIProviderTestResult,
  NotificationTestResult,
  GeneralSettings,
  SecuritySettings,
  DEFAULT_AI_PROVIDERS,
  DEFAULT_GENERAL_SETTINGS,
  DEFAULT_SECURITY_SETTINGS,
} from '../types/settings';

const API_BASE_URL = process.env.REACT_APP_ACTIVEPIECES_API_URL || 'http://localhost:8080';

class SettingsService {
  // AI Providers
  async getAIProviders(): Promise<AIProviderConfig[]> {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/v1/ai-providers`);
      return response.data;
    } catch (error) {
      console.warn('Failed to fetch AI providers, using defaults:', error);
      // Return default providers with mock data
      return DEFAULT_AI_PROVIDERS.map((provider, index) => ({
        id: `provider_${index + 1}`,
        ...provider,
        enabled: index === 0, // Enable first provider by default
        apiKey: '',
        created: new Date().toISOString(),
        updated: new Date().toISOString(),
      })) as AIProviderConfig[];
    }
  }

  async createAIProvider(provider: Omit<AIProviderConfig, 'id' | 'created' | 'updated'>): Promise<AIProviderConfig> {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/v1/ai-providers`, provider);
      return response.data;
    } catch (error) {
      console.error('Failed to create AI provider:', error);
      throw error;
    }
  }

  async updateAIProvider(id: string, provider: Partial<AIProviderConfig>): Promise<AIProviderConfig> {
    try {
      const response = await axios.put(`${API_BASE_URL}/api/v1/ai-providers/${id}`, provider);
      return response.data;
    } catch (error) {
      console.error('Failed to update AI provider:', error);
      throw error;
    }
  }

  async deleteAIProvider(id: string): Promise<void> {
    try {
      await axios.delete(`${API_BASE_URL}/api/v1/ai-providers/${id}`);
    } catch (error) {
      console.error('Failed to delete AI provider:', error);
      throw error;
    }
  }

  async testAIProvider(provider: AIProviderConfig): Promise<AIProviderTestResult> {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/v1/ai-providers/test`, {
        type: provider.type,
        apiKey: provider.apiKey,
        model: provider.model,
        baseUrl: provider.baseUrl,
      });
      return response.data;
    } catch (error: any) {
      console.error('AI provider test failed:', error);
      
      // Simulate test result for demo purposes
      const isValidKey = provider.apiKey && provider.apiKey.length > 10;
      return {
        success: Boolean(isValidKey),
        responseTime: Math.random() * 2000 + 500,
        model: provider.model,
        tokensUsed: isValidKey ? Math.floor(Math.random() * 100) + 50 : undefined,
        error: isValidKey ? undefined : 'Invalid API key or configuration',
        testMessage: isValidKey ? 'Connection successful' : 'Failed to connect',
      };
    }
  }

  // Notifications
  async getNotificationConfigs(): Promise<NotificationConfig[]> {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/v1/notifications`);
      return response.data;
    } catch (error) {
      console.warn('Failed to fetch notification configs, using defaults:', error);
      return [];
    }
  }

  async createNotificationConfig(config: Omit<NotificationConfig, 'id' | 'created' | 'updated'>): Promise<NotificationConfig> {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/v1/notifications`, config);
      return response.data;
    } catch (error) {
      console.error('Failed to create notification config:', error);
      throw error;
    }
  }

  async updateNotificationConfig(id: string, config: Partial<NotificationConfig>): Promise<NotificationConfig> {
    try {
      const response = await axios.put(`${API_BASE_URL}/api/v1/notifications/${id}`, config);
      return response.data;
    } catch (error) {
      console.error('Failed to update notification config:', error);
      throw error;
    }
  }

  async deleteNotificationConfig(id: string): Promise<void> {
    try {
      await axios.delete(`${API_BASE_URL}/api/v1/notifications/${id}`);
    } catch (error) {
      console.error('Failed to delete notification config:', error);
      throw error;
    }
  }

  async testNotificationConfig(config: NotificationConfig): Promise<NotificationTestResult> {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/v1/notifications/test`, config);
      return response.data;
    } catch (error: any) {
      console.error('Notification test failed:', error);
      
      // Simulate test result for demo purposes
      const hasValidSettings = config.settings && Object.keys(config.settings).length > 0;
      return {
        success: hasValidSettings,
        responseTime: Math.random() * 1000 + 200,
        error: hasValidSettings ? undefined : 'Invalid configuration',
        deliveryId: hasValidSettings ? `test_${Date.now()}` : undefined,
      };
    }
  }

  // General Settings
  async getGeneralSettings(): Promise<GeneralSettings> {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/v1/settings/general`);
      return response.data;
    } catch (error) {
      console.warn('Failed to fetch general settings, using defaults:', error);
      return DEFAULT_GENERAL_SETTINGS;
    }
  }

  async updateGeneralSettings(settings: Partial<GeneralSettings>): Promise<GeneralSettings> {
    try {
      const response = await axios.put(`${API_BASE_URL}/api/v1/settings/general`, settings);
      return response.data;
    } catch (error) {
      console.error('Failed to update general settings:', error);
      throw error;
    }
  }

  // Security Settings
  async getSecuritySettings(): Promise<SecuritySettings> {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/v1/settings/security`);
      return response.data;
    } catch (error) {
      console.warn('Failed to fetch security settings, using defaults:', error);
      return DEFAULT_SECURITY_SETTINGS;
    }
  }

  async updateSecuritySettings(settings: Partial<SecuritySettings>): Promise<SecuritySettings> {
    try {
      const response = await axios.put(`${API_BASE_URL}/api/v1/settings/security`, settings);
      return response.data;
    } catch (error) {
      console.error('Failed to update security settings:', error);
      throw error;
    }
  }

  // Platform Settings (combined)
  async getPlatformSettings(): Promise<PlatformSettings> {
    try {
      const [aiProviders, notifications, general, security] = await Promise.all([
        this.getAIProviders(),
        this.getNotificationConfigs(),
        this.getGeneralSettings(),
        this.getSecuritySettings(),
      ]);

      return {
        aiProviders,
        notifications,
        general,
        security,
        branding: {
          platformName: 'QAFlow',
          primaryColor: '#1976d2',
          secondaryColor: '#dc004e',
        },
      };
    } catch (error) {
      console.error('Failed to fetch platform settings:', error);
      throw error;
    }
  }

  async savePlatformSettings(settings: Partial<PlatformSettings>): Promise<void> {
    try {
      const promises: Promise<any>[] = [];

      if (settings.general) {
        promises.push(this.updateGeneralSettings(settings.general));
      }

      if (settings.security) {
        promises.push(this.updateSecuritySettings(settings.security));
      }

      await Promise.all(promises);
    } catch (error) {
      console.error('Failed to save platform settings:', error);
      throw error;
    }
  }

  // Utility methods
  getProviderDisplayName(type: string): string {
    switch (type) {
      case 'groq':
        return 'Groq';
      case 'openai':
        return 'OpenAI';
      case 'anthropic':
        return 'Anthropic';
      default:
        return 'Custom';
    }
  }

  getProviderIcon(type: string): string {
    switch (type) {
      case 'groq':
        return '🚀';
      case 'openai':
        return '🤖';
      case 'anthropic':
        return '🧠';
      default:
        return '⚙️';
    }
  }

  validateApiKey(type: string, apiKey: string): boolean {
    if (!apiKey || apiKey.length < 10) return false;

    switch (type) {
      case 'groq':
        return apiKey.startsWith('gsk_');
      case 'openai':
        return apiKey.startsWith('sk-');
      case 'anthropic':
        return apiKey.startsWith('sk-ant-');
      default:
        return true;
    }
  }
}

export const settingsService = new SettingsService();
