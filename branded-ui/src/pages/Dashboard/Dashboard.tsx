import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Paper,
  Chip,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  TrendingUp,
  CheckCircle,
  Error,
  PlayArrow,
  Speed,
  Timeline,
} from '@mui/icons-material';
import { apiService } from '../../services/apiService';
import { QAFlowStats, QAFlowExecution } from '../../types/api';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<QAFlowStats>({
    totalExecutions: 0,
    successfulExecutions: 0,
    failedExecutions: 0,
    activeWorkflows: 0,
    averageDuration: 0,
    successRate: 0,
  });
  const [recentExecutions, setRecentExecutions] = useState<QAFlowExecution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      // Load stats and recent executions in parallel
      const [statsData, executionsData] = await Promise.all([
        apiService.getQAFlowStats(),
        apiService.getQAFlowExecutions(5) // Get last 5 executions
      ]);

      setStats(statsData);
      setRecentExecutions(executionsData);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      setError('Failed to load dashboard data. Using fallback data.');

      // Fallback to mock data
      setStats({
        totalExecutions: 156,
        successfulExecutions: 142,
        failedExecutions: 14,
        activeWorkflows: 8,
        averageDuration: 180,
        successRate: 91.0,
      });

      setRecentExecutions([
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
          testResults: {
            totalTests: 120,
            passedTests: 95,
            failedTests: 25,
            status: 'failed',
            logs: 'Multiple test failures detected',
            artifacts: []
          }
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon, color }: any) => (
    <Card>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography color="textSecondary" gutterBottom variant="body2">
              {title}
            </Typography>
            <Typography variant="h4" component="h2">
              {value}
            </Typography>
          </Box>
          <Box sx={{ color: color }}>
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  const getStatusChip = (status: string) => {
    // Handle both old format (success/failed) and new format (SUCCEEDED/FAILED)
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

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Dashboard
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Overview of your QA automation platform
      </Typography>

      {error && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Executions"
            value={stats.totalExecutions}
            icon={<TrendingUp fontSize="large" />}
            color="primary.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Successful"
            value={stats.successfulExecutions}
            icon={<CheckCircle fontSize="large" />}
            color="success.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Failed"
            value={stats.failedExecutions}
            icon={<Error fontSize="large" />}
            color="error.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Workflows"
            value={stats.activeWorkflows}
            icon={<PlayArrow fontSize="large" />}
            color="info.main"
          />
        </Grid>
      </Grid>

      {/* Additional Stats Row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={6}>
          <StatCard
            title="Success Rate"
            value={`${stats.successRate.toFixed(1)}%`}
            icon={<Timeline fontSize="large" />}
            color="success.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={6}>
          <StatCard
            title="Avg Duration"
            value={`${Math.round(stats.averageDuration)}s`}
            icon={<Speed fontSize="large" />}
            color="info.main"
          />
        </Grid>
      </Grid>

      {/* Recent Executions */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" component="h2" gutterBottom>
          Recent Executions
        </Typography>
        <Box>
          {recentExecutions.length === 0 ? (
            <Typography variant="body2" color="text.secondary" textAlign="center" py={4}>
              No recent executions found
            </Typography>
          ) : (
            recentExecutions.map((execution) => (
              <Box
                key={execution.id}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  py: 2,
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                  '&:last-child': {
                    borderBottom: 'none',
                  },
                }}
              >
                <Box>
                  <Typography variant="subtitle1" component="div">
                    {execution.workflowName || execution.flowId}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {formatTimestamp(execution.startTime)}
                  </Typography>
                  {execution.testResults && (
                    <Typography variant="caption" color="text.secondary">
                      Tests: {execution.testResults.passedTests}/{execution.testResults.totalTests} passed
                    </Typography>
                  )}
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    {execution.duration || 'N/A'}
                  </Typography>
                  {getStatusChip(execution.status)}
                </Box>
              </Box>
            ))
          )}
        </Box>
      </Paper>
    </Box>
  );
};

export default Dashboard;
