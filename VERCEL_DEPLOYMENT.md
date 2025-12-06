# Deploying PlugPicks to Vercel

This guide will help you deploy your sports picks application to Vercel.

## Prerequisites

- A [Vercel account](https://vercel.com/signup)
- A [GitHub](https://github.com), [GitLab](https://gitlab.com), or [Bitbucket](https://bitbucket.org) account

## Step 1: Push Your Code to Git

1. Create a new repository on GitHub, GitLab, or Bitbucket
2. Push your code to the repository:

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin YOUR_REPOSITORY_URL
git push -u origin main
```

## Step 2: Import to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "Add New Project"
3. Import your repository
4. Vercel will automatically detect it's a Next.js project

## Step 3: Configure Environment Variables

In the Vercel project settings, add these environment variables:

### Required Variables

```
NEXT_PUBLIC_SUPABASE_URL=https://stvgpdvfoypkabrgssjb.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN0dmdwZHZmb3lwa2Ficmdzc2piIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ5NTU5MTYsImV4cCI6MjA4MDUzMTkxNn0.L2pg3Sjc3y1hPs3wCcfEoiMGYDx8Ww8aQOji-UIZV_I

ODDS_API_KEY=cbabc33dec8cab05b41631f6aaf70eb9
STATS_API_KEY=5376681d26cc44e299a8029aaea31843
STATS_API_BASE_URL=https://api.sportsdata.io/v3

CRON_SECRET=your-secret-key-here-change-in-production
```

### Setting Variables in Vercel

1. Go to your project in Vercel
2. Click "Settings" → "Environment Variables"
3. Add each variable with its value
4. Make sure they're available for "Production", "Preview", and "Development"

## Step 4: Deploy

1. Click "Deploy"
2. Vercel will build and deploy your application
3. Your site will be live at `https://your-project.vercel.app`

## Step 5: Set Up Cron Job

The `vercel.json` file already configures a cron job that refreshes picks daily at 6 AM UTC:

```json
{
  "crons": [
    {
      "path": "/api/cron/refresh-picks",
      "schedule": "0 6 * * *"
    }
  ]
}
```

This will automatically work once deployed on Vercel Pro/Team plans. For Hobby plans, you'll need to trigger the refresh manually or set up an external cron service.

## Custom Domain (Optional)

1. Go to your project settings
2. Click "Domains"
3. Add your custom domain
4. Follow the DNS configuration instructions

## What's Included

Your deployment includes:

- **Main website** - Sports picks interface
- **API endpoints** - `/api/daily-picks` for fetching picks
- **Database** - Supabase for caching picks
- **Automatic cron** - Daily refresh at 6 AM UTC (Pro/Team plans)

## Troubleshooting

### Build Errors
- Check that all environment variables are set correctly
- Review build logs in Vercel dashboard

### No Picks Showing
- Verify API keys are valid
- Check function logs in Vercel dashboard
- Manually trigger refresh: `https://your-site.vercel.app/api/cron/refresh-picks?secret=your-secret-key`

### Database Issues
- Verify Supabase credentials are correct
- Check Supabase dashboard for connection issues

## Development

To run locally:

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`

## Support

For issues with:
- **Vercel deployment**: Check [Vercel docs](https://vercel.com/docs)
- **Supabase**: Check [Supabase docs](https://supabase.com/docs)
- **API issues**: Review the logs in your Vercel dashboard
