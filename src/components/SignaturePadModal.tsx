import React, { useEffect, useRef, useState } from 'react';
import { PenLine, Upload, Type, X, RotateCcw, Check } from 'lucide-react';
import QRCode from 'qrcode';
import { RenjaDocument, SignatureMethod, SignerInfo } from '../types/renja';
import { computeDocumentDigest } from '../utils/format';

interface SignaturePadModalProps {
  signer: SignerInfo;
  document: RenjaDocument;
  onSave: (updated: SignerInfo) => void;
  onClose: () => void;
}

const INK_COLORS = [
  { label: 'Hitam', value: '#111827' },
  { label: 'Navy', value: '#1B365D' },
  { label: 'Biru Tinta', value: '#1D4ED8' },
];

export const SignaturePadModal: React.FC<SignaturePadModalProps> = ({
  signer,
  document: doc,
  onSave,
  onClose,
}) => {
  const [method, setMethod] = useState<SignatureMethod>(signer.signatureMethod || 'draw');
  const [inkColor, setInkColor] = useState('#111827');
  const [typedName, setTypedName] = useState(signer.name || '');
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(
    signer.signatureMethod === 'upload' ? signer.signatureDataUrl : null
  );
  const [hasDrawn, setHasDrawn] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  // Initialize blank transparent high-DPI canvas when switching to draw mode
  useEffect(() => {
    if (method !== 'draw') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 2;
    const width = 560;
    const height = 200;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = '100%';
    canvas.style.height = '200px';
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = inkColor;
    }
    setHasDrawn(false);
  }, [method]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.strokeStyle = inkColor;
    }
  }, [inkColor]);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = 560 / rect.width;
    const scaleY = 200 / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getPointerPos(e);
    lastPointRef.current = pt;
    setIsDrawing(true);
    setErrorMsg(null);
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.strokeStyle = inkColor;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 1.1, 0, Math.PI * 2);
      ctx.fillStyle = inkColor;
      ctx.fill();
    }
    setHasDrawn(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const last = lastPointRef.current;
    if (!canvas || !ctx || !last) return;
    const pt = getPointerPos(e);
    const midX = (last.x + pt.x) / 2;
    const midY = (last.y + pt.y) / 2;
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.quadraticCurveTo(last.x, last.y, midX, midY);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPointRef.current = pt;
    setHasDrawn(true);
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
    lastPointRef.current = null;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setHasDrawn(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Pilih file gambar PNG atau JPG.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setErrorMsg('Ukuran gambar maksimal 3 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedUrl(String(reader.result));
      setErrorMsg(null);
    };
    reader.readAsDataURL(file);
  };

  const renderTypedSignatureDataUrl = (): string => {
    const canvas = window.document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 280;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = inkColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const text = typedName.trim() || signer.name;
    let fontSize = 112;
    ctx.font = `${fontSize}px "Great Vibes", "Brush Script MT", cursive`;
    while (ctx.measureText(text).width > 820 && fontSize > 48) {
      fontSize -= 6;
      ctx.font = `${fontSize}px "Great Vibes", "Brush Script MT", cursive`;
    }
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 8);
    return canvas.toDataURL('image/png');
  };

  const handleSave = async () => {
    setErrorMsg(null);
    let dataUrl: string | null = null;

    if (method === 'draw') {
      if (!hasDrawn || !canvasRef.current) {
        setErrorMsg('Silakan gambar tanda tangan terlebih dahulu.');
        return;
      }
      dataUrl = canvasRef.current.toDataURL('image/png');
    } else if (method === 'upload') {
      if (!uploadedUrl) {
        setErrorMsg('Silakan unggah gambar tanda tangan terlebih dahulu.');
        return;
      }
      dataUrl = uploadedUrl;
    } else {
      if (!typedName.trim()) {
        setErrorMsg('Masukkan nama untuk tanda tangan kaligrafi.');
        return;
      }
      dataUrl = renderTypedSignatureDataUrl();
    }

    setSaving(true);
    try {
      const signedAt = new Date().toISOString();
      const digest = await computeDocumentDigest(doc);
      const hashShort = digest.slice(0, 16);
      const qrPayload = [
        `VERIFIKASI TANDA TANGAN DIGITAL`,
        `Dokumen: ${doc.meta.title} ${doc.meta.fiscalYear}`,
        `Unit: ${doc.meta.departmentName}`,
        `Instansi: ${doc.meta.organizationName}`,
        `Penandatangan: ${signer.name}`,
        `Jabatan: ${signer.role}`,
        `NIP: ${signer.nip || '-'}`,
        `Waktu: ${new Date(signedAt).toLocaleString('id-ID')}`,
        `SHA-256: ${hashShort}`,
      ].join('\n');

      const qrDataUrl = await QRCode.toDataURL(qrPayload, {
        width: 240,
        margin: 1,
        color: { dark: '#0F172A', light: '#FFFFFF' },
      });

      onSave({
        ...signer,
        signatureDataUrl: dataUrl,
        signatureMethod: method,
        signedAt,
        hashShort,
        qrDataUrl,
      });
      onClose();
    } catch {
      setErrorMsg('Gagal memproses tanda tangan digital. Silakan coba lagi.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-2xl rounded-xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Bubuhkan Tanda Tangan Digital
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {signer.name} · {signer.role}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Tutup"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {/* Method tabs */}
          <div className="mb-5 flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMethod('draw');
                setErrorMsg(null);
              }}
              className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                method === 'draw'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PenLine className="h-3.5 w-3.5" />
              Gambar Langsung
            </button>
            <button
              type="button"
              onClick={() => {
                setMethod('upload');
                setErrorMsg(null);
              }}
              className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                method === 'upload'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Upload className="h-3.5 w-3.5" />
              Unggah Gambar
            </button>
            <button
              type="button"
              onClick={() => {
                setMethod('type');
                setErrorMsg(null);
              }}
              className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                method === 'type'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Type className="h-3.5 w-3.5" />
              Ketik Nama
            </button>
          </div>

          {/* Ink Color Picker */}
          {method !== 'upload' && (
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-xs text-slate-600">
                <span>Warna tinta:</span>
                {INK_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setInkColor(c.value)}
                    className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition-colors ${
                      inkColor === c.value
                        ? 'border-slate-900 bg-slate-50 font-medium text-slate-900'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: c.value }}
                    />
                    {c.label}
                  </button>
                ))}
              </div>
              {method === 'draw' && (
                <button
                  type="button"
                  onClick={clearCanvas}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Bersihkan
                </button>
              )}
            </div>
          )}

          {/* Panel content */}
          {method === 'draw' && (
            <div className="relative overflow-hidden rounded-lg border border-dashed border-slate-300 bg-[#FAFBFC]">
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                className="block w-full cursor-crosshair touch-none"
                style={{ height: '200px' }}
              />
              {!hasDrawn && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-slate-400">
                  Tanda tangani di area ini dengan mouse atau layar sentuh
                </div>
              )}
            </div>
          )}

          {method === 'upload' && (
            <div className="rounded-lg border border-dashed border-slate-300 bg-[#FAFBFC] p-6 text-center">
              {uploadedUrl ? (
                <div className="flex flex-col items-center gap-3">
                  <img
                    src={uploadedUrl}
                    alt="Pratinjau tanda tangan"
                    className="max-h-36 object-contain"
                  />
                  <label className="cursor-pointer text-xs font-medium text-[#1B365D] hover:underline">
                    Ganti file gambar
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              ) : (
                <label className="flex cursor-pointer flex-col items-center gap-2">
                  <Upload className="h-8 w-8 text-slate-400" />
                  <span className="text-sm font-medium text-slate-700">
                    Pilih file tanda tangan (PNG transparan disarankan)
                  </span>
                  <span className="text-xs text-slate-500">
                    Format PNG, JPG, atau WEBP · Maks. 3 MB
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          )}

          {method === 'type' && (
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Nama untuk dirender sebagai tanda tangan
                </label>
                <input
                  type="text"
                  value={typedName}
                  onChange={(e) => setTypedName(e.target.value)}
                  placeholder="Contoh: Dicky Sandy Kadam"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#1B365D] focus:outline-none focus:ring-1 focus:ring-[#1B365D]"
                />
              </div>
              <div className="flex h-36 items-center justify-center rounded-lg border border-slate-200 bg-[#FAFBFC] px-6">
                <span
                  style={{
                    fontFamily: '"Great Vibes", cursive',
                    color: inkColor,
                    fontSize: '48px',
                    lineHeight: 1.2,
                  }}
                >
                  {typedName.trim() || signer.name}
                </span>
              </div>
            </div>
          )}

          <p className="mt-4 text-xs text-slate-500">
            Saat disimpan, sistem membuat kode verifikasi QR dan sidik SHA-256 otomatis untuk dilampirkan pada Lembar Pengesahan di ekspor PDF maupun Word.
          </p>

          {errorMsg && (
            <p className="mt-3 text-xs font-medium text-red-600">{errorMsg}</p>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1B365D] px-4 py-2 text-xs font-medium text-white hover:bg-[#142947] disabled:opacity-60 whitespace-nowrap"
          >
            <Check className="h-3.5 w-3.5" />
            {saving ? 'Menyimpan...' : 'Simpan & Sahkan Digital'}
          </button>
        </div>
      </div>
    </div>
  );
};
