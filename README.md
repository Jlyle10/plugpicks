# PlugPicks

AI-Powered Sports Betting Insights with Monte Carlo simulations for NFL, College Football, and College Basketball.

## Deploy to Vercel (Web)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

The easiest way to get started:

1. Click the deploy button above
2. Connect your GitHub account
3. Add environment variables (see `.env.example`)
4. Deploy

See [VERCEL_DEPLOYMENT.md](./VERCEL_DEPLOYMENT.md) for detailed instructions.

## Local Development (Web)

1. Install dependencies:
```bash
npm install
```

2. Copy `.env.example` to `.env` and add your API keys

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## Mobile App (Expo)

You can also run this as a mobile app:

1. Install Expo Go on your phone:
   - iOS: [App Store](https://apps.apple.com/app/apple-store/id982107779)
   - Android: [Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)

2. Start Expo:
```bash
npm start
```

3. Scan the QR code with your phone

Note: You'll need the web API deployed first for the mobile app to fetch data.

## Features

- Daily picks for NFL, College Football, and College Basketball
- Monte Carlo simulation (10,000 iterations per game)
- Confidence-based filtering (65%+ confidence)
- Automatic daily refresh via cron
- Supabase caching for fast load times
- Responsive design for all devices
- Mobile app support via Expo

## How It Works

1. Fetches live odds from The Odds API
2. Retrieves team statistics from SportsData.io
3. Runs Monte Carlo simulations to predict outcomes
4. Selects best bets with highest confidence
5. Caches results in Supabase for fast access
6. Refreshes daily at 6 AM UTC

## API Endpoints

- `GET /api/daily-picks?league=ncaab` - Get picks for a league (nfl, ncaaf, ncaab)
- `POST /api/cron/refresh-picks` - Manually refresh picks (requires CRON_SECRET)

## Environment Variables

Required environment variables (see `.env.example`):

- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anon key
- `ODDS_API_KEY` - API key from The Odds API
- `STATS_API_KEY` - API key from SportsData.io
- `CRON_SECRET` - Secret for cron endpoint protection

## Tech Stack

- Next.js 14
- TypeScript
- Tailwind CSS
- Supabase (database & caching)
- Vercel (hosting + cron)
- Expo (mobile app)

## Project Structure

```
plugpicks/
├── src/
│   ├── pages/
│   │   ├── index.tsx              # Main picks page
│   │   └── api/
│   │       ├── daily-picks.ts     # Picks API endpoint
│   │       └── cron/
│   │           └── refresh-picks.ts  # Cron job
│   ├── components/
│   │   ├── PickCard.tsx           # Pick card component
│   │   └── QRCodeModal.tsx        # QR code modal
│   ├── lib/
│   │   ├── odds/oddsApi.ts        # Fetch odds
│   │   ├── stats/statsApi.ts      # Fetch team stats
│   │   ├── simulation/monteCarlo.ts  # Run simulations
│   │   ├── bestBet/selector.ts    # Select best bet
│   │   ├── database/picks.ts      # Database operations
│   │   └── supabase/client.ts     # Supabase client
│   └── types/index.ts             # TypeScript types
├── supabase/migrations/           # Database migrations
├── App.tsx                        # Expo mobile app
└── vercel.json                    # Vercel config
```

## License

MIT
