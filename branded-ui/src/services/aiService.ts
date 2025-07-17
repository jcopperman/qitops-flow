import axios from 'axios';
import { AIProviderConfig } from '../types/settings';
import { settingsService } from './settingsService';

export interface AIAnalysisRequest {
  testResults: {
    totalTests: number;
    passedTests: number;
    failedTests: number;
    status: 'success' | 'failed';
    logs: string;
    artifacts: string[];
  };
  context?: {
    repository?: string;
    branch?: string;
    environment?: string;
    previousFailures?: string[];
    codeChanges?: string[];
  };
}

export interface AIAnalysisResponse {
  rootCause: string;
  suggestedFixes: string[];
  priority: 'High' | 'Medium' | 'Low';
  estimatedFixTime: string;
  confidence: number;
  affectedComponents: string[];
  additionalContext?: {
    relatedIssues?: string[];
    documentationLinks?: string[];
    codeExamples?: string[];
  };
}

export interface AIProvider {
  analyze(request: AIAnalysisRequest): Promise<AIAnalysisResponse>;
  test(): Promise<{ success: boolean; responseTime: number; error?: string }>;
}

// Base class with shared functionality
abstract class BaseAIProvider implements AIProvider {
  constructor(protected config: AIProviderConfig) {}

  abstract analyze(request: AIAnalysisRequest): Promise<AIAnalysisResponse>;
  abstract test(): Promise<{ success: boolean; responseTime: number; error?: string }>;

  protected buildAnalysisPrompt(request: AIAnalysisRequest): string {
    return `
Analyze the following test failure and provide a structured analysis in JSON format:

Test Results:
- Total Tests: ${request.testResults.totalTests}
- Passed: ${request.testResults.passedTests}
- Failed: ${request.testResults.failedTests}
- Status: ${request.testResults.status}

Failure Logs:
${request.testResults.logs}

${request.context ? `
Context:
- Repository: ${request.context.repository || 'N/A'}
- Branch: ${request.context.branch || 'N/A'}
- Environment: ${request.context.environment || 'N/A'}
${request.context.previousFailures ? `- Previous Failures: ${request.context.previousFailures.join(', ')}` : ''}
${request.context.codeChanges ? `- Recent Changes: ${request.context.codeChanges.join(', ')}` : ''}
` : ''}

Please provide your analysis in the following JSON format:
{
  "rootCause": "Brief description of the root cause",
  "suggestedFixes": ["Fix 1", "Fix 2", "Fix 3"],
  "priority": "High|Medium|Low",
  "estimatedFixTime": "Time estimate (e.g., '2-4 hours')",
  "confidence": 0.85,
  "affectedComponents": ["component1", "component2"],
  "additionalContext": {
    "relatedIssues": ["issue1", "issue2"],
    "documentationLinks": ["link1", "link2"],
    "codeExamples": ["example1", "example2"]
  }
}
`;
  }

  protected parseResponse(content: string): AIAnalysisResponse {
    try {
      // Try to extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      // Fallback parsing if JSON is not properly formatted
      return this.fallbackParse(content);
    } catch (error) {
      console.error('Failed to parse AI response:', error);
      return this.fallbackParse(content);
    }
  }

  protected fallbackParse(content: string): AIAnalysisResponse {
    return {
      rootCause: 'Unable to parse detailed analysis',
      suggestedFixes: ['Manual investigation required', 'Check logs for more details'],
      priority: 'Medium',
      estimatedFixTime: 'Unknown',
      confidence: 0.5,
      affectedComponents: ['Unknown'],
      additionalContext: {
        relatedIssues: [],
        documentationLinks: [],
        codeExamples: [],
      },
    };
  }
}

