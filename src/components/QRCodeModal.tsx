import { useState, useEffect } from 'react';
import { X, Smartphone } from 'lucide-react';
import QRCode from 'qrcode';

interface QRCodeModalProps {
  onClose: () => void;
}

export function QRCodeModal({ onClose }: QRCodeModalProps) {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [localUrl, setLocalUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function generateQRCode() {
      try {
        const expoUrl = 'exp://5yiew2c-anonymous-8081.exp.direct';
        setLocalUrl(expoUrl);

        const qrDataUrl = await QRCode.toDataURL(expoUrl, {
          width: 300,
          margin: 2,
          color: {
            dark: '#14b8a6',
            light: '#0a0e1a'
          }
        });

        setQrCodeUrl(qrDataUrl);
      } catch (error) {
        console.error('Failed to generate QR code:', error);
      } finally {
        setLoading(false);
      }
    }

    generateQRCode();
  }, []);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-miami-teal rounded-2xl p-8 max-w-md w-full relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-miami-teal to-miami-pink rounded-full mb-4">
            <Smartphone className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">
            Open on iPhone
          </h2>
          <p className="text-gray-400 text-sm">
            Scan with Expo Go app to open on your phone
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-miami-teal border-t-transparent"></div>
          </div>
        ) : qrCodeUrl ? (
          <>
            <div className="bg-miami-dark border-2 border-miami-teal rounded-xl p-6 mb-4 flex justify-center">
              <img src={qrCodeUrl} alt="QR Code" className="w-full max-w-[300px]" />
            </div>
            <div className="bg-gray-800/50 rounded-lg p-4 mb-4">
              <p className="text-xs text-gray-400 mb-1">Or enter this URL:</p>
              <p className="text-sm text-miami-teal font-mono break-all">{localUrl}</p>
            </div>
            <div className="space-y-2 text-xs text-gray-400">
              <p>• Open the Expo Go app on your iPhone</p>
              <p>• Tap "Scan QR Code" and scan this code</p>
              <p>• Or tap "Enter URL manually" and paste the URL above</p>
            </div>
          </>
        ) : (
          <div className="text-center py-8">
            <p className="text-red-400">Unable to generate QR code</p>
            <p className="text-gray-500 text-sm mt-2">
              Please try again in a moment
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
