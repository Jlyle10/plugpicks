# PlugPicks - Expo React Native Setup

This app has been converted to work with Expo Go on your iPhone!

## Quick Start

### 1. Install Dependencies

First, replace your package.json with the Expo version and enable Expo's Babel config:

```bash
cp package-expo.json package.json
mv babel.config.expo.js babel.config.js
npm install
```

### 2. Install Expo Go on Your iPhone

- Download **Expo Go** from the App Store
- Open the app and create an account (or sign in)

### 3. Start the Development Server

```bash
npm start
```

This will:
- Start the Expo development server
- Show a QR code in your terminal

### 4. Open on Your iPhone

**Option 1: Scan QR Code**
- Open the Expo Go app on your iPhone
- Tap "Scan QR Code"
- Point your camera at the QR code in the terminal

**Option 2: Manual Connection**
- Make sure your iPhone and computer are on the same WiFi network
- In Expo Go, you'll see your development server listed under "Local"
- Tap it to open the app

## Important Notes

### API Configuration

The app currently points to a placeholder API. To use real data, you need to:

1. Deploy your API endpoints somewhere accessible (not localhost)
2. Update the `API_URL` in `App.tsx`:

```typescript
const API_URL = 'https://your-api-domain.com/api/daily-picks';
```

**Recommended API Hosting Options:**
- Vercel (if you keep the Next.js API routes)
- Railway
- Render
- AWS Lambda

### About the Conversion

This app was converted from a Next.js web app to React Native:
- Tailwind CSS → React Native StyleSheet
- HTML elements → React Native components (View, Text, ScrollView)
- lucide-react icons → Unicode symbols
- Web APIs → React Native APIs

### File Structure

```
plugpicks/
├── App.tsx              # Main app entry point
├── app.json             # Expo configuration
├── components/
│   └── PickCard.tsx     # Pick card component (React Native)
├── types/
│   └── index.ts         # TypeScript types
└── package.json         # Expo dependencies
```

### Development Commands

- `npm start` - Start the Expo development server
- `npm run android` - Open on Android emulator
- `npm run ios` - Open on iOS simulator (Mac only)
- Press `r` in terminal to reload the app
- Press `m` to toggle menu in Expo Go

## Troubleshooting

**Can't connect to development server?**
- Make sure both devices are on the same WiFi
- Try restarting the Expo server
- Check your firewall settings

**App shows "Unable to load picks"?**
- The API URL needs to be updated to a deployed backend
- Localhost URLs won't work on mobile devices

**Need to go back to the web version?**
- The original Next.js files are still in `src/` and `pages/`
- Restore the babel config: `mv babel.config.js babel.config.expo.js`
- Restore the original package.json and run `npm install`
