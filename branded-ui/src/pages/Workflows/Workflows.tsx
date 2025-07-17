import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Grid,
  Chip,
  CircularProgress,
  Alert,
  IconButton,
  Menu,
  MenuItem,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
} from '@mui/material';
import {
  Add,
  PlayArrow,
  Pause,
  Edit,
  MoreVert,
  Delete,
  Visibility,
  FileCopy,
  Publish,
  Stop
} from '@mui/icons-material';
import { apiService } from '../../services/apiService';
import { Flow } from '../../types/api';
import WorkflowDialog from '../../components/WorkflowDialog';
import toast from 'react-hot-toast';

const Workflows: React.FC = () => {
  const [flows, setFlows] = useState<Flow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [workflowDialogOpen, setWorkflowDialogOpen] = useState(false);
  const [editingFlow, setEditingFlow] = useState<Flow | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [flowToDelete, setFlowToDelete] = useState<Flow | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedFlow, setSelectedFlow] = useState<Flow | null>(null);

  useEffect(() => {
    loadFlows();
  }, []);

  const loadFlows = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await apiService.getFlows();
      setFlows(response.data || []);
    } catch (err) {
      console.error('Failed to load flows:', err);
      setError('Failed to load flows. Using mock data.');
      // Fallback to mock data
      setFlows(mockFlows);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFlow = () => {
    setEditingFlow(null);
    setWorkflowDialogOpen(true);
  };

  const handleEditFlow = (flow: Flow) => {
    setEditingFlow(flow);
    setWorkflowDialogOpen(true);
    handleMenuClose();
  };

  const handleDeleteFlow = (flow: Flow) => {
    setFlowToDelete(flow);
    setDeleteDialogOpen(true);
    handleMenuClose();
  };

  const confirmDeleteFlow = async () => {
    if (!flowToDelete) return;

    try {
      await apiService.deleteFlow(flowToDelete.id);
      toast.success('Workflow deleted successfully');
      await loadFlows();
    } catch (err) {
      console.error('Failed to delete flow:', err);
      toast.error('Failed to delete workflow');
    } finally {
      setDeleteDialogOpen(false);
      setFlowToDelete(null);
    }
  };

  const handleToggleFlow = async (flow: Flow) => {
    try {
      const newStatus = flow.status === 'ENABLED' ? 'DISABLED' : 'ENABLED';
      await apiService.updateFlow(flow.id, { status: newStatus });
      toast.success(`Workflow ${newStatus.toLowerCase()} successfully`);
      await loadFlows();
    } catch (err) {
      console.error('Failed to toggle flow:', err);
      toast.error('Failed to update workflow status');
    }
    handleMenuClose();
  };

  const handlePublishFlow = async (flow: Flow) => {
    try {
      await apiService.publishFlow(flow.id);
      toast.success('Workflow published successfully');
      await loadFlows();
    } catch (err) {
      console.error('Failed to publish flow:', err);
      toast.error('Failed to publish workflow');
    }
    handleMenuClose();
  };

  const handleTriggerFlow = async (flow: Flow) => {
    try {
      await apiService.triggerFlow(flow.id, {
        repository: 'test/repo',
        branch: 'main',
        testCommand: 'npm test',
        environment: 'testing'
      });
      toast.success('Workflow triggered successfully');
    } catch (err) {
      console.error('Failed to trigger flow:', err);
      toast.error('Failed to trigger workflow');
    }
    handleMenuClose();
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, flow: Flow) => {
    setMenuAnchor(event.currentTarget);
    setSelectedFlow(flow);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
    setSelectedFlow(null);
  };

  const handleWorkflowSuccess = (flow: Flow) => {
    toast.success(`Workflow ${editingFlow ? 'updated' : 'created'} successfully`);
    loadFlows();
  };

  // Mock data - fallback when API is not available
  const mockFlows: Flow[] = [
    {
      id: 'flow_001',
      displayName: 'PR Quality Check',
      description: 'Automated quality checks for pull requests',
      status: 'ENABLED',
      created: '2024-01-15T14:30:00Z',
      updated: '2024-01-15T14:30:00Z',
      projectId: 'proj_001',
      version: {
        id: 'v1',
        displayName: 'PR Quality Check',
        trigger: {
          name: 'webhook_trigger',
          displayName: 'Webhook Trigger',
          type: 'WEBHOOK',
          settings: {}
        },
        actions: {},
        created: '2024-01-15T14:30:00Z',
        updated: '2024-01-15T14:30:00Z'
      }
    },
    {
      id: 'flow_002',
      displayName: 'Nightly Test Suite',
      description: 'Comprehensive test suite running every night',
      status: 'ENABLED',
      created: '2024-01-15T02:00:00Z',
      updated: '2024-01-15T02:00:00Z',
      projectId: 'proj_001',
      version: {
        id: 'v1',
        displayName: 'Nightly Test Suite',
        trigger: {
          name: 'schedule_trigger',
          displayName: 'Schedule Trigger',
          type: 'SCHEDULE',
          settings: { cronExpression: '0 0 * * *' }
        },
        actions: {},
        created: '2024-01-15T02:00:00Z',
        updated: '2024-01-15T02:00:00Z'
      }
    },
    {
      id: 'flow_003',
      displayName: 'Security Scan',
      description: 'Security vulnerability scanning workflow',
      status: 'DISABLED',
      created: '2024-01-14T15:20:00Z',
      updated: '2024-01-14T15:20:00Z',
      projectId: 'proj_001',
      version: {
        id: 'v1',
        displayName: 'Security Scan',
        trigger: {
          name: 'webhook_trigger',
          displayName: 'Webhook Trigger',
          type: 'WEBHOOK',
          settings: {}
        },
        actions: {},
        created: '2024-01-14T15:20:00Z',
        updated: '2024-01-14T15:20:00Z'
      }
    }
  ];

  const getStatusChip = (status: string) => {
    return status === 'ENABLED' ? (
      <Chip label="Enabled" color="success" size="small" />
    ) : (
      <Chip label="Disabled" color="default" size="small" />
    );
  };

  const getTriggerType = (flow: Flow) => {
    const triggerType = flow.version?.trigger?.type || 'UNKNOWN';
    switch (triggerType) {
      case 'WEBHOOK':
        return 'Webhook';
      case 'SCHEDULE':
        return 'Schedule';
      case 'PIECE_TRIGGER':
        return 'Event';
      default:
        return 'Unknown';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            Workflows
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your QA automation workflows
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleCreateFlow}
        >
          Create Workflow
        </Button>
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
        <Grid container spacing={3}>
          {flows.length === 0 ? (
            <Grid item xs={12}>
              <Box textAlign="center" py={8}>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No workflows found
                </Typography>
                <Typography variant="body2" color="text.secondary" paragraph>
                  Create your first workflow to get started with QA automation
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={handleCreateFlow}
                >
                  Create Your First Workflow
                </Button>
              </Box>
            </Grid>
          ) : (
            flows.map((flow) => (
              <Grid item xs={12} md={6} lg={4} key={flow.id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Typography variant="h6" component="h2" sx={{ flexGrow: 1, mr: 1 }}>
                        {flow.displayName}
                      </Typography>
                      <Box display="flex" alignItems="center" gap={1}>
                        {getStatusChip(flow.status)}
                        <IconButton
                          size="small"
                          onClick={(e) => handleMenuOpen(e, flow)}
                        >
                          <MoreVert />
                        </IconButton>
                      </Box>
                    </Box>

                    <Typography variant="body2" color="text.secondary" paragraph>
                      {flow.description || 'QA automation workflow'}
                    </Typography>

                    <Box mb={2}>
                      <Chip
                        label={getTriggerType(flow)}
                        size="small"
                        variant="outlined"
                        sx={{ mb: 1 }}
                      />
                      <Typography variant="body2" color="text.secondary">
                        Created: {formatDate(flow.created)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Updated: {formatDate(flow.updated)}
                      </Typography>
                    </Box>

                    <Box display="flex" gap={1} mt="auto">
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<PlayArrow />}
                        onClick={() => handleTriggerFlow(flow)}
                        disabled={flow.status === 'DISABLED'}
                      >
                        Run
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<Edit />}
                        onClick={() => handleEditFlow(flow)}
                      >
                        Edit
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))
          )}
        </Grid>
      )}

      {/* Context Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => selectedFlow && handleEditFlow(selectedFlow)}>
          <Edit sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <MenuItem onClick={() => selectedFlow && handleToggleFlow(selectedFlow)}>
          {selectedFlow?.status === 'ENABLED' ? <Pause sx={{ mr: 1 }} /> : <PlayArrow sx={{ mr: 1 }} />}
          {selectedFlow?.status === 'ENABLED' ? 'Disable' : 'Enable'}
        </MenuItem>
        <MenuItem onClick={() => selectedFlow && handlePublishFlow(selectedFlow)}>
          <Publish sx={{ mr: 1 }} />
          Publish
        </MenuItem>
        <MenuItem onClick={() => selectedFlow && handleTriggerFlow(selectedFlow)}>
          <PlayArrow sx={{ mr: 1 }} />
          Trigger Now
        </MenuItem>
        <MenuItem onClick={() => selectedFlow && handleDeleteFlow(selectedFlow)} sx={{ color: 'error.main' }}>
          <Delete sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>

      {/* Workflow Creation/Edit Dialog */}
      <WorkflowDialog
        open={workflowDialogOpen}
        onClose={() => setWorkflowDialogOpen(false)}
        onSuccess={handleWorkflowSuccess}
        editFlow={editingFlow}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Delete Workflow</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete the workflow "{flowToDelete?.displayName}"?
            This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={confirmDeleteFlow} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Workflows;
