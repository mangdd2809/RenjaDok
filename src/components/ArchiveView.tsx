import React, { useState } from 'react';
import { FilePlus2, Copy, Trash2, Upload, Download, RotateCcw, FolderOpen } from 'lucide-react';
import { saveAs } from 'file-saver';
import { RenjaDocument } from '../types/renja';
import { formatDateTimeID, formatRupiah, sanitizeFilename, uid } from '../utils/format';
import { NewTemplateModal } from './NewTemplateModal';

interface ArchiveViewProps {
  documents: RenjaDocument[];
  activeDocId: string;
  onSelect: (id: string) => void;
  onCreate: (doc: RenjaDocument) => void;
  onDuplicate: (doc: RenjaDocument) => void;
  onDelete: (id: string) => void;
  onResetSample: () => void;
  onNotify: (msg: string) => void;
}

export const ArchiveView: React.FC<ArchiveViewProps> = ({
  documents,
  activeDocId,
  onSelect,
  onCreate,
  onDuplicate,
  onDelete,
  onResetSample,
  onNotify,
}) => {
  const [showNewModal, setShowNewModal] = useState(false);

  const handleExportJson = (doc: RenjaDocument) => {
    const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
    saveAs(blob, `Cadangan_Renja_${doc.meta.fiscalYear}_${sanitizeFilename(doc.meta.departmentName)}.json`);
    onNotify('Cadangan JSON berhasil diunduh.');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as RenjaDocument;
        if (!parsed.meta || !parsed.bab1 || !parsed.bab4) {
          onNotify('Format file JSON tidak dikenali sebagai dokumen Renja.');
          return;
        }
        onCreate({ ...parsed, id: uid('renja'), savedAt: new Date().toISOString() });
        onNotify('Dokumen Renja berhasil diimpor.');
      } catch {
        onNotify('Gagal membaca file JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Arsip & Template Dokumen
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Simpan banyak draf Rencana Kerja lintas unit dan tahun anggaran secara otomatis di peramban Anda.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap">
            <Upload className="h-3.5 w-3.5" />
            Impor JSON
            <input
              type="file"
              accept="application/json"
              onChange={handleImportJson}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={onResetSample}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Muat Template Contoh
          </button>
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1B365D] px-4 py-2 text-xs font-medium text-white hover:bg-[#142947] whitespace-nowrap"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            Buat Renja Baru
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {documents.map((doc) => {
          const isActive = doc.id === activeDocId;
          const totalPpas = doc.bab4.unitBudgets.reduce((s, u) => s + (u.ppasAmount || 0), 0);
          const signedCount = doc.meta.signers.filter((s) => !!s.signatureDataUrl).length;
          return (
            <div
              key={doc.id}
              className={`flex flex-col justify-between rounded-xl border bg-white p-5 transition-colors ${
                isActive ? 'border-[#1B365D] ring-1 ring-[#1B365D]/15' : 'border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500">
                      Tahun Anggaran {doc.meta.fiscalYear} · {isActive ? 'Sedang Dibuka' : 'Tersimpan'}
                    </p>
                    <h3 className="mt-1 text-base font-semibold text-slate-900">
                      {doc.meta.departmentName}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-600">{doc.meta.organizationName}</p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-xs">
                  <div>
                    <span className="block text-slate-500">Total Pagu PPAS</span>
                    <span className="font-mono font-medium text-slate-900 tabular-nums">
                      {formatRupiah(totalPpas)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-slate-500">Tanda Tangan Digital</span>
                    <span className="font-medium text-slate-900 tabular-nums">
                      {signedCount}/{doc.meta.signers.length} Pengesahan
                    </span>
                  </div>
                </div>
                <p className="mt-2.5 text-[11px] text-slate-400">
                  Terakhir disimpan: {formatDateTimeID(doc.savedAt)}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => onSelect(doc.id)}
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                    isActive
                      ? 'bg-slate-100 text-slate-800'
                      : 'bg-[#1B365D] text-white hover:bg-[#142947]'
                  }`}
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  {isActive ? 'Lanjut Edit' : 'Buka Draf'}
                </button>
                <button
                  type="button"
                  onClick={() => onDuplicate(doc)}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                  title="Duplikasi dokumen"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleExportJson(doc)}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                  title="Unduh cadangan JSON"
                >
                  <Download className="h-3.5 w-3.5" />
                </button>
                {documents.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDelete(doc.id)}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                    title="Hapus dokumen"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showNewModal && (
        <NewTemplateModal
          onCreate={(d) => {
            onCreate(d);
            onNotify(`Draf Renja "${d.meta.departmentName}" berhasil dibuat.`);
          }}
          onClose={() => setShowNewModal(false)}
        />
      )}
    </div>
  );
};
