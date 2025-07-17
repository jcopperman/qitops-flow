import axios, { AxiosResponse } from 'axios';
import {
  Flow,
  FlowRun,
  Connection,
  Piece,
  Platform,
  QAFlowExecution,
  QAFlowStats,
  PaginatedResponse
} from '../types/api';

const API_BASE_URL = process.env.REACT_APP_ACTIVEPIECES_API_URL || 'http://localhost:8080';

class ApiService {
  private async handleResponse<T>(response: AxiosResponse<T>): Promise<T> {
    return response.data;
  }

  private async handleError(error: any): Promise<never> {
    console.error('API Error:', error);
    throw error;
  }
  // Flows API
  async getFlows(): Promise<PaginatedResponse<Flow>> {
    try {
      const response = await axios.get<PaginatedResponse<Flow>>(`${API_BASE_URL}/api/v1/flows`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getFlow(flowId: string): Promise<Flow> {
    try {
      const response = await axios.get<Flow>(`${API_BASE_URL}/api/v1/flows/${flowId}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async createFlow(flowData: Partial<Flow>): Promise<Flow> {
    try {
      const response = await axios.post<Flow>(`${API_BASE_URL}/api/v1/flows`, flowData);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateFlow(flowId: string, flowData: Partial<Flow>): Promise<Flow> {
    try {
      const response = await axios.put<Flow>(`${API_BASE_URL}/api/v1/flows/${flowId}`, flowData);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deleteFlow(flowId: string): Promise<void> {
    try {
      await axios.delete(`${API_BASE_URL}/api/v1/flows/${flowId}`);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async publishFlow(flowId: string): Promise<Flow> {
    try {
      const response = await axios.post<Flow>(`${API_BASE_URL}/api/v1/flows/${flowId}/publish`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // Flow Runs/Executions API
  async getFlowRuns(flowId?: string, limit?: number, cursor?: string): Promise<PaginatedResponse<FlowRun>> {
    try {
      const params = new URLSearchParams();
      if (flowId) params.append('flowId', flowId);
      if (limit) params.append('limit', limit.toString());
      if (cursor) params.append('cursor', cursor);

      const url = `${API_BASE_URL}/api/v1/flow-runs${params.toString() ? '?' + params.toString() : ''}`;
      const response = await axios.get<PaginatedResponse<FlowRun>>(url);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getFlowRun(runId: string): Promise<FlowRun> {
    try {
      const response = await axios.get<FlowRun>(`${API_BASE_URL}/api/v1/flow-runs/${runId}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async triggerFlow(flowId: string, payload?: Record<string, any>): Promise<FlowRun> {
    try {
      const response = await axios.post<FlowRun>(`${API_BASE_URL}/api/v1/flows/${flowId}/trigger`, payload);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async stopFlowRun(runId: string): Promise<void> {
    try {
      await axios.post(`${API_BASE_URL}/api/v1/flow-runs/${runId}/stop`);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getFlowRunLogs(runId: string): Promise<string> {
    try {
      const response = await axios.get<string>(`${API_BASE_URL}/api/v1/flow-runs/${runId}/logs`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // Connections API
  async getConnections(): Promise<PaginatedResponse<Connection>> {
    try {
      const response = await axios.get<PaginatedResponse<Connection>>(`${API_BASE_URL}/api/v1/connections`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async createConnection(connectionData: Partial<Connection>): Promise<Connection> {
    try {
      const response = await axios.post<Connection>(`${API_BASE_URL}/api/v1/connections`, connectionData);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateConnection(connectionId: string, connectionData: Partial<Connection>): Promise<Connection> {
    try {
      const response = await axios.put<Connection>(`${API_BASE_URL}/api/v1/connections/${connectionId}`, connectionData);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deleteConnection(connectionId: string): Promise<void> {
    try {
      await axios.delete(`${API_BASE_URL}/api/v1/connections/${connectionId}`);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async testConnection(connectionId: string): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await axios.post<{ success: boolean; message?: string }>(`${API_BASE_URL}/api/v1/connections/${connectionId}/test`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // Pieces API
  async getPieces(): Promise<PaginatedResponse<Piece>> {
    try {
      const response = await axios.get<PaginatedResponse<Piece>>(`${API_BASE_URL}/api/v1/pieces`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getPiece(pieceName: string): Promise<Piece> {
    try {
      const response = await axios.get<Piece>(`${API_BASE_URL}/api/v1/pieces/${pieceName}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // Platform API
  async getPlatformInfo(): Promise<Platform> {
    try {
      const response = await axios.get<Platform>(`${API_BASE_URL}/api/v1/platform`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // QAFlow-specific API methods
  async getQAFlowStats(): Promise<QAFlowStats> {
    try {
      // Get recent flow runs to calculate stats
      const flowRuns = await this.getFlowRuns(undefined, 100);

      const stats: QAFlowStats = {
        totalExecutions: flowRuns.data.length,
        successfulExecutions: flowRuns.data.filter(run => run.status === 'SUCCEEDED').length,
        failedExecutions: flowRuns.data.filter(run => run.status === 'FAILED').length,
        activeWorkflows: 0, // Will be calculated from flows
        averageDuration: 0,
        successRate: 0
      };

      // Calculate success rate
      if (stats.totalExecutions > 0) {
        stats.successRate = (stats.successfulExecutions / stats.totalExecutions) * 100;
      }

      // Calculate average duration
      const completedRuns = flowRuns.data.filter(run => run.finishTime);
      if (completedRuns.length > 0) {
        const totalDuration = completedRuns.reduce((sum, run) => {
          const start = new Date(run.startTime).getTime();
          const end = new Date(run.finishTime!).getTime();
          return sum + (end - start);
        }, 0);
        stats.averageDuration = totalDuration / completedRuns.length / 1000; // Convert to seconds
      }

      // Get active workflows count
      try {
        const flows = await this.getFlows();
        stats.activeWorkflows = flows.data.filter(flow => flow.status === 'ENABLED').length;
      } catch (error) {
        console.warn('Failed to fetch flows for stats:', error);
      }

      return stats;
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getQAFlowExecutions(limit?: number): Promise<QAFlowExecution[]> {
    try {
      const flowRuns = await this.getFlowRuns(undefined, limit);

      // Transform FlowRun to QAFlowExecution with additional QA-specific data
      const qaExecutions: QAFlowExecution[] = flowRuns.data.map(run => {
        const duration = run.finishTime
          ? this.formatDuration(new Date(run.finishTime).getTime() - new Date(run.startTime).getTime())
          : 'Running...';

        return {
          ...run,
          workflowName: run.flowId, // Will be resolved to actual flow name
          trigger: 'webhook', // Default, could be enhanced
          duration,
          testResults: this.extractTestResults(run),
          aiAnalysis: this.extractAIAnalysis(run)
        };
      });

      return qaExecutions;
    } catch (error) {
      return this.handleError(error);
    }
  }

  private formatDuration(milliseconds: number): string {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  }

  private extractTestResults(run: FlowRun): QAFlowExecution['testResults'] | undefined {
    // Extract test results from flow execution output
    if (run.executionOutput?.executionState?.steps?.run_tests?.output) {
      return run.executionOutput.executionState.steps.run_tests.output.testResults;
    }
    return undefined;
  }

  private extractAIAnalysis(run: FlowRun): QAFlowExecution['aiAnalysis'] | undefined {
    // Extract AI analysis from flow execution output
    if (run.executionOutput?.executionState?.steps?.ai_failure_analysis?.output) {
      return run.executionOutput.executionState.steps.ai_failure_analysis.output.analysis;
    }
    return undefined;
  }

  // Webhook management for QA triggers
  async createQAWebhook(flowId: string): Promise<{ webhookUrl: string }> {
    try {
      const response = await axios.post<{ webhookUrl: string }>(`${API_BASE_URL}/api/v1/flows/${flowId}/webhook`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async triggerQAPipeline(payload: {
    repository: string;
    branch: string;
    testCommand?: string;
    environment?: string;
  }): Promise<FlowRun> {
    try {
      // Find the QA pipeline flow (could be enhanced with flow name lookup)
      const flows = await this.getFlows();
      const qaPipelineFlow = flows.data.find(flow =>
        flow.displayName.toLowerCase().includes('qa') ||
        flow.displayName.toLowerCase().includes('pipeline')
      );

      if (!qaPipelineFlow) {
        throw new Error('QA Pipeline flow not found');
      }

      return await this.triggerFlow(qaPipelineFlow.id, payload);
    } catch (error) {
      return this.handleError(error);
    }
  }
}

export const apiService = new ApiService();
