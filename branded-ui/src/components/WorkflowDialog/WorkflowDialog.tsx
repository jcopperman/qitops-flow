import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  Chip,
  Alert,
  CircularProgress,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { apiService } from '../../services/apiService';
import { Flow } from '../../types/api';

interface WorkflowDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (flow: Flow) => void;
  editFlow?: Flow | null;
}

interface WorkflowFormData {
  displayName: string;
  description: string;
  template: string;
  triggerType: 'webhook' | 'schedule';
  scheduleExpression?: string;
}

const validationSchema = yup.object({
  displayName: yup.string().required('Workflow name is required').min(3, 'Name must be at least 3 characters'),
  description: yup.string().max(500, 'Description must be less than 500 characters'),
  template: yup.string().required('Template is required'),
  triggerType: yup.string().oneOf(['webhook', 'schedule']).required('Trigger type is required'),
  scheduleExpression: yup.string().when('triggerType', {
    is: 'schedule',
    then: (schema) => schema.required('Schedule expression is required for scheduled workflows'),
    otherwise: (schema) => schema.notRequired(),
  }),
});

const workflowTemplates = [
  {
    id: 'qa_pipeline',
    name: 'QA Pipeline',
    description: 'Comprehensive QA automation with AI-powered failure analysis',
    category: 'Testing',
  },
  {
    id: 'simple_test',
    name: 'Simple Test Runner',
    description: 'Basic test execution workflow',
    category: 'Testing',
  },
  {
    id: 'security_scan',
    name: 'Security Scan',
    description: 'Security vulnerability scanning workflow',
    category: 'Security',
  },
  {
    id: 'performance_test',
    name: 'Performance Test',
    description: 'Load and performance testing workflow',
    category: 'Performance',
  },
  {
    id: 'custom',
    name: 'Custom Workflow',
    description: 'Start with a blank workflow',
    category: 'Custom',
  },
];

const WorkflowDialog: React.FC<WorkflowDialogProps> = ({
  open,
  onClose,
  onSuccess,
  editFlow,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<WorkflowFormData>({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      displayName: editFlow?.displayName || '',
      description: editFlow?.description || '',
      template: 'qa_pipeline',
      triggerType: 'webhook',
      scheduleExpression: '',
    },
  });

  const triggerType = watch('triggerType');

  const handleClose = () => {
    reset();
    setError('');
    onClose();
  };

  const onSubmit = async (data: WorkflowFormData) => {
    try {
      setLoading(true);
      setError('');

      // Create the flow structure based on the template
      const flowData = await createFlowFromTemplate(data);

      let result: Flow;
      if (editFlow) {
        result = await apiService.updateFlow(editFlow.id, flowData);
      } else {
        result = await apiService.createFlow(flowData);
      }

      onSuccess(result);
      handleClose();
    } catch (err: any) {
      console.error('Failed to save workflow:', err);
      setError(err.response?.data?.message || 'Failed to save workflow');
    } finally {
      setLoading(false);
    }
  };

  const createFlowFromTemplate = async (data: WorkflowFormData): Promise<Partial<Flow>> => {
    const baseFlow: Partial<Flow> = {
      displayName: data.displayName,
      description: data.description,
      status: 'ENABLED',
    };

    // For now, we'll create a simple structure
    // In a real implementation, you'd load the actual template JSON
    const flowVersion = {
      id: 'v1',
      displayName: data.displayName,
      trigger: {
        name: 'trigger',
        displayName: 'Trigger',
        type: data.triggerType === 'webhook' ? 'WEBHOOK' : 'SCHEDULE',
        settings: data.triggerType === 'schedule'
          ? { cronExpression: data.scheduleExpression }
          : {},
        nextAction: 'first_step',
      },
      actions: {
        first_step: {
          name: 'first_step',
          displayName: 'First Step',
          type: 'CODE',
          settings: {
            sourceCode: {
              code: `// ${data.template} workflow\nexport const code = async (inputs) => {\n  console.log('Workflow started:', inputs);\n  return { success: true, message: 'Workflow completed' };\n};`,
            },
            input: {},
          },
        },
      },
      created: new Date().toISOString(),
      updated: new Date().toISOString(),
    };

    return {
      ...baseFlow,
      version: flowVersion,
    };
  };

  const getTemplatesByCategory = () => {
    const categories = Array.from(new Set(workflowTemplates.map(t => t.category)));
    return categories.map(category => ({
      category,
      templates: workflowTemplates.filter(t => t.category === category),
    }));
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {editFlow ? 'Edit Workflow' : 'Create New Workflow'}
      </DialogTitle>
      <DialogContent>
        <Box component="form" sx={{ mt: 2 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Controller
            name="displayName"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Workflow Name"
                fullWidth
                margin="normal"
                error={!!errors.displayName}
                helperText={errors.displayName?.message}
              />
            )}
          />

          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Description"
                fullWidth
                multiline
                rows={3}
                margin="normal"
                error={!!errors.description}
                helperText={errors.description?.message}
              />
            )}
          />

          {!editFlow && (
            <>
              <Typography variant="h6" sx={{ mt: 3, mb: 2 }}>
                Choose Template
              </Typography>
              <Controller
                name="template"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Template</InputLabel>
                    <Select {...field} label="Template">
                      {getTemplatesByCategory().map(({ category, templates }) => [
                        <MenuItem key={category} disabled>
                          <Typography variant="subtitle2" color="primary">
                            {category}
                          </Typography>
                        </MenuItem>,
                        ...templates.map(template => (
                          <MenuItem key={template.id} value={template.id}>
                            <Box>
                              <Typography variant="body1">{template.name}</Typography>
                              <Typography variant="caption" color="text.secondary">
                                {template.description}
                              </Typography>
                            </Box>
                          </MenuItem>
                        )),
                      ])}
                    </Select>
                  </FormControl>
                )}
              />
            </>
          )}

          <Typography variant="h6" sx={{ mt: 3, mb: 2 }}>
            Trigger Configuration
          </Typography>

          <Controller
            name="triggerType"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth margin="normal">
                <InputLabel>Trigger Type</InputLabel>
                <Select {...field} label="Trigger Type">
                  <MenuItem value="webhook">
                    <Box>
                      <Typography variant="body1">Webhook</Typography>
                      <Typography variant="caption" color="text.secondary">
                        Triggered by HTTP requests
                      </Typography>
                    </Box>
                  </MenuItem>
                  <MenuItem value="schedule">
                    <Box>
                      <Typography variant="body1">Schedule</Typography>
                      <Typography variant="caption" color="text.secondary">
                        Triggered on a schedule
                      </Typography>
                    </Box>
                  </MenuItem>
                </Select>
              </FormControl>
            )}
          />

          {triggerType === 'schedule' && (
            <Controller
              name="scheduleExpression"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Cron Expression"
                  fullWidth
                  margin="normal"
                  placeholder="0 0 * * *"
                  error={!!errors.scheduleExpression}
                  helperText={errors.scheduleExpression?.message || 'Example: 0 0 * * * (daily at midnight)'}
                />
              )}
            />
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit(onSubmit as any)}
          variant="contained"
          disabled={loading}
          startIcon={loading ? <CircularProgress size={20} /> : null}
        >
          {editFlow ? 'Update' : 'Create'} Workflow
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default WorkflowDialog;
