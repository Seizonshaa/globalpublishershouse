# Vercel Backend Setup Guide

This version is ready for Vercel.

## How the form works

Your form submits to:

/api/lead

That serverless API route can send the lead to:
- Discord
- Email using Resend

The visitor is redirected to:

thank-you.html

## Files added

- api/lead.js
- package.json
- vercel.json

## Step 1: Upload to GitHub

1. Unzip this folder.
2. Create a new GitHub repository.
3. Upload all files.
4. Make sure these are at the root:
   - index.html
   - api/lead.js
   - package.json
   - vercel.json

## Step 2: Deploy on Vercel

1. Go to Vercel.
2. Add New Project.
3. Import your GitHub repo.
4. Framework Preset: Other
5. Build Command: leave empty
6. Output Directory: leave empty
7. Deploy.

## Step 3: Add Discord notification

1. Open Discord.
2. Go to your server.
3. Create or choose a channel for leads.
4. Channel Settings → Integrations → Webhooks.
5. Create Webhook.
6. Copy Webhook URL.
7. In Vercel:
   Project → Settings → Environment Variables
8. Add:

DISCORD_WEBHOOK_URL = your Discord webhook URL

9. Redeploy the project.

## Step 4: Add email notification with Resend

1. Create a Resend account.
2. Get your API key.
3. In Vercel Environment Variables, add:

RESEND_API_KEY = your Resend API key
NOTIFY_EMAIL = your email address
FROM_EMAIL = Global Publishers House <onboarding@resend.dev>

Important:
- `onboarding@resend.dev` works for testing.
- For production, verify your own domain in Resend and use something like:
  Global Publishers House <hello@yourdomain.com>

4. Redeploy the project.

## Step 5: Test

1. Open your live Vercel site.
2. Submit the form.
3. You should land on thank-you.html.
4. Check Discord.
5. Check your email.

## Optional: Confirmation email to the lead

Right now, the backend sends an email to YOU, not the lead.

To send an automatic confirmation email to the lead, add a second Resend email call in api/lead.js with:

to: [lead.email]

This is recommended after your domain is verified to avoid deliverability issues.

## Google Ads / Meta tracking

Add conversion tracking on thank-you.html.

This lets Google/Meta count form submissions as leads.
