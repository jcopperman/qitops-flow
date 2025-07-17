import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Chip,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  CircularProgress,
  Alert,
  Paper,
  Grid,
} from '@mui/material';
import { ExpandMore, CheckCircle, Error, Schedule, PlayArrow } from '@mui/icons-material';
import { apiService } from '../../services/apiService';
import { QAFlowExecution, StepOutput } from '../../types/api';

interface ExecutionDetailsDialogProps {
  open: boolean;
  onClose: () => void;
  execution: QAFlowExecution | null;
}

const ExecutionDetailsDialog: React.FC<ExecutionDetailsDialogProps> = ({
  open,
  onClose,
  execution,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [logs, setLogs] = useState<string>('');
  const [detailedExecution, setDetailedExecution] = useState<QAFlowExecution | null>(null);

  useEffect(() => {
    if (open && execution) {
      loadExecutionDetails();
    }
  }, [open, execution]);

  const loadExecutionDetails = async () => {
    if (!execution) return;

    try {
      setLoading(true);
      setError('');

      // Load detailed execution data and logs
      const [detailedData, logsData] = await Promise.all([
        apiService.getFlowRun(execution.id),
        apiService.getFlowRunLogs(execution.id).catch(() => 'No logs available')
      ]);

      setDetailedExecution(detailedData as QAFlowExecution);
      setLogs(logsData);
    } catch (err) {
      console.error('Failed to load execution details:', err);
      setError('Failed to load execution details');
      setDetailedExecution(execution);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'succeeded':
      case 'success':
        return <CheckCircle color="success" />;
      case 'failed':
        return <Error color="error" />;
      case 'running':
        return <PlayArrow color="warning" />;
      default:
        return <Schedule color="info" />;
    }
  };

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

  const formatDuration = (startTime: string, endTime?: string) => {
    const start = new Date(startTime).getTime();
    const end = endTime ? new Date(endTime).getTime() : Date.now();
    const duration = end - start;
    
    const seconds = Math.floor(duration / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  };

  if (!execution) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center" gap={2}>
          {getStatusIcon(execution.status)}
          <Box>
            <Typography variant="h6">
              Execution Details
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {execution.workflowName || execution.flowId}
            </Typography>
          </Box>
          <Box ml="auto">
            {getStatusChip(execution.status)}
          </Box>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        {loading ? (
          <Box display="flex" justifyContent="center" py={4}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        ) : (
          <Box>
            {/* Execution Summary */}
            <Paper sx={{ p: 2, mb: 2 }}>
              <Typography variant="h6" gutterBottom>
                Execution Summary
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Execution ID
                  </Typography>
                  <Typography variant="body1" fontFamily="monospace">
                    {execution.id}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Duration
                  </Typography>
                  <Typography variant="body1">
                    {formatDuration(execution.startTime, execution.finishTime)}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Start Time
                  </Typography>
                  <Typography variant="body1">
                    {new Date(execution.startTime).toLocaleString()}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    End Time
                  </Typography>
                  <Typography variant="body1">
                    {execution.finishTime 
                      ? new Date(execution.finishTime).toLocaleString()
                      : 'Still running'
                    }
                  </Typography>
                </Grid>
              </Grid>
            </Paper>

            {/* Test Results */}
            {execution.testResults && (
              <Paper sx={{ p: 2, mb: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Test Results
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6} sm={3}>
                    <Typography variant="body2" color="text.secondary">
                      Total Tests
                    </Typography>
                    <Typography variant="h6">
                      {execution.testResults.totalTests}
                    </Typography>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Typography variant="body2" color="text.secondary">
                      Passed
                    </Typography>
                    <Typography variant="h6" color="success.main">
                      {execution.testResults.passedTests}
                    </Typography>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Typography variant="body2" color="text.secondary">
                      Failed
                    </Typography>
                    <Typography variant="h6" color="error.main">
                      {execution.testResults.failedTests}
                    </Typography>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Typography variant="body2" color="text.secondary">
                      Success Rate
                    </Typography>
                    <Typography variant="h6">
                      {execution.testResults.totalTests > 0 
                        ? Math.round((execution.testResults.passedTests / execution.testResults.totalTests) * 100)
                        : 0
                      }%
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>
            )}

            {/* AI Analysis */}
            {execution.aiAnalysis && (
              <Paper sx={{ p: 2, mb: 2 }}>
                <Typography variant="h6" gutterBottom>
                  AI Analysis
                </Typography>
                <Box mb={2}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Root Cause
                  </Typography>
                  <Typography variant="body1">
                    {execution.aiAnalysis.rootCause}
                  </Typography>
                </Box>
                <Box mb={2}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Suggested Fixes
                  </Typography>
                  {execution.aiAnalysis.suggestedFixes.map((fix, index) => (
                    <Typography key={index} variant="body2" component="li">
                      {fix}
                    </Typography>
                  ))}
                </Box>
                <Box display="flex" gap={1}>
                  <Chip 
                    label={`Priority: ${execution.aiAnalysis.priority}`} 
                    color={execution.aiAnalysis.priority === 'High' ? 'error' : 'default'}
                    size="small"
                  />
                  <Chip 
                    label={`Est. Fix Time: ${execution.aiAnalysis.estimatedFixTime}`} 
                    size="small"
                    variant="outlined"
                  />
                </Box>
              </Paper>
            )}

            {/* Logs */}
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant="h6">Execution Logs</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Paper sx={{ p: 2, backgroundColor: 'grey.100' }}>
                  <Typography 
                    variant="body2" 
                    component="pre" 
                    sx={{ 
                      fontFamily: 'monospace',
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                      maxHeight: 400,
                      overflow: 'auto'
                    }}
                  >
                    {logs || 'No logs available'}
                  </Typography>
                </Paper>
              </AccordionDetails>
            </Accordion>
          </Box>
        )}
      </DialogContent>
      
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
};

export default ExecutionDetailsDialog;
