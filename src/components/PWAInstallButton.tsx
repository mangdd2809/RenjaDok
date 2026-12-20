import React, { useState } from 'react';
import { Check, Copy, MonitorDown, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  onInstalled?: () => void;
}

export function PWAInstallButton({ onInstalled }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isInIframe, promptInstall } = usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  if (isInstalled) return null;

  const appUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const handleClick = async () => {
    if (isInstallable) {
      const outcome = await promptInstall();
      if (outcome === 'accepted') {
        onInstalled?.();
        return;
      }
      if (outcome === 'dismissed') return;
    }
    setGuideOpen(true);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(appUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked in restricted context
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        title="Instal RenjaDok sebagai aplikasi desktop Windows"
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#1B365D] whitespace-nowrap shrink-0 transition-colors"
      >
        <MonitorDown className="h-3.5 w-3.5 text-[#1B365D]" />
        <span className="hidden sm:inline">Instal App</span>
      </button>

      {guideOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
          onClick={() => setGuideOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="RenjaDok"
                  className="h-10 w-10 rounded-xl border border-slate-200"
                />
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    {isIOS ? 'Instal RenjaDok di iPhone / iPad' : 'Instal RenjaDok di Windows'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Buka di jendela aplikasi sendiri & tetap dapat diakses offline
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Tutup panduan instalasi"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 px-5 py-4 text-xs text-slate-700">
              {isInIframe && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-amber-900">
                  <p className="font-medium">Buka di tab browser penuh terlebih dahulu</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-amber-800">
                    Jendela pratinjau membatasi tombol instal otomatis. Salin tautan di bawah lalu buka langsung di Microsoft Edge atau Google Chrome pada Windows.
                  </p>
                </div>
              )}

              {isIOS ? (
                <ol className="space-y-2.5">
                  <li className="flex gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EDF2F7] text-[11px] font-semibold text-[#1B365D]">
                      1
                    </span>
                    <span>
                      Buka tautan ini di browser <strong>Safari</strong>.
                    </span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EDF2F7] text-[11px] font-semibold text-[#1B365D]">
                      2
                    </span>
                    <span className="inline-flex flex-wrap items-center gap-1">
                      Ketuk tombol <strong>Bagikan</strong> <Share className="inline h-3.5 w-3.5" /> lalu pilih <strong>Tambahkan ke Layar Utama</strong>.
                    </span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EDF2F7] text-[11px] font-semibold text-[#1B365D]">
                      3
                    </span>
                    <span>Ketuk <strong>Tambah</strong> untuk memasang ikon RenjaDok.</span>
                  </li>
                </ol>
              ) : (
                <div className="space-y-3">
                  <div>
                    <p className="mb-1.5 font-semibold text-slate-900">
                      Microsoft Edge (Bawaan Windows)
                    </p>
                    <ol className="space-y-1.5 pl-4 text-slate-600 list-decimal">
                      <li>Klik ikon <strong>⋯</strong> di pojok kanan atas browser.</li>
                      <li>
                        Pilih <strong>Aplikasi</strong> → <strong>Instal situs ini sebagai aplikasi</strong>.
                      </li>
                      <li>
                        Klik <strong>Instal</strong>. Ikon RenjaDok langsung muncul di Desktop & Start Menu.
                      </li>
                    </ol>
                  </div>

                  <div className="border-t border-slate-100 pt-3">
                    <p className="mb-1.5 font-semibold text-slate-900">Google Chrome</p>
                    <ol className="space-y-1.5 pl-4 text-slate-600 list-decimal">
                      <li>
                        Klik ikon <strong>Instal</strong> di ujung kanan bilah alamat, atau menu <strong>⋮</strong>.
                      </li>
                      <li>
                        Pilih <strong>Transmisi, simpan, dan bagikan</strong> → <strong>Instal halaman sebagai aplikasi</strong>.
                      </li>
                      <li>
                        Klik <strong>Instal</strong> untuk membuka RenjaDok dalam jendela desktop terpisah.
                      </li>
                    </ol>
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                <p className="mb-1.5 text-[11px] font-medium text-slate-500">Alamat Aplikasi</p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={appUrl}
                    className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-[11px] text-slate-700"
                    onFocus={(e) => e.currentTarget.select()}
                  />
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B365D] px-3 py-1.5 text-[11px] font-medium text-white hover:bg-[#142947] whitespace-nowrap shrink-0"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Disalin' : 'Salin'}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-100 px-5 py-3">
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
