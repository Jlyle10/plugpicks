import { useState, useEffect } from 'react';
import { League, DailyPicksResponse } from '@/types';
import { PickCard } from '@/components/PickCard';
import { QRCodeModal } from '@/components/QRCodeModal';
import { Loader2, AlertCircle, Download, X, QrCode } from 'lucide-react';

export default function DailyPicks() {
  const [selectedLeague, setSelectedLeague] = useState<League>('nfl');
  const [data, setData] = useState<DailyPicksResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);

  useEffect(() => {
    fetchPicks();
  }, [selectedLeague]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userAgent = window.navigator.userAgent.toLowerCase();
      const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
      const isInStandaloneMode = ('standalone' in window.navigator) && (window.navigator as any).standalone;

      setIsIOS(isIOSDevice);
      setIsStandalone(isInStandaloneMode);

      if (isIOSDevice && !isInStandaloneMode) {
        setShowInstallPrompt(true);
      }
    }

    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/service-worker.js')
        .then((registration) => {
          console.log('Service Worker registered:', registration);
        })
        .catch((error) => {
          console.log('Service Worker registration failed:', error);
        });
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
    }

    setDeferredPrompt(null);
    setShowInstallPrompt(false);
  };

  const fetchPicks = async (forceRefresh: boolean = false) => {
    setLoading(true);
    setError(null);

    try {
      const url = forceRefresh
        ? `/api/daily-picks?league=${selectedLeague}&refresh=true`
        : `/api/daily-picks?league=${selectedLeague}`;

      console.log('[FRONTEND] Fetching picks from:', url);

      const response = await fetch(url);

      console.log('[FRONTEND] Response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json();
        const errorMsg = errorData.error || `API returned status ${response.status}`;
        console.error('[FRONTEND] API error:', errorMsg);
        setError(errorMsg);
        setData({ league: selectedLeague, picks: [] });
        return;
      }

      const result: DailyPicksResponse = await response.json();
      console.log('[FRONTEND] Received picks:', result.picks.length);

      if (result.picks.length === 0) {
        setError('No games available in the next 7 days for this league.');
      }

      setData(result);
    } catch (err) {
      console.error('[FRONTEND] Exception fetching picks:', err);
      const errorMsg = err instanceof Error ? err.message : 'Network error connecting to API';
      setError(errorMsg);
      setData({ league: selectedLeague, picks: [] });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-miami-dark">
      {showQRModal && <QRCodeModal onClose={() => setShowQRModal(false)} />}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-4 mb-2">
            <h1 className="text-5xl font-black bg-gradient-to-r from-miami-teal to-miami-pink bg-clip-text text-transparent">
              PlugPicks
            </h1>
            <button
              onClick={() => setShowQRModal(true)}
              className="bg-gray-800 hover:bg-gray-700 text-miami-teal p-3 rounded-lg transition-all hover:shadow-lg hover:shadow-miami-teal/30"
              title="Open on phone"
            >
              <QrCode className="w-6 h-6" />
            </button>
          </div>
          <p className="text-gray-400 text-sm">
            AI-Powered Betting Insights
          </p>
        </div>

        {showInstallPrompt && (
          <div className="mb-6 bg-gradient-to-r from-miami-teal/20 to-miami-pink/20 border border-miami-teal rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Download className="w-6 h-6 text-miami-teal flex-shrink-0" />
                <div>
                  <p className="text-white font-semibold text-sm">Install PlugPicks</p>
                  {isIOS ? (
                    <p className="text-gray-400 text-xs">
                      Tap <span className="inline-block mx-1">⎙</span> then &quot;Add to Home Screen&quot;
                    </p>
                  ) : (
                    <p className="text-gray-400 text-xs">Add to your home screen for quick access</p>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                {!isIOS && deferredPrompt && (
                  <button
                    onClick={handleInstallClick}
                    className="bg-miami-teal text-miami-dark px-4 py-2 rounded-lg font-semibold text-sm hover:bg-miami-teal/90 transition-all"
                  >
                    Install
                  </button>
                )}
                <button
                  onClick={() => setShowInstallPrompt(false)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-center gap-2 mb-8">
          <button
            onClick={() => setSelectedLeague('nfl')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              selectedLeague === 'nfl'
                ? 'bg-miami-teal text-miami-dark shadow-lg shadow-miami-teal/50'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            NFL
          </button>
          <button
            onClick={() => setSelectedLeague('ncaaf')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              selectedLeague === 'ncaaf'
                ? 'bg-miami-teal text-miami-dark shadow-lg shadow-miami-teal/50'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            CFB
          </button>
          <button
            onClick={() => setSelectedLeague('ncaab')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              selectedLeague === 'ncaab'
                ? 'bg-miami-teal text-miami-dark shadow-lg shadow-miami-teal/50'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            CBB
          </button>
        </div>

        {loading && (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-10 h-10 text-miami-teal animate-spin" />
          </div>
        )}

        {!loading && error && (
          <div className="bg-red-900/20 border border-red-700 rounded-lg p-8 text-center">
            <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-3" />
            <p className="text-red-400 font-semibold mb-2">Error Loading Picks</p>
            <p className="text-gray-400 text-sm">{error}</p>
            <button
              onClick={() => fetchPicks(true)}
              className="mt-4 bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-semibold transition-all"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && data && data.picks.length === 0 && (
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-8 text-center">
            <AlertCircle className="w-8 h-8 text-gray-500 mx-auto mb-3" />
            <p className="text-gray-400">No picks available for {selectedLeague.toUpperCase()} right now.</p>
            <p className="text-gray-500 text-sm mt-2">
              Picks are generated for games in the next 7 days.
            </p>
            <button
              onClick={() => fetchPicks(true)}
              className="mt-4 bg-miami-teal hover:bg-miami-teal/90 text-miami-dark px-6 py-2 rounded-lg font-semibold transition-all"
            >
              Refresh
            </button>
          </div>
        )}

        {!loading && data && data.picks.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2">
            {data.picks.map((pick) => (
              <PickCard key={pick.gameId} pick={pick} />
            ))}
          </div>
        )}

        <footer className="mt-12 text-center text-xs text-gray-600">
          <p>Powered by Monte Carlo simulations with real-time odds and team statistics</p>
          <p className="mt-2">Gamble responsibly. These are insights, not guarantees.</p>
        </footer>
      </div>
    </div>
  );
}
