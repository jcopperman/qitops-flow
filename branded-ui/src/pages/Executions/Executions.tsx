import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Tooltip,
  CircularProgress,
  Alert,
  Button,
} from '@mui/material';
import { Visibility, Refresh, Stop } from '@mui/icons-material';
import { apiService } from '../../services/apiService';
import { QAFlowExecution } from '../../types/api';
import ExecutionDetailsDialog from '../../components/ExecutionDetailsDialog';

const Executions: React.FC = () => {
  const [executions, setExecutions] = useState<QAFlowExecution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [selectedExecution, setSelectedExecution] = useState<QAFlowExecution | null>(null);

  useEffect(() => {
    loadExecutions();
  }, []);

  const loadExecutions = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await apiService.getQAFlowExecutions(50); // Get last 50 executions
      setExecutions(data);
    } catch (err) {
      console.error('Failed to load executions:', err);
      setError('Failed to load executions. Using mock data.');
      // Fallback to mock data
      setExecutions(mockExecutions);
    } finally {
      setLoading(false);
    }
  };

  const handleStopExecution = async (executionId: string) => {
    try {
      await apiService.stopFlowRun(executionId);
      // Refresh executions after stopping
      await loadExecutions();
    } catch (err) {
      console.error('Failed to stop execution:', err);
      setError('Failed to stop execution');
    }
  };

  const handleViewDetails = (execution: QAFlowExecution) => {
    setSelectedExecution(execution);
    setDetailsDialogOpen(true);
  };

  // Mock data - fallback when API is not available
  const mockExecutions: QAFlowExecution[] = [
    {
      id: 'exec_001',
      flowId: 'flow_001',
      flowVersionId: 'v1',
      projectId: 'proj_001',
      status: 'SUCCEEDED',
      startTime: '2024-01-15T14:30:00Z',
      finishTime: '2024-01-15T14:32:34Z',
      environment: 'PRODUCTION',
      workflowName: 'PR Quality Check',
      duration: '2m 34s',
      trigger: 'webhook',
      testResults: {
        totalTests: 45,
        passedTests: 45,
        failedTests: 0,
        status: 'success',
        logs: 'All tests passed',
        artifacts: []
      }
    },
    {
      id: 'exec_002',
      flowId: 'flow_002',
      flowVersionId: 'v1',
      projectId: 'proj_001',
      status: 'FAILED',
      startTime: '2024-01-15T02:00:00Z',
      finishTime: '2024-01-15T02:15:22Z',
      environment: 'PRODUCTION',
      workflowName: 'Nightly Test Suite',
      duration: '15m 22s',
      trigger: 'schedule',
      testResults: {
        totalTests: 120,
        passedTests: 95,
        failedTests: 25,
        status: 'failed',
        logs: 'Multiple test failures detected',
        artifacts: []
      }
    },
    {
      id: 'exec_003',
      flowId: 'flow_003',
      flowVersionId: 'v1',
      projectId: 'proj_001',
      status: 'RUNNING',
      startTime: '2024-01-14T15:20:00Z',
      environment: 'PRODUCTION',
      workflowName: 'Security Scan',
      duration: '3m 12s',
      trigger: 'webhook'
    }
  ];

  const getStatusChip = (status: string) => {
    const normalizedStatus = status.toLowerCase();
    switch (normalizedStatus) {
      case 'success':
      case 'succeeded':
        return <Chip label="Success" color="success" size="small" />;
      case 'failed':
        return <Chip label="Failed" color="error" size="small" />;
      case 'running':
        return <Chip label="Running" color="warning" size="small" />;
      case 'paused':
        return <Chip label="Paused" color="info" size="small" />;
      case 'stopped':
        return <Chip label="Stopped" color="default" size="small" />;
      default:
        return <Chip label="Unknown" color="default" size="small" />;
    }
  };

  const getTriggerChip = (trigger?: string) => {
    if (!trigger) return <Chip label="Unknown" color="default" size="small" variant="outlined" />;
    const color = trigger === 'webhook' ? 'primary' : trigger === 'schedule' ? 'secondary' : 'default';
    return <Chip label={trigger} color={color} size="small" variant="outlined" />;
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            Executions
          </Typography>
          <Typography variant="body1" color="text.secondary">
            View and monitor workflow execution history
          </Typography>
        </Box>
        <Tooltip title="Refresh executions">
          <IconButton onClick={loadExecutions} disabled={loading}>
            <Refresh />
          </IconButton>
        </Tooltip>
      </Box>

      {error && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Execution ID</TableCell>
                <TableCell>Workflow</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Trigger</TableCell>
                <TableCell>Start Time</TableCell>
                <TableCell>Duration</TableCell>
                <TableCell>Test Results</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {executions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    <Typography variant="body2" color="text.secondary" py={4}>
                      No executions found
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                executions.map((execution) => (
                  <TableRow key={execution.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontFamily="monospace">
                        {execution.id}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {execution.workflowName || execution.flowId}
                      </Typography>
                    </TableCell>
                    <TableCell>{getStatusChip(execution.status)}</TableCell>
                    <TableCell>{getTriggerChip(execution.trigger)}</TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {formatTimestamp(execution.startTime)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontFamily="monospace">
                        {execution.duration || 'N/A'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {execution.testResults ? (
                        <Typography variant="body2" color="text.secondary">
                          {execution.testResults.passedTests}/{execution.testResults.totalTests}
                        </Typography>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          N/A
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Box display="flex" gap={1}>
                        <Tooltip title="View execution details">
                          <IconButton
                            size="small"
                            onClick={() => handleViewDetails(execution)}
                          >
                            <Visibility />
                          </IconButton>
                        </Tooltip>
                        {execution.status === 'RUNNING' && (
                          <Tooltip title="Stop execution">
                            <IconButton
                              size="small"
                              onClick={() => handleStopExecution(execution.id)}
                              color="error"
                            >
                              <Stop />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Execution Details Dialog */}
      <ExecutionDetailsDialog
        open={detailsDialogOpen}
        onClose={() => setDetailsDialogOpen(false)}
        execution={selectedExecution}
      />
    </Box>
  );
};

export default Executions;
