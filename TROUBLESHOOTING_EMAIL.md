# Email Notification Troubleshooting Guide

## Quick Debugging Steps

### 1. Check Browser Console
After creating a case, open your browser's Developer Console (F12) and look for:
- `Email notification response:` - This shows what the Edge Function returned
- Any error messages

### 2. Check Supabase Edge Function Logs

**Via Supabase Dashboard:**
1. Go to your Supabase Dashboard
2. Navigate to **Edge Functions** → **send-case-notification**
3. Click on **Logs** tab
4. Look for error messages or the log output

**Via CLI:**
```bash
supabase functions logs send-case-notification
```

### 3. Verify Environment Variables

Make sure these are set in Supabase Dashboard → Project Settings → Edge Functions → Secrets:

```bash
EMAIL_PROVIDER=resend
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxx
EMAIL_FROM=onboarding@resend.dev  # Use this for testing
EMAIL_FROM_NAME=CaseFlow System
```

**Important:** For testing, use `onboarding@resend.dev` as your `EMAIL_FROM`. This is Resend's test domain that works without verification.

### 4. Common Issues and Solutions

#### Issue: "RESEND_API_KEY environment variable is not set"
**Solution:** 
- Go to Supabase Dashboard → Project Settings → Edge Functions → Secrets
- Add `RESEND_API_KEY` with your Resend API key
- Make sure the key starts with `re_`

#### Issue: "Resend API error: domain not found" or "domain not verified"
**Solution:**
- For testing: Use `EMAIL_FROM=onboarding@resend.dev`
- For production: Verify your domain in Resend dashboard first

#### Issue: Email sent but not received
**Check:**
1. **Spam/Junk folder** - Check your spam folder
2. **Email address** - Verify the email address in your user account is correct
3. **Resend dashboard** - Check Resend dashboard → Emails to see if email was sent
4. **Rate limits** - Free tier has limits (100 emails/day)

#### Issue: Edge Function not being called
**Check:**
1. Browser console for fetch errors
2. Network tab in DevTools to see if the request is being made
3. Verify `VITE_SUPABASE_URL` is set correctly in your `.env` file

#### Issue: "User email not found"
**Solution:**
- Make sure the user account has a valid email address
- Check that `filed_by` field in the case points to a valid user ID

### 5. Testing the Edge Function Directly

You can test the Edge Function directly using curl:

```bash
curl -X POST \
  'https://YOUR_PROJECT_REF.supabase.co/functions/v1/send-case-notification' \
  -H 'Authorization: Bearer YOUR_ANON_KEY' \
  -H 'Content-Type: application/json' \
  -d '{
    "caseId": "YOUR_CASE_ID",
    "updateType": "case_created",
    "updateData": {}
  }'
```

### 6. Verify Resend API Key

1. Go to [Resend Dashboard](https://resend.com/api-keys)
2. Make sure your API key is active
3. Check if you've hit any rate limits
4. Verify the key has "Send Email" permissions

### 7. Check Email in Resend Dashboard

1. Go to [Resend Dashboard](https://resend.com/emails)
2. Check the "Emails" section
3. You should see all sent emails with their status
4. If email shows as "sent" but you didn't receive it, check spam folder

### 8. Enable Detailed Logging

The updated code now includes detailed logging. Check:
- Browser console for frontend logs
- Supabase Edge Function logs for backend logs
- Resend dashboard for email delivery status

## Still Not Working?

1. **Check all logs** (browser console + Supabase logs)
2. **Verify environment variables** are set correctly
3. **Test with Resend's test domain** (`onboarding@resend.dev`)
4. **Check Resend dashboard** to see if emails are being sent
5. **Verify your email address** is correct in the user account

## Getting Help

If you're still having issues, provide:
1. Browser console errors
2. Supabase Edge Function logs
3. Resend dashboard screenshot
4. Environment variables (without the actual API key)


