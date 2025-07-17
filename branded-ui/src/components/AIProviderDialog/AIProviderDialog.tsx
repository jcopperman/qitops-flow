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
  Switch,
  FormControlLabel,
  Alert,
  CircularProgress,
  IconButton,
  InputAdornment,
  Slider,
  Grid,
} from '@mui/material';
import { Visibility, VisibilityOff, Science } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { settingsService } from '../../services/settingsService';
import { AIProviderConfig, DEFAULT_AI_PROVIDERS } from '../../types/settings';

interface AIProviderDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (provider: AIProviderConfig) => void;
  editProvider?: AIProviderConfig | null;
}

interface AIProviderFormData {
  name: string;
  type: 'groq' | 'openai' | 'anthropic' | 'custom';
  apiKey: string;
  model: string;
  baseUrl?: string;
  maxTokens: number;
  temperature: number;
  timeout: number;
  enabled: boolean;
}

const validationSchema = yup.object({
  name: yup.string().required('Provider name is required').min(2, 'Name must be at least 2 characters'),
  type: yup.string().oneOf(['groq', 'openai', 'anthropic', 'custom']).required('Provider type is required'),
  apiKey: yup.string().required('API key is required').min(10, 'API key must be at least 10 characters'),
  model: yup.string().required('Model is required'),
  baseUrl: yup.string().url('Must be a valid URL').when('type', {
    is: 'custom',
    then: (schema) => schema.required('Base URL is required for custom providers'),
    otherwise: (schema) => schema.notRequired(),
  }),
  maxTokens: yup.number().min(1, 'Must be at least 1').max(100000, 'Must be less than 100,000').required(),
  temperature: yup.number().min(0, 'Must be at least 0').max(2, 'Must be at most 2').required(),
  timeout: yup.number().min(1000, 'Must be at least 1000ms').max(300000, 'Must be less than 300,000ms').required(),
  enabled: yup.boolean(),
});

const modelOptions = {
  groq: [
    'llama3-8b-8192',
    'llama3-70b-8192',
    'mixtral-8x7b-32768',
    'gemma-7b-it',
  ],
  openai: [
    'gpt-4',
    'gpt-4-turbo',
    'gpt-3.5-turbo',
    'gpt-3.5-turbo-16k',
  ],
  anthropic: [
    'claude-3-opus-20240229',
    'claude-3-sonnet-20240229',
    'claude-3-haiku-20240307',
    'claude-2.1',
  ],
  custom: [],
};

