import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Tabs,
  Tab,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Divider,
  IconButton,
  Chip,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Tooltip,
} from '@mui/material';
import {
  Save,
  Science,
  Add,
  Edit,
  Delete,
  Visibility,
  VisibilityOff,
  CheckCircle,
  Error as ErrorIcon,
  ExpandMore,
  Settings as SettingsIcon,
} from '@mui/icons-material';
import { settingsService } from '../../services/settingsService';
import {
  AIProviderConfig,
  NotificationConfig,
  GeneralSettings,
  SecuritySettings,
  AIProviderTestResult,
  DEFAULT_AI_PROVIDERS,
} from '../../types/settings';
import toast from 'react-hot-toast';
import AIProviderDialog from '../../components/AIProviderDialog';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index, ...other }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`settings-tabpanel-${index}`}
      aria-labelledby={`settings-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
};

const Settings: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // AI Providers state
  const [aiProviders, setAiProviders] = useState<AIProviderConfig[]>([]);
  const [defaultProvider, setDefaultProvider] = useState('');
  const [providerDialogOpen, setProviderDialogOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState<AIProviderConfig | null>(null);
  const [testingProvider, setTestingProvider] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, AIProviderTestResult>>({});

  // Notifications state
  const [notifications, setNotifications] = useState<NotificationConfig[]>([]);
  const [enableNotifications, setEnableNotifications] = useState(true);

  // General settings state
  const [generalSettings, setGeneralSettings] = useState<GeneralSettings>({
    testTimeout: 3600,
    logRetention: 30,
    enableMetrics: true,
    enableTelemetry: false,
    maxConcurrentExecutions: 10,
    defaultEnvironment: 'production',
    timezone: 'UTC',
  });

  // Security settings state
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
    sessionTimeout: 60,
    requireHttps: true,
    enableRateLimit: true,
    rateLimitWindow: 15,
    rateLimitMax: 100,
    enableCors: true,
    corsOrigins: ['http://localhost:3000'],
    enableApiKeyAuth: true,
    apiKeyExpiration: 365,
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      setError('');

      const [providersData, notificationsData, generalData, securityData] = await Promise.all([
        settingsService.getAIProviders(),
        settingsService.getNotificationConfigs(),
        settingsService.getGeneralSettings(),
        settingsService.getSecuritySettings(),
      ]);

      setAiProviders(providersData);
      setNotifications(notificationsData);
      setGeneralSettings(generalData);
      setSecuritySettings(securityData);

      // Set default provider
      const enabledProvider = providersData.find(p => p.enabled);
      if (enabledProvider) {
        setDefaultProvider(enabledProvider.id);
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
      setError('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  // AI Provider functions
  const handleCreateProvider = () => {
    setEditingProvider(null);
    setProviderDialogOpen(true);
  };

  const handleEditProvider = (provider: AIProviderConfig) => {
    setEditingProvider(provider);
    setProviderDialogOpen(true);
  };

  const handleDeleteProvider = async (providerId: string) => {
    try {
      await settingsService.deleteAIProvider(providerId);
      setAiProviders(prev => prev.filter(p => p.id !== providerId));
      toast.success('AI provider deleted successfully');
    } catch (err) {
      console.error('Failed to delete provider:', err);
      toast.error('Failed to delete AI provider');
    }
  };

  const handleTestProvider = async (provider: AIProviderConfig) => {
    try {
      setTestingProvider(provider.id);
      const result = await settingsService.testAIProvider(provider);
      setTestResults(prev => ({ ...prev, [provider.id]: result }));

      if (result.success) {
        toast.success(`${provider.name} connection successful`);
      } else {
        toast.error(`${provider.name} connection failed: ${result.error}`);
      }
    } catch (err) {
      console.error('Failed to test provider:', err);
      toast.error('Failed to test AI provider');
    } finally {
      setTestingProvider(null);
    }
  };

  const handleSetDefaultProvider = async (providerId: string) => {
    try {
      // Update all providers to set the selected one as default
      const updates = aiProviders.map(async (provider) => {
        if (provider.id === providerId) {
          return settingsService.updateAIProvider(provider.id, { enabled: true });
        } else if (provider.enabled) {
          return settingsService.updateAIProvider(provider.id, { enabled: false });
        }
        return provider;
      });

      await Promise.all(updates);
      setDefaultProvider(providerId);

      // Refresh providers
      const updatedProviders = await settingsService.getAIProviders();
      setAiProviders(updatedProviders);

      toast.success('Default AI provider updated');
    } catch (err) {
      console.error('Failed to set default provider:', err);
      toast.error('Failed to update default provider');
    }
  };

  const handleSaveSettings = async () => {
    try {
      setSaving(true);

      await Promise.all([
        settingsService.updateGeneralSettings(generalSettings),
        settingsService.updateSecuritySettings(securitySettings),
      ]);

      toast.success('Settings saved successfully');
    } catch (err) {
      console.error('Failed to save settings:', err);
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleProviderSuccess = (provider: AIProviderConfig) => {
    toast.success(`AI provider ${editingProvider ? 'updated' : 'added'} successfully`);
    loadSettings();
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
        Settings
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Configure your QAFlow platform settings
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Paper sx={{ width: '100%' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="settings tabs">
            <Tab label="AI Providers" />
            <Tab label="Notifications" />
            <Tab label="General" />
            <Tab label="Security" />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Box>
              <Typography variant="h6" gutterBottom>
                AI Provider Configuration
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Configure AI providers for automated analysis and insights
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={handleCreateProvider}
            >
              Add Provider
            </Button>
          </Box>

          {/* Default Provider Selection */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="subtitle1" gutterBottom>
                Default AI Provider
              </Typography>
              <FormControl fullWidth>
                <InputLabel>Select Default Provider</InputLabel>
                <Select
                  value={defaultProvider}
                  label="Select Default Provider"
                  onChange={(e) => handleSetDefaultProvider(e.target.value)}
                >
                  {aiProviders.map((provider) => (
                    <MenuItem key={provider.id} value={provider.id}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <span>{settingsService.getProviderIcon(provider.type)}</span>
                        <span>{provider.name}</span>
                        {provider.enabled && (
                          <Chip label="Active" color="success" size="small" />
                        )}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </CardContent>
          </Card>

          {/* AI Providers List */}
          <Typography variant="subtitle1" gutterBottom>
            Configured Providers
          </Typography>
          <Grid container spacing={2}>
            {aiProviders.length === 0 ? (
              <Grid item xs={12}>
                <Card>
                  <CardContent sx={{ textAlign: 'center', py: 4 }}>
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      No AI providers configured
                    </Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      Add your first AI provider to enable automated analysis
                    </Typography>
                    <Button
                      variant="contained"
                      startIcon={<Add />}
                      onClick={handleCreateProvider}
                    >
                      Add Your First Provider
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ) : (
              aiProviders.map((provider) => (
                <Grid item xs={12} md={6} key={provider.id}>
                  <Card>
                    <CardContent>
                      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Typography variant="h6">
                            {settingsService.getProviderIcon(provider.type)} {provider.name}
                          </Typography>
                          {provider.enabled && (
                            <Chip label="Default" color="primary" size="small" />
                          )}
                        </Box>
                        <Box>
                          <IconButton
                            size="small"
                            onClick={() => handleEditProvider(provider)}
                          >
                            <Edit />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleDeleteProvider(provider.id)}
                            color="error"
                          >
                            <Delete />
                          </IconButton>
                        </Box>
                      </Box>

                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Model: {provider.model}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Max Tokens: {provider.maxTokens?.toLocaleString() || 'N/A'}
                      </Typography>

                      {testResults[provider.id] && (
                        <Box mt={2}>
                          <Chip
                            icon={testResults[provider.id].success ? <CheckCircle /> : <ErrorIcon />}
                            label={testResults[provider.id].success ? 'Connected' : 'Failed'}
                            color={testResults[provider.id].success ? 'success' : 'error'}
                            size="small"
                          />
                          <Typography variant="caption" display="block" mt={1}>
                            Response time: {testResults[provider.id].responseTime}ms
                          </Typography>
                        </Box>
                      )}

                      <Box mt={2} display="flex" gap={1}>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={testingProvider === provider.id ? <CircularProgress size={16} /> : <Science />}
                          onClick={() => handleTestProvider(provider)}
                          disabled={testingProvider === provider.id}
                        >
                          Test
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => handleEditProvider(provider)}
                        >
                          Configure
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))
            )}
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Typography variant="h6" gutterBottom>
            Notification Settings
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            Configure how and when you receive notifications
          </Typography>

          <FormControlLabel
            control={
              <Switch
                checked={enableNotifications}
                onChange={(e) => setEnableNotifications(e.target.checked)}
              />
            }
            label="Enable notifications"
          />

          <Divider sx={{ my: 3 }} />

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" gutterBottom>
                Email Configuration
              </Typography>
              <TextField
                fullWidth
                label="SMTP Host"
                margin="normal"
                placeholder="smtp.gmail.com"
              />
              <TextField
                fullWidth
                label="SMTP Port"
                margin="normal"
                placeholder="587"
              />
              <TextField
                fullWidth
                label="Username"
                margin="normal"
                placeholder="your-email@gmail.com"
              />
              <TextField
                fullWidth
                label="Password"
                type="password"
                margin="normal"
                placeholder="App password"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" gutterBottom>
                Slack Configuration
              </Typography>
              <TextField
                fullWidth
                label="Bot Token"
                type="password"
                margin="normal"
                placeholder="xoxb-your-slack-bot-token"
              />
              <TextField
                fullWidth
                label="Default Channel"
                margin="normal"
                placeholder="#qa-alerts"
              />
              
              <Typography variant="subtitle1" gutterBottom sx={{ mt: 3 }}>
                Microsoft Teams
              </Typography>
              <TextField
                fullWidth
                label="Webhook URL"
                margin="normal"
                placeholder="https://your-org.webhook.office.com/..."
              />
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Typography variant="h6" gutterBottom>
            General Settings
          </Typography>
          
          <FormControlLabel
            control={
              <Switch
                checked={generalSettings.enableMetrics}
                onChange={(e) => setGeneralSettings(prev => ({ ...prev, enableMetrics: e.target.checked }))}
              />
            }
            label="Enable metrics collection"
          />

          <Box mt={3}>
            <TextField
              fullWidth
              label="Test Timeout (seconds)"
              type="number"
              margin="normal"
              defaultValue="3600"
            />
            <TextField
              fullWidth
              label="Log Retention (days)"
              type="number"
              margin="normal"
              defaultValue="30"
            />
          </Box>
        </TabPanel>

        <TabPanel value={tabValue} index={3}>
          <Typography variant="h6" gutterBottom>
            Security Settings
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            Configure security and access control settings
          </Typography>

          <TextField
            fullWidth
            label="Session Timeout (minutes)"
            type="number"
            margin="normal"
            defaultValue="60"
          />

          <FormControlLabel
            control={<Switch defaultChecked />}
            label="Require HTTPS"
          />

          <FormControlLabel
            control={<Switch defaultChecked />}
            label="Enable rate limiting"
          />
        </TabPanel>

        <Box sx={{ p: 3, borderTop: 1, borderColor: 'divider' }}>
          <Button
            variant="contained"
            startIcon={saving ? <CircularProgress size={20} /> : <Save />}
            onClick={handleSaveSettings}
            disabled={saving}
          >
            Save Settings
          </Button>
        </Box>
      </Paper>

      {/* AI Provider Dialog */}
      <AIProviderDialog
        open={providerDialogOpen}
        onClose={() => setProviderDialogOpen(false)}
        onSuccess={handleProviderSuccess}
        editProvider={editingProvider}
      />
    </Box>
  );
};

export default Settings;
