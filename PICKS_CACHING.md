# Daily Picks Caching System

## Overview

The app now stores daily picks in a Supabase database to improve performance and reduce API calls. Picks are cached by date and league, and automatically refresh once per day.

## How It Works

### 1. Database Storage
- Picks are stored in the `daily_picks` table in Supabase
- Each pick includes game details, betting information, and simulation results
- Picks are organized by date and league for efficient retrieval

### 2. Automatic Caching
- When you request picks for a league, the system first checks the database
- If fresh picks exist for today, they're returned immediately (fast!)
- If no picks exist, new picks are generated and stored automatically

### 3. Daily Refresh
- A scheduled job runs at 6:00 AM UTC every day
- The job generates fresh picks for all leagues (NFL, NCAAF, NCAAB)
- Old picks are replaced with new ones automatically

### 4. Manual Refresh
- You can force a refresh by adding `?refresh=true` to the API call
- Example: `/api/daily-picks?league=nfl&refresh=true`

## API Endpoints

### Get Daily Picks
```
GET /api/daily-picks?league=nfl
```
Returns cached picks if available, generates new ones if needed.

### Force Refresh
```
GET /api/daily-picks?league=nfl&refresh=true
```
Bypasses cache and generates fresh picks.

### Cron Job (Internal)
```
POST /api/cron/refresh-picks
```
Refreshes all leagues. Protected by CRON_SECRET.

## Benefits

1. **Faster Load Times** - No need to regenerate picks on every page load
2. **Reduced API Costs** - Fewer calls to odds and stats APIs
3. **Consistent Data** - Everyone sees the same picks throughout the day
4. **Automatic Updates** - Fresh picks every morning without manual intervention

## Configuration

### Vercel Deployment
The `vercel.json` file configures automatic daily refreshes. No additional setup needed when deployed to Vercel.

### Manual Setup
If not using Vercel, you can trigger the refresh endpoint manually:
```bash
curl -X POST https://your-domain.com/api/cron/refresh-picks \
  -H "Authorization: Bearer your-cron-secret"
```

Set up a cron job or scheduled task to run this daily at your preferred time.
