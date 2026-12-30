import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { redeemVoucher } from '../../../api/customerApi';
import { useAuth } from '../../../context/AuthContext';
import Alert from '../../Common/Alert';
import Field from '../../Common/Field';
import { apiError, money } from '../../../utils/format';
import qrIcon from '../../../assets/icons/icon-qr.svg';

const CODE_RE = /^[A-Z0-9]{10}$/;
const SCANNER_ID = 'qr-reader';

// A QR code may hold just the code, a URL or JSON – pull out the 10-character code
const extractCode = (text) => {
  const upper = String(text || '').toUpperCase();
  try {
    const json = JSON.parse(text);
    const v = json.voucherCode || json.code || json.voucher;
    if (v) return String(v).toUpperCase().trim();
  } catch { /* not JSON */ }
  const match = upper.match(/\b[A-Z0-9]{10}\b/);
  return match ? match[0] : upper.trim();
};

const friendlyError = (msg) => {
  if (/already|redeemed|used/i.test(msg)) return 'This voucher has already been redeemed.';
  if (/not found|invalid|does not exist|unknown/i.test(msg)) return 'Voucher not found. Check the code and try again.';
  return msg;
};

export default function TopUp() {
  const { refreshUser } = useAuth();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [scanInfo, setScanInfo] = useState('');
  const [scanError, setScanError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [scanning, setScanning] = useState(false);
  const scannerRef = useRef(null);
  const fileRef = useRef(null);

  const getScanner = () => {
    if (!scannerRef.current) scannerRef.current = new Html5Qrcode(SCANNER_ID, { verbose: false });
    return scannerRef.current;
  };

  const stopCamera = async () => {
    const s = scannerRef.current;
    if (s && s.isScanning) {
      try { await s.stop(); } catch { /* already stopped */ }
    }
    setScanning(false);
  };

  // Stop the camera when leaving the page
  useEffect(() => () => {
    const s = scannerRef.current;
    if (s && s.isScanning) s.stop().catch(() => {});
  }, []);

  const onScanned = (text) => {
    const found = extractCode(text);
    setCode(found);
    setError('');
    setSuccess('');
    setScanInfo(`QR code read: ${found}. Press "Redeem voucher" to add the credit.`);
  };

  const startCamera = async () => {
    setScanError('');
    setScanInfo('');
    if (scanning) { await stopCamera(); return; }
    try {
      setScanning(true);
      await getScanner().start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 200, height: 200 } },
        async (text) => { await stopCamera(); onScanned(text); },
        () => {},
      );
    } catch {
      setScanning(false);
      setScanError('Could not start the camera. Allow camera access, or upload a photo of the QR code instead.');
    }
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setScanError('');
    setScanInfo('');
    await stopCamera();
    try {
      const text = await getScanner().scanFile(file, false);
      onScanned(text);
    } catch {
      setScanError('No QR code found in that image. Try a clearer photo or type the code.');
    }
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setError('');
    setSuccess('');
    const value = code.trim().toUpperCase();
    if (!value) { setError('Please enter your voucher code.'); return; }
    if (!CODE_RE.test(value)) { setError('Voucher codes are 10 letters and numbers, e.g. ABCDE12345.'); return; }

    setSubmitting(true);
    try {
      const res = await redeemVoucher(value);
      setSuccess(`Voucher redeemed – ${money(res?.amount ?? 200)} added to your credit.`);
      setCode('');
      setScanInfo('');
      refreshUser();
    } catch (err) {
      setError(friendlyError(apiError(err)));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid-2">
      <form className="card" onSubmit={handleSubmit} noValidate>
        <h2 className="h2">Enter your voucher code</h2>
        <p className="muted">
          Energy Support Scheme Vouchers (ESSV) add £200 credit. Type the 10-character code or scan the QR code on
          the voucher.
        </p>
        <Alert type="success">{success}</Alert>
        <Field
          label="Voucher code" id="voucherCode" maxLength={10} autoComplete="off" spellCheck={false}
          value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setError(''); }}
          error={error}
          style={{ textTransform: 'uppercase', letterSpacing: '0.04em' }}
        />
        <div>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Redeeming…' : 'Redeem voucher'}
          </button>
        </div>
      </form>

      <section className="card">
        <h2 className="h2">Scan the QR code</h2>
        <div className="qr-box">
          {!scanning && (
            <>
              <img className="qr-icon" src={qrIcon} alt="" width="72" height="72" />
              <p className="muted">Camera preview</p>
            </>
          )}
          <div id={SCANNER_ID} className={`qr-reader ${scanning ? '' : 'hidden'}`} />
        </div>
        <Alert type="info">{scanInfo}</Alert>
        <Alert type="error">{scanError}</Alert>
        <div className="btn-row">
          <button type="button" className="btn btn-secondary" onClick={startCamera}>
            {scanning ? 'Stop camera' : 'Scan with camera'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => fileRef.current?.click()}>
            Upload QR image
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
        </div>
      </section>
    </div>
  );
}
