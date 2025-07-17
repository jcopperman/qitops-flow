# QAFlow Activepieces Workflows

This directory contains Activepieces workflow templates for the QAFlow MVP platform.

## 📋 Available Workflows

### 1. MVP QA Pipeline (`mvp_qa_pipeline.json`)

A comprehensive QA automation pipeline that includes:

#### **Trigger**
- **Webhook Trigger**: Accepts POST requests with test execution parameters
- **Expected Payload**:
  ```json
  {
    "repository": "my-org/my-repo",
    "branch": "feature/new-feature",
    "testCommand": "npm test",
    "environment": "staging"
  }
  ```

#### **Workflow Steps**

1. **Run Test Suite** (`run_tests`)
   - Executes the specified test command
   - Collects test results, logs, and artifacts
   - Simulates real test execution (replace with actual implementation)

2. **Check Test Results** (`check_test_results`)
   - Branches workflow based on test success/failure
   - Routes to success notification or AI analysis

3. **AI Failure Analysis** (`ai_failure_analysis`) - *On Failure*
   - Analyzes test failure logs using AI
   - Provides root cause analysis and suggested fixes
   - Supports multiple AI providers (Groq, OpenAI, Anthropic)

4. **Notify Success** (`notify_success`) - *On Success*
   - Sends success notifications to configured channels
   - Includes test metrics and execution details

5. **Notify Failure with Analysis** (`notify_failure_with_analysis`) - *On Failure*
   - Sends failure notifications with AI insights
   - Includes suggested fixes and priority levels

6. **Update Status** (`update_status`)
   - Updates external systems (GitHub, Jira, etc.)
   - Logs execution metadata to database

## 🚀 Usage

### Import into Activepieces

1. Open your Activepieces instance
2. Navigate to Flows → Import
3. Upload the `mvp_qa_pipeline.json` file
4. Configure connections for:
   - AI Provider (Groq/OpenAI/Anthropic)
   - Notification channels (Slack/Teams/Email)
   - External integrations (GitHub/Jira)

### Trigger the Workflow

**Via Webhook:**
```bash
curl -X POST https://your-activepieces-instance.com/api/v1/webhooks/YOUR_WEBHOOK_ID \
  -H "Content-Type: application/json" \
  -d '{
    "repository": "my-org/my-repo",
    "branch": "main",
    "testCommand": "npm test",
    "environment": "production"
  }'
```

**Via GitHub Actions:**
```yaml
- name: Trigger QA Pipeline
  run: |
    curl -X POST ${{ secrets.QAFLOW_WEBHOOK_URL }} \
      -H "Content-Type: application/json" \
      -d '{
        "repository": "${{ github.repository }}",
        "branch": "${{ github.ref_name }}",
        "testCommand": "npm run test:ci",
        "environment": "ci"
      }'
```

## 🔧 Configuration

### Required Connections

1. **AI Provider Connection** (`ai_provider`)
   - Provider: groq/openai/anthropic
   - API Key: Your provider's API key
   - Model: Model name (e.g., llama3-8b-8192, gpt-4, claude-3-sonnet)

2. **Notification Channels** (`notifications`)
   - Slack webhook URL
   - Teams webhook URL
   - SMTP configuration

### Environment Variables

Set these in your Activepieces environment:
```env
AP_FRONTEND_URL=https://your-qaflow-instance.com
DEFAULT_AI_PROVIDER=groq
GROQ_API_KEY=your_groq_key
OPENAI_API_KEY=your_openai_key
ANTHROPIC_API_KEY=your_anthropic_key
```

## 🎯 Customization

### Adding New Test Types

Modify the `run_tests` step to support different test types:
- Unit tests
- Integration tests
- E2E tests
- Security scans
- Performance tests

### Extending AI Analysis

Enhance the `ai_failure_analysis` step to:
- Include more context (git history, previous failures)
- Generate automated fix suggestions
- Create Jira tickets automatically
- Trigger rollback procedures

### Custom Notifications

Add new notification steps for:
- PagerDuty alerts
- Custom webhooks
- SMS notifications
- Dashboard updates

## 📊 Monitoring

The workflow automatically logs:
- Execution start/end times
- Test results and metrics
- AI analysis results
- Notification delivery status
- External system updates

Access logs via:
- Activepieces execution history
- QAFlow dashboard
- External monitoring tools

## 🔄 Next Steps

1. **Phase 1**: Implement real test execution (replace simulation)
2. **Phase 2**: Add approval workflows for critical failures
3. **Phase 3**: Integrate with more external systems
4. **Phase 4**: Add advanced analytics and reporting