class GroqProvider extends BaseAIProvider {
  async analyze(request: AIAnalysisRequest): Promise<AIAnalysisResponse> {
    const prompt = this.buildAnalysisPrompt(request);
    
    try {
      const response = await axios.post(
        'https://api.groq.com/openai/v1/chat/completions',
        {
          model: this.config.model,
          messages: [
            {
              role: 'system',
              content: 'You are an expert QA engineer and software analyst. Analyze test failures and provide actionable insights in JSON format.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: this.config.maxTokens,
          temperature: this.config.temperature,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: this.config.timeout,
        }
      );

      return this.parseResponse(response.data.choices[0].message.content);
    } catch (error) {
      console.error('Groq analysis failed:', error);
      throw new Error('Failed to analyze with Groq');
    }
  }

  async test(): Promise<{ success: boolean; responseTime: number; error?: string }> {
    const startTime = Date.now();
    
    try {
      const response = await axios.post(
        'https://api.groq.com/openai/v1/chat/completions',
        {
          model: this.config.model,
          messages: [{ role: 'user', content: 'Hello, this is a test message.' }],
          max_tokens: 50,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 10000,
        }
      );

      return {
        success: true,
        responseTime: Date.now() - startTime,
      };
    } catch (error: any) {
      return {
        success: false,
        responseTime: Date.now() - startTime,
        error: error.response?.data?.error?.message || error.message,
      };
    }
  }
}

class OpenAIProvider extends BaseAIProvider {
  async analyze(request: AIAnalysisRequest): Promise<AIAnalysisResponse> {
    const prompt = this.buildAnalysisPrompt(request);
    
    try {
      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: this.config.model,
          messages: [
            {
              role: 'system',
              content: 'You are an expert QA engineer and software analyst. Analyze test failures and provide actionable insights in JSON format.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: this.config.maxTokens,
          temperature: this.config.temperature,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: this.config.timeout,
        }
      );

      return this.parseResponse(response.data.choices[0].message.content);
    } catch (error) {
      console.error('OpenAI analysis failed:', error);
      throw new Error('Failed to analyze with OpenAI');
    }
  }

  async test(): Promise<{ success: boolean; responseTime: number; error?: string }> {
    const startTime = Date.now();
    
    try {
      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: this.config.model,
          messages: [{ role: 'user', content: 'Hello, this is a test message.' }],
          max_tokens: 50,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 10000,
        }
      );

      return {
        success: true,
        responseTime: Date.now() - startTime,
      };
    } catch (error: any) {
      return {
        success: false,
        responseTime: Date.now() - startTime,
        error: error.response?.data?.error?.message || error.message,
      };
    }
  }
}

class AnthropicProvider extends BaseAIProvider {
  async analyze(request: AIAnalysisRequest): Promise<AIAnalysisResponse> {
    const prompt = this.buildAnthropicPrompt(request);
    
    try {
      const response = await axios.post(
        'https://api.anthropic.com/v1/messages',
        {
          model: this.config.model,
          max_tokens: this.config.maxTokens,
          temperature: this.config.temperature,
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ],
        },
        {
          headers: {
            'x-api-key': this.config.apiKey,
            'Content-Type': 'application/json',
            'anthropic-version': '2023-06-01',
          },
          timeout: this.config.timeout,
        }
      );

      return this.parseResponse(response.data.content[0].text);
    } catch (error) {
      console.error('Anthropic analysis failed:', error);
      throw new Error('Failed to analyze with Anthropic');
    }
  }

  async test(): Promise<{ success: boolean; responseTime: number; error?: string }> {
    const startTime = Date.now();
    
    try {
      const response = await axios.post(
        'https://api.anthropic.com/v1/messages',
        {
          model: this.config.model,
          max_tokens: 50,
          messages: [{ role: 'user', content: 'Hello, this is a test message.' }],
        },
        {
          headers: {
            'x-api-key': this.config.apiKey,
            'Content-Type': 'application/json',
            'anthropic-version': '2023-06-01',
          },
          timeout: 10000,
        }
      );

      return {
        success: true,
        responseTime: Date.now() - startTime,
      };
    } catch (error: any) {
      return {
        success: false,
        responseTime: Date.now() - startTime,
        error: error.response?.data?.error?.message || error.message,
      };
    }
  }

  private buildAnthropicPrompt(request: AIAnalysisRequest): string {
    return `Human: You are an expert QA engineer and software analyst. ${this.buildAnalysisPrompt(request)}
