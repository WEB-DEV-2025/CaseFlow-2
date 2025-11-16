# Email Notification System Setup Guide

This guide explains how to configure the email notification system for CaseFlow.

## Overview

The email notification system sends automated emails to users when:
- A new case is registered
- An existing case is updated (status, assigned officer, etc.)

## Supported Email Providers

The system supports multiple email providers:
1. **Resend** (Recommended - Simple and modern)
2. **SendGrid** (Popular and reliable)
3. **Mailgun** (Great for transactional emails)
4. **SMTP** (Generic SMTP via webhook)

## Configuration

### Step 1: Choose an Email Provider

#### Option A: Resend (Recommended)

1. Sign up at [resend.com](https://resend.com)
2. Create an API key in the dashboard
3. Verify your domain (or use their test domain for development)

**Environment Variables:**
```bash
EMAIL_PROVIDER=resend
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxx
EMAIL_FROM=noreply@yourdomain.com
EMAIL_FROM_NAME=CaseFlow System
```

#### Option B: SendGrid

1. Sign up at [sendgrid.com](https://sendgrid.com)
2. Create an API key with "Mail Send" permissions
3. Verify your sender identity

**Environment Variables:**
```bash
EMAIL_PROVIDER=sendgrid
SENDGRID_API_KEY=SG.xxxxxxxxxxxxxxxxxxxxx
EMAIL_FROM=noreply@yourdomain.com
EMAIL_FROM_NAME=CaseFlow System
```

#### Option C: Mailgun

1. Sign up at [mailgun.com](https://mailgun.com)
2. Get your API key and domain from the dashboard
3. Verify your domain

**Environment Variables:**
```bash
EMAIL_PROVIDER=mailgun
MAILGUN_API_KEY=xxxxxxxxxxxxxxxxxxxxx
MAILGUN_DOMAIN=mg.yourdomain.com
EMAIL_FROM=noreply@yourdomain.com
EMAIL_FROM_NAME=CaseFlow System
```

#### Option D: SMTP (Webhook-based)

If you have a custom SMTP service or webhook endpoint:

**Environment Variables:**
```bash
EMAIL_PROVIDER=smtp
SMTP_WEBHOOK_URL=https://your-smtp-service.com/send
EMAIL_FROM=noreply@yourdomain.com
EMAIL_FROM_NAME=CaseFlow System
```

### Step 2: Set Environment Variables in Supabase

For Supabase Edge Functions, you need to set environment variables in your Supabase project:

1. Go to your Supabase Dashboard
2. Navigate to **Project Settings** → **Edge Functions**
3. Add the following secrets:

```bash
# Required for all providers
EMAIL_PROVIDER=resend
EMAIL_FROM=noreply@caseflow.in
EMAIL_FROM_NAME=CaseFlow System

# Provider-specific (choose one set based on your provider)
RESEND_API_KEY=your_resend_api_key_here
# OR
SENDGRID_API_KEY=your_sendgrid_api_key_here
# OR
MAILGUN_API_KEY=your_mailgun_api_key_here
MAILGUN_DOMAIN=your_mailgun_domain_here
# OR
SMTP_WEBHOOK_URL=your_smtp_webhook_url_here
```

### Step 3: Using Supabase CLI (Alternative)

If you're using Supabase CLI locally:

```bash
# Set secrets for your Edge Function
supabase secrets set EMAIL_PROVIDER=resend
supabase secrets set RESEND_API_KEY=your_api_key_here
supabase secrets set EMAIL_FROM=noreply@caseflow.in
supabase secrets set EMAIL_FROM_NAME="CaseFlow System"
```

## Testing

### Test Email Sending

1. Create a new case in the application
2. Check the Supabase Edge Function logs:
   ```bash
   supabase functions logs send-case-notification
   ```
3. Verify the email was sent successfully

### Development Mode

If no email provider is configured, the system will:
- Log the email content to the console
- Return success (so the application continues to work)
- Not actually send emails

This allows you to develop and test without setting up email credentials.

## Email Templates

The system uses HTML email templates that include:

### Case Registration Email
- Case ID
- Case Number
- Case Title (if provided)
- Creation Timestamp
- Status
- Station ID
- Confirmation Message

### Case Update Email
- Case ID
- Case Number
- Case Title (if provided)
- List of Updated Fields with Old → New Values
- Update Timestamp
- Current Status
- Assigned Officer (if applicable)

## Troubleshooting

### Emails Not Sending

1. **Check Environment Variables:**
   - Verify all required variables are set
   - Ensure API keys are correct and have proper permissions

2. **Check Edge Function Logs:**
   ```bash
   supabase functions logs send-case-notification
   ```

3. **Verify Email Provider:**
   - Test your API key with the provider's dashboard
   - Check if your domain is verified (if required)

4. **Check Email Provider Limits:**
   - Free tiers may have sending limits
   - Verify your account is not suspended

### Common Errors

- **"EMAIL_PROVIDER environment variable is not set"**
  - Set `EMAIL_PROVIDER` to one of: `resend`, `sendgrid`, `mailgun`, or `smtp`

- **"API_KEY environment variable is not set"**
  - Set the appropriate API key for your chosen provider

- **"User email not found"**
  - Ensure the user has a valid email in the auth system

## Security Notes

- **Never commit API keys to version control**
- Use Supabase secrets or environment variables
- Rotate API keys regularly
- Use different keys for development and production

## Production Checklist

- [ ] Email provider account created and verified
- [ ] Domain verified (if required by provider)
- [ ] API keys set in Supabase secrets
- [ ] `EMAIL_FROM` address is verified
- [ ] Test emails sent and received successfully
- [ ] Email templates reviewed and customized (if needed)
- [ ] Monitoring set up for email delivery failures

## Support

For issues with:
- **Email Provider**: Contact your email provider's support
- **Edge Function**: Check Supabase Edge Functions documentation
- **Application**: Review the application logs and Edge Function logs

