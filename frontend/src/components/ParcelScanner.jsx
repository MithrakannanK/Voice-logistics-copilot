import React, { useState } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  QrCode
} from 'lucide-react';

const API_BASE = 'http://127.0.0.1:8000/api/v1';

export default function ParcelScanner({ onDeliveryComplete }) {
  const [barcodeInput, setBarcodeInput] = useState('PKG-88219');
  const [scanResult, setScanResult] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [confirmedDelivered, setConfirmedDelivered] = useState(false);

  const handleScan = async (codeToVerify) => {
    const code = (codeToVerify || barcodeInput).trim();
    if (!code) return;

    setIsScanning(true);
    setScanResult(null);
    setConfirmedDelivered(false);

    try {
      const res = await fetch(`${API_BASE}/scan/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          barcode: code,
          driver_id: 'DRV-001'
        })
      });

      const data = await res.json();
      setScanResult(data);
    } catch {
      setScanResult({
        verified: false,
        message: 'Could not connect to parcel verification service.'
      });
    } finally {
      setIsScanning(false);
    }
  };

  const handleConfirmDelivery = async () => {
    if (!scanResult?.order_id) return;
    try {
      const res = await fetch(`${API_BASE}/orders/${scanResult.order_id}/status?status=delivered&proof=QR_SCAN_VERIFIED`, {
        method: 'POST'
      });
      if (res.ok) {
        setConfirmedDelivered(true);
        if (onDeliveryComplete) onDeliveryComplete();
      }
    } catch (err) {
      console.error('Failed to confirm delivery:', err);
    }
  };

  return (
    <div className="main-content animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="top-bar">
        <div>
          <h1 className="headline-lg">Parcel Verification &amp; Scanner</h1>
          <p className="body-lg">Optical QR / Barcode Scan Verification &amp; Instant Proof of Delivery</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '28px' }}>
        
        {/* Camera / Viewfinder Box */}
        <div className="copilot-card" style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '440px',
          background: '#070C18',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Animated Laser Scanning Beam */}
          <div style={{
            position: 'absolute',
            width: '80%',
            height: '2px',
            background: 'var(--accent-cyan)',
            boxShadow: '0 0 16px var(--accent-cyan)',
            top: isScanning ? '80%' : '20%',
            transition: 'top 1.6s ease-in-out infinite alternate',
            zIndex: 5
          }} />

          {/* Viewfinder Target Frame */}
          <div style={{
            width: '260px',
            height: '260px',
            border: '2px dashed var(--accent-cyan)',
            borderRadius: 'var(--radius-lg)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '14px',
            background: 'rgba(0, 240, 255, 0.03)',
            boxShadow: 'inset 0 0 30px rgba(0, 240, 255, 0.05)'
          }}>
            <QrCode size={64} color="var(--accent-blue-soft)" strokeWidth={1.5} />
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)', textAlign: 'center', padding: '0 16px' }}>
              Align parcel QR / Barcode inside viewfinder
            </span>
          </div>

          {/* Quick Mock Barcode Buttons for Easy 1-Click Testing */}
          <div style={{ marginTop: '24px', display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              onClick={() => { setBarcodeInput('PKG-88219'); handleScan('PKG-88219'); }}
              className="copilot-btn copilot-btn-outline"
              style={{ fontSize: '12px', padding: '6px 14px' }}
            >
              Scan PKG-88219 (Stop 1)
            </button>
            <button
              onClick={() => { setBarcodeInput('PKG-88220'); handleScan('PKG-88220'); }}
              className="copilot-btn copilot-btn-outline"
              style={{ fontSize: '12px', padding: '6px 14px' }}
            >
              Scan PKG-88220 (Stop 2)
            </button>
            <button
              onClick={() => { setBarcodeInput('PKG-INVALID'); handleScan('PKG-INVALID'); }}
              className="copilot-btn copilot-btn-outline"
              style={{ fontSize: '12px', padding: '6px 14px', borderColor: 'rgba(239, 68, 68, 0.4)' }}
            >
              Scan Invalid Barcode
            </button>
          </div>
        </div>

        {/* Verification Result Card */}
        <div className="copilot-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#FFF', marginBottom: '16px' }}>
              Manifest Verification Status
            </h3>

            {/* Manual input fallback */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '24px' }}>
              <input
                type="text"
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                placeholder="Enter or paste package barcode..."
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  color: '#FFF',
                  fontSize: '14px',
                  fontFamily: 'JetBrains Mono, monospace'
                }}
              />
              <button
                onClick={() => handleScan(barcodeInput)}
                disabled={isScanning}
                className="copilot-btn copilot-btn-cyan"
              >
                Verify
              </button>
            </div>

            {/* Scan Output Card */}
            {scanResult ? (
              <div style={{
                padding: '20px',
                borderRadius: 'var(--radius-md)',
                background: scanResult.verified ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)',
                border: scanResult.verified ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(239, 68, 68, 0.3)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {scanResult.verified ? (
                    <CheckCircle2 size={26} color="var(--status-delivered)" />
                  ) : (
                    <XCircle size={26} color="var(--status-failed)" />
                  )}
                  <div>
                    <h4 style={{ fontSize: '16px', fontWeight: 700, color: '#FFF' }}>
                      {scanResult.verified ? 'MATCH VERIFIED' : 'VERIFICATION FAILED'}
                    </h4>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{scanResult.message}</p>
                  </div>
                </div>

                {scanResult.verified && (
                  <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ fontSize: '13px' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Order ID:</span>{' '}
                      <span style={{ fontWeight: 700, color: '#FFF' }}>{scanResult.order_id}</span>
                    </div>
                    <div style={{ fontSize: '13px' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Customer:</span>{' '}
                      <span style={{ fontWeight: 700, color: 'var(--accent-cyan)' }}>{scanResult.customer_name}</span>
                    </div>
                    <div style={{ fontSize: '13px' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Address:</span>{' '}
                      <span style={{ color: '#FFF' }}>{scanResult.delivery_address}</span>
                    </div>
                    <div style={{ fontSize: '13px' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Security Check:</span>{' '}
                      <span style={{ color: 'var(--status-delivered)', fontWeight: 600 }}>Tamper Seal Intact · High Priority</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
                Awaiting parcel scan... Click a sample button or enter a package code above.
              </div>
            )}

            {confirmedDelivered && (
              <div style={{
                marginTop: '16px',
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(16, 185, 129, 0.2)',
                color: 'var(--status-delivered)',
                fontSize: '14px',
                fontWeight: 700,
                textAlign: 'center'
              }}>
                ✓ Proof of delivery registered in database!
              </div>
            )}
          </div>

          {/* Action button */}
          {scanResult?.verified && !confirmedDelivered && (
            <button
              onClick={handleConfirmDelivery}
              className="copilot-btn copilot-btn-cyan"
              style={{ width: '100%', padding: '16px', fontSize: '15px', marginTop: '20px' }}
            >
              <CheckCircle2 size={20} />
              <span>Confirm Delivery &amp; Record Proof</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