const AIProviderDialog: React.FC<AIProviderDialogProps> = ({
  open,
  onClose,
  onSuccess,
  editProvider,
}) => {
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);

  const defaultValues = editProvider ? {
    name: editProvider.name,
    type: editProvider.type,
    apiKey: editProvider.apiKey,
    model: editProvider.model,
    baseUrl: editProvider.baseUrl || '',
    maxTokens: editProvider.maxTokens || 4096,
    temperature: editProvider.temperature || 0.1,
    timeout: editProvider.timeout || 30000,
    enabled: editProvider.enabled,
  } : {
    name: '',
    type: 'groq' as const,
    apiKey: '',
    model: 'llama3-8b-8192',
    baseUrl: '',
    maxTokens: 4096,
    temperature: 0.1,
    timeout: 30000,
    enabled: true,
  };

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AIProviderFormData>({
    resolver: yupResolver(validationSchema),
    defaultValues,
  });

  const watchedType = watch('type');
  const watchedApiKey = watch('apiKey');
  const watchedModel = watch('model');

  const handleClose = () => {
    reset();
    setError('');
    setTestResult(null);
    onClose();
  };

  const handleTypeChange = (type: string) => {
    const defaultProvider = DEFAULT_AI_PROVIDERS.find(p => p.type === type);
    if (defaultProvider) {
      setValue('model', defaultProvider.model || '');
      setValue('maxTokens', defaultProvider.maxTokens || 4096);
      setValue('temperature', defaultProvider.temperature || 0.1);
      setValue('timeout', defaultProvider.timeout || 30000);
    }
  };

  const handleTestConnection = async () => {
    const formData = watch();
    
    try {
      setTesting(true);
      setTestResult(null);
      
      const testProvider: AIProviderConfig = {
        id: 'test',
        name: formData.name,
        type: formData.type,
        apiKey: formData.apiKey,
        model: formData.model,
        baseUrl: formData.baseUrl,
        maxTokens: formData.maxTokens,
        temperature: formData.temperature,
        timeout: formData.timeout,
        enabled: formData.enabled,
        created: new Date().toISOString(),
        updated: new Date().toISOString(),
      };

      const result = await settingsService.testAIProvider(testProvider);
      setTestResult(result);
    } catch (err) {
      console.error('Test failed:', err);
      setTestResult({ success: false, error: 'Test failed', responseTime: 0 });
    } finally {
      setTesting(false);
    }
  };

  const onSubmit = async (data: AIProviderFormData) => {
    try {
      setLoading(true);
      setError('');

      const providerData = {
        name: data.name,
        type: data.type,
        apiKey: data.apiKey,
        model: data.model,
        baseUrl: data.baseUrl,
        maxTokens: data.maxTokens,
        temperature: data.temperature,
        timeout: data.timeout,
        enabled: data.enabled,
      };

      let result: AIProviderConfig;
      if (editProvider) {
        result = await settingsService.updateAIProvider(editProvider.id, providerData);
      } else {
        result = await settingsService.createAIProvider(providerData);
      }

      onSuccess(result);
      handleClose();
    } catch (err: any) {
      console.error('Failed to save provider:', err);
      setError(err.response?.data?.message || 'Failed to save AI provider');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {editProvider ? 'Edit AI Provider' : 'Add AI Provider'}
      </DialogTitle>
      <DialogContent>
        <Box component="form" sx={{ mt: 2 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {testResult && (
            <Alert 
              severity={testResult.success ? 'success' : 'error'} 
              sx={{ mb: 2 }}
            >
              {testResult.success 
                ? `Connection successful! Response time: ${testResult.responseTime}ms`
                : `Connection failed: ${testResult.error}`
              }
            </Alert>
          )}

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Provider Name"
                    fullWidth
                    margin="normal"
                    error={!!errors.name}
                    helperText={errors.name?.message}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Provider Type</InputLabel>
                    <Select 
                      {...field} 
                      label="Provider Type"
                      onChange={(e) => {
                        field.onChange(e);
                        handleTypeChange(e.target.value);
                      }}
                    >
                      <MenuItem value="groq">🚀 Groq</MenuItem>
                      <MenuItem value="openai">🤖 OpenAI</MenuItem>
                      <MenuItem value="anthropic">🧠 Anthropic</MenuItem>
                      <MenuItem value="custom">⚙️ Custom</MenuItem>
                    </Select>
                  </FormControl>
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Controller
                name="apiKey"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="API Key"
                    fullWidth
                    margin="normal"
                    type={showApiKey ? 'text' : 'password'}
                    error={!!errors.apiKey}
                    helperText={errors.apiKey?.message || `Format: ${settingsService.validateApiKey(watchedType, watchedApiKey) ? '✓ Valid' : '✗ Invalid format'}`}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowApiKey(!showApiKey)}
                            edge="end"
                          >
                            {showApiKey ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="model"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Model</InputLabel>
                    <Select {...field} label="Model">
                      {modelOptions[watchedType].map((model) => (
                        <MenuItem key={model} value={model}>
                          {model}
                        </MenuItem>
                      ))}
                      {watchedType === 'custom' && (
                        <MenuItem value={watchedModel}>
                          <TextField
                            placeholder="Enter custom model name"
                            value={watchedModel}
                            onChange={(e) => setValue('model', e.target.value)}
                            size="small"
                            fullWidth
                          />
                        </MenuItem>
                      )}
                    </Select>
                  </FormControl>
                )}
              />
            </Grid>

            {watchedType === 'custom' && (
              <Grid item xs={12} sm={6}>
                <Controller
                  name="baseUrl"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Base URL"
                      fullWidth
                      margin="normal"
                      placeholder="https://api.example.com/v1"
                      error={!!errors.baseUrl}
                      helperText={errors.baseUrl?.message}
                    />
                  )}
                />
              </Grid>
            )}
          </Grid>

          <Box mt={3}>
            <Typography variant="h6" gutterBottom>
              Advanced Settings
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}>
                <Controller
                  name="maxTokens"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Max Tokens"
                      type="number"
                      fullWidth
                      margin="normal"
                      error={!!errors.maxTokens}
                      helperText={errors.maxTokens?.message}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <Box mt={2}>
                  <Typography gutterBottom>Temperature: {watch('temperature')}</Typography>
                  <Controller
                    name="temperature"
                    control={control}
                    render={({ field }) => (
                      <Slider
                        {...field}
                        min={0}
                        max={2}
                        step={0.1}
                        marks={[
                          { value: 0, label: '0' },
                          { value: 1, label: '1' },
                          { value: 2, label: '2' },
                        ]}
                        valueLabelDisplay="auto"
                      />
                    )}
                  />
                </Box>
              </Grid>

              <Grid item xs={12} sm={4}>
                <Controller
                  name="timeout"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Timeout (ms)"
                      type="number"
                      fullWidth
                      margin="normal"
                      error={!!errors.timeout}
                      helperText={errors.timeout?.message}
                    />
                  )}
                />
              </Grid>
            </Grid>

            <Controller
              name="enabled"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Switch {...field} checked={field.value} />}
                  label="Enable this provider"
                  sx={{ mt: 2 }}
                />
              )}
            />
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          onClick={handleTestConnection}
          disabled={testing || !watchedApiKey}
          startIcon={testing ? <CircularProgress size={20} /> : <Science />}
        >
          Test Connection
        </Button>
        <Button
          onClick={handleSubmit(onSubmit as any)}
          variant="contained"
          disabled={loading}
          startIcon={loading ? <CircularProgress size={20} /> : null}
        >
          {editProvider ? 'Update' : 'Add'} Provider
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AIProviderDialog;
