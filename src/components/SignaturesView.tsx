import React, { useState } from 'react';
import { PenLine, Trash2, Plus, ShieldCheck, QrCode, FileCheck2 } from 'lucide-react';
import { RenjaDocument, SignerInfo } from '../types/renja';
import { formatDateTimeID, uid } from '../utils/format';
import { SignaturePadModal } from './SignaturePadModal';

interface SignaturesViewProps {
  document: RenjaDocument;
  onChange: (updater: (prev: RenjaDocument) => RenjaDocument) => void;
}

export const SignaturesView: React.FC<SignaturesViewProps> = ({ document: doc, onChange }) => {
  const [activeSignerId, setActiveSignerId] = useState<string | null>(null);
  const activeSigner = doc.meta.signers.find((s) => s.id === activeSignerId) || null;

  const updateSigner = (updated: SignerInfo) => {
    onChange((prev) => ({
      ...prev,
      meta: {
        ...prev.meta,
        signers: prev.meta.signers.map((s) => (s.id === updated.id ? updated : s)),
      },
    }));
  };

  const clearSignature = (signerId: string) => {
    onChange((prev) => ({
      ...prev,
      meta: {
        ...prev.meta,
        signers: prev.meta.signers.map((s) =>
          s.id === signerId
            ? { ...s, signatureDataUrl: null, signedAt: null, hashShort: null, qrDataUrl: null }
            : s
        ),
      },
    }));
  };

  const addSigner = () => {
    if (doc.meta.signers.length >= 3) return;
    const newSigner: SignerInfo = {
      id: uid('signer'),
      label: 'Menyetujui,',
      role: 'Bendahara / Pengurus Yayasan',
      name: 'Nama Pejabat',
      nip: '-',
      signatureDataUrl: null,
      signatureMethod: 'draw',
      signedAt: null,
      hashShort: null,
      qrDataUrl: null,
    };
    onChange((prev) => ({
      ...prev,
      meta: { ...prev.meta, signers: [...prev.meta.signers, newSigner] },
    }));
  };

  const removeSigner = (signerId: string) => {
    if (doc.meta.signers.length <= 1) return;
    onChange((prev) => ({
      ...prev,
      meta: { ...prev.meta, signers: prev.meta.signers.filter((s) => s.id !== signerId) },
    }));
  };

  const signedCount = doc.meta.signers.filter((s) => !!s.signatureDataUrl).length;

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Integrasi Tanda Tangan Digital
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Kelola penandatangan Lembar Pengesahan, bubuhkan tanda tangan elektronik, dan lampirkan QR verifikasi SHA-256 pada PDF maupun Word.
          </p>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">
            {signedCount} dari {doc.meta.signers.length} penandatangan telah mengesahkan dokumen · Tanggal dokumen: {doc.meta.city}, {doc.meta.documentDate}
          </p>
        </div>
        {doc.meta.signers.length < 3 && (
          <button
            type="button"
            onClick={addSigner}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Penandatangan
          </button>
        )}
      </div>

      {/* Display preferences */}
      <div className="mb-6 grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 md:grid-cols-3">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={doc.meta.showDigitalStamp}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                meta: { ...prev.meta, showDigitalStamp: e.target.checked },
              }))
            }
            className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#1B365D]"
          />
          <div>
            <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
              <QrCode className="h-3.5 w-3.5 text-slate-500" />
              Cap & QR Verifikasi
            </span>
            <span className="mt-0.5 block text-xs text-slate-500">
              Sertakan kode QR & sidik SHA-256 di samping tanda tangan
            </span>
          </div>
        </label>

        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={doc.meta.showSignatureInPreface}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                meta: { ...prev.meta, showSignatureInPreface: e.target.checked },
              }))
            }
            className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#1B365D]"
          />
          <div>
            <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
              <FileCheck2 className="h-3.5 w-3.5 text-slate-500" />
              Tanda Tangan di Kata Pengantar
            </span>
            <span className="mt-0.5 block text-xs text-slate-500">
              Otomatis tempelkan tanda tangan penyusun di halaman iii
            </span>
          </div>
        </label>

        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={doc.meta.showSignatureInClosing}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                meta: { ...prev.meta, showSignatureInClosing: e.target.checked },
              }))
            }
            className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#1B365D]"
          />
          <div>
            <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
              <ShieldCheck className="h-3.5 w-3.5 text-slate-500" />
              Tanda Tangan di Penutup
            </span>
            <span className="mt-0.5 block text-xs text-slate-500">
              Otomatis tempelkan tanda tangan penyusun di BAB VI
            </span>
          </div>
        </label>
      </div>

      {/* Signer Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {doc.meta.signers.map((signer, idx) => (
          <div
            key={signer.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
          >
            <div>
              <div className="mb-4 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  Penandatangan {idx + 1} · {signer.signatureDataUrl ? 'Sudah Ditandatangani' : 'Menunggu Tanda Tangan'}
                </span>
                {doc.meta.signers.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSigner(signer.id)}
                    className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    title="Hapus penandatangan"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Keterangan
                  </label>
                  <input
                    type="text"
                    value={signer.label}
                    onChange={(e) =>
                      updateSigner({ ...signer, label: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-900 focus:border-[#1B365D] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Jabatan
                  </label>
                  <input
                    type="text"
                    value={signer.role}
                    onChange={(e) =>
                      updateSigner({ ...signer, role: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-900 focus:border-[#1B365D] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Nama Lengkap & Gelar
                  </label>
                  <input
                    type="text"
                    value={signer.name}
                    onChange={(e) =>
                      updateSigner({ ...signer, name: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-900 focus:border-[#1B365D] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    NIP / Nomor Induk
                  </label>
                  <input
                    type="text"
                    value={signer.nip}
                    onChange={(e) =>
                      updateSigner({ ...signer, nip: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5 font-mono text-sm text-slate-900 focus:border-[#1B365D] focus:outline-none"
                  />
                </div>
              </div>

              {/* Signature Preview Area */}
              <div className="mt-5 flex min-h-[124px] items-center justify-center gap-4 rounded-lg border border-dashed border-slate-300 bg-[#FAFBFC] p-4">
                {signer.signatureDataUrl ? (
                  <>
                    <img
                      src={signer.signatureDataUrl}
                      alt={`Tanda tangan ${signer.name}`}
                      className="max-h-20 max-w-[65%] object-contain"
                    />
                    {doc.meta.showDigitalStamp && signer.qrDataUrl && (
                      <div className="flex flex-col items-center border-l border-slate-200 pl-4">
                        <img
                          src={signer.qrDataUrl}
                          alt="Kode QR verifikasi"
                          className="h-16 w-16"
                        />
                        <span className="mt-1 font-mono text-[10px] text-slate-500">
                          {signer.hashShort?.slice(0, 10)}
                        </span>
                      </div>
                    )}
                  </>
                ) : (
                  <span className="text-xs text-slate-400">
                    Belum ada tanda tangan yang dibubuhkan
                  </span>
                )}
              </div>

              {signer.signedAt && (
                <p className="mt-2.5 text-xs text-emerald-700 tabular-nums">
                  Disahkan secara digital pada {formatDateTimeID(signer.signedAt)} · SHA-256: {signer.hashShort}
                </p>
              )}
            </div>

            <div className="mt-5 flex items-center gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setActiveSignerId(signer.id)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#1B365D] px-4 py-2 text-xs font-medium text-white hover:bg-[#142947] whitespace-nowrap"
              >
                <PenLine className="h-3.5 w-3.5" />
                {signer.signatureDataUrl ? 'Ubah Tanda Tangan' : 'Tanda Tangani Sekarang'}
              </button>
              {signer.signatureDataUrl && (
                <button
                  type="button"
                  onClick={() => clearSignature(signer.id)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-red-600 whitespace-nowrap"
                >
                  Hapus
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {activeSigner && (
        <SignaturePadModal
          signer={activeSigner}
          document={doc}
          onSave={updateSigner}
          onClose={() => setActiveSignerId(null)}
        />
      )}
    </div>
  );
};
