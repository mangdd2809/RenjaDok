/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  FileText,
  FileDown,
  FileSpreadsheet,
  Menu,
  X,
  Check,
  PenLine,
  Wand2,
} from 'lucide-react';
import { saveAs } from 'file-saver';
import { DEFAULT_RENJA_DOCUMENT } from './data/defaultRenja';
import { EditorSectionId, RenjaDocument, WorkspaceTab } from './types/renja';
import { sanitizeFilename, uid } from './utils/format';
import { AiAdaptSection } from './utils/aiAdapt';
import { copySourceFiles, deleteAllSourceFilesForScope } from './utils/sourceStore';
import { exportRenjaToPdf } from './utils/exportPdf';
import { exportRenjaToWord } from './utils/exportWord';
import { CoverEditor, PengesahanEditor, PrefaceEditor } from './components/editors/FrontMatterEditors';
import { Bab1Editor, Bab2Editor, Bab3Editor } from './components/editors/Bab123Editors';
import { Bab4Editor, Bab5Editor, Bab6Editor } from './components/editors/Bab456Editors';
import { LampiranAEditor, LampiranBEditor, LampiranCEditor } from './components/editors/LampiranEditors';
import { DocumentPreview } from './components/DocumentPreview';
import { SignaturesView } from './components/SignaturesView';
import { ArchiveView } from './components/ArchiveView';
import { AiAdaptModal } from './components/AiAdaptModal';
import { SourceGeneratorView } from './components/SourceGeneratorView';
import { InfographicsView } from './components/InfographicsView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

const STORAGE_KEY = 'renjadok_documents_v1';
const ACTIVE_KEY = 'renjadok_active_id_v1';

const SECTIONS: Array<{ id: EditorSectionId; group: string; label: string }> = [
  { id: 'cover', group: 'Bagian Awal', label: 'Sampul & Identitas (i)' },
  { id: 'pengesahan', group: 'Bagian Awal', label: 'Lembar Pengesahan (ii)' },
  { id: 'kata-pengantar', group: 'Bagian Awal', label: 'Kata Pengantar (iii)' },
  { id: 'bab1', group: 'Batang Tubuh', label: 'BAB I Pendahuluan' },
  { id: 'bab2', group: 'Batang Tubuh', label: 'BAB II Analisis SWOT' },
  { id: 'bab3', group: 'Batang Tubuh', label: 'BAB III Grand Strategy' },
  { id: 'bab4', group: 'Batang Tubuh', label: 'BAB IV Rencana Keuangan' },
  { id: 'bab5', group: 'Batang Tubuh', label: 'BAB V Analisis Risiko' },
  { id: 'bab6', group: 'Batang Tubuh', label: 'BAB VI Penutup' },
  { id: 'lampiran-a', group: 'Lampiran', label: 'A. Matriks Cascading' },
  { id: 'lampiran-b', group: 'Lampiran', label: 'B. Rincian PPAS per Unit' },
  { id: 'lampiran-c', group: 'Lampiran', label: 'C. Rekapitulasi RAB Usulan' },
];

const SECTION_GROUPS = ['Bagian Awal', 'Batang Tubuh', 'Lampiran'];

function loadInitialDocuments(): RenjaDocument[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as RenjaDocument[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore corrupted storage
  }
  return [DEFAULT_RENJA_DOCUMENT];
}

export default function App() {
  const [documents, setDocuments] = useState<RenjaDocument[]>(loadInitialDocuments);
  const [activeDocId, setActiveDocId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(ACTIVE_KEY);
      if (saved) return saved;
    } catch {
      // ignore
    }
    return loadInitialDocuments()[0].id;
  });
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(() => {
    const valid: WorkspaceTab[] = [
      'generate',
      'infographics',
      'preview',
      'editor',
      'signatures',
      'archive',
    ];
    try {
      const param = new URLSearchParams(window.location.search).get('tab') as WorkspaceTab | null;
      if (param && valid.includes(param)) return param;
    } catch {
      // ignore
    }
    return 'generate';
  });
  const [activeSection, setActiveSection] = useState<EditorSectionId>('cover');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [exporting, setExporting] = useState<'pdf' | 'docx' | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [aiModal, setAiModal] = useState<{
    open: boolean;
    mode: 'full' | 'section';
    section: AiAdaptSection;
  }>({ open: false, mode: 'full', section: 'bab1' });

  const exportRef = useRef<HTMLDivElement | null>(null);

  const activeDoc =
    documents.find((d) => d.id === activeDocId) || documents[0] || DEFAULT_RENJA_DOCUMENT;

  // Persist changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(documents));
    } catch {
      // quota exceeded fallback (e.g. huge uploaded images)
    }
  }, [documents]);

  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_KEY, activeDoc.id);
    } catch {
      // ignore
    }
  }, [activeDoc.id]);

  // Close export dropdown on outside click
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  };

  const updateActiveDoc = (updater: (prev: RenjaDocument) => RenjaDocument) => {
    setDocuments((prevDocs) =>
      prevDocs.map((d) =>
        d.id === activeDoc.id
          ? { ...updater(d), savedAt: new Date().toISOString() }
          : d
      )
    );
  };

  const handleExportPdf = async () => {
    setExportMenuOpen(false);
    setExporting('pdf');
    try {
      await exportRenjaToPdf(activeDoc);
      notify('Dokumen PDF berhasil diekspor.');
    } catch (err) {
      console.error(err);
      notify('Gagal mengekspor PDF. Periksa kembali gambar logo/tanda tangan.');
    } finally {
      setExporting(null);
    }
  };

  const handleExportWord = async () => {
    setExportMenuOpen(false);
    setExporting('docx');
    try {
      await exportRenjaToWord(activeDoc);
      notify('Dokumen Word (.docx) berhasil diekspor.');
    } catch (err) {
      console.error(err);
      notify('Gagal mengekspor Word (.docx).');
    } finally {
      setExporting(null);
    }
  };

  const handleExportJson = () => {
    setExportMenuOpen(false);
    const blob = new Blob([JSON.stringify(activeDoc, null, 2)], {
      type: 'application/json',
    });
    saveAs(
      blob,
      `Cadangan_Renja_${activeDoc.meta.fiscalYear}_${sanitizeFilename(activeDoc.meta.departmentName)}.json`
    );
    notify('Cadangan JSON berhasil diunduh.');
  };

  const handleCreateDoc = (doc: RenjaDocument) => {
    setDocuments((prev) => [doc, ...prev]);
    setActiveDocId(doc.id);
    setActiveTab('editor');
    setActiveSection('cover');
  };

  const handleDuplicateDoc = (doc: RenjaDocument) => {
    const copy: RenjaDocument = {
      ...JSON.parse(JSON.stringify(doc)),
      id: uid('renja'),
      savedAt: new Date().toISOString(),
    };
    copy.meta.departmentName = `${doc.meta.departmentName} (Salinan)`;
    setDocuments((prev) => [copy, ...prev]);
    void copySourceFiles(doc.id, copy.id);
    notify('Dokumen beserta file acuannya berhasil diduplikasi.');
  };

  const handleDeleteDoc = (id: string) => {
    if (documents.length <= 1) return;
    const next = documents.filter((d) => d.id !== id);
    setDocuments(next);
    if (activeDocId === id) {
      setActiveDocId(next[0].id);
    }
    void deleteAllSourceFilesForScope(id);
    notify('Draf dihapus dari arsip.');
  };

  const handleResetSample = () => {
    const fresh: RenjaDocument = {
      ...JSON.parse(JSON.stringify(DEFAULT_RENJA_DOCUMENT)),
      id: uid('renja'),
      savedAt: new Date().toISOString(),
    };
    setDocuments((prev) => [fresh, ...prev]);
    setActiveDocId(fresh.id);
    setActiveTab('editor');
    setActiveSection('cover');
    notify('Template contoh Departemen Kerumahtanggaan 2027 dimuat.');
  };

  const signedCount = activeDoc.meta.signers.filter((s) => !!s.signatureDataUrl).length;

  const renderActiveEditor = () => {
    switch (activeSection) {
      case 'cover':
        return <CoverEditor doc={activeDoc} onChange={updateActiveDoc} />;
      case 'pengesahan':
        return (
          <PengesahanEditor
            doc={activeDoc}
            onChange={updateActiveDoc}
            onOpenSignatures={() => setActiveTab('signatures')}
          />
        );
      case 'kata-pengantar':
        return <PrefaceEditor doc={activeDoc} onChange={updateActiveDoc} />;
      case 'bab1':
        return <Bab1Editor doc={activeDoc} onChange={updateActiveDoc} />;
      case 'bab2':
        return <Bab2Editor doc={activeDoc} onChange={updateActiveDoc} />;
      case 'bab3':
        return <Bab3Editor doc={activeDoc} onChange={updateActiveDoc} />;
      case 'bab4':
        return <Bab4Editor doc={activeDoc} onChange={updateActiveDoc} />;
      case 'bab5':
        return <Bab5Editor doc={activeDoc} onChange={updateActiveDoc} />;
      case 'bab6':
        return <Bab6Editor doc={activeDoc} onChange={updateActiveDoc} />;
      case 'lampiran-a':
        return <LampiranAEditor doc={activeDoc} onChange={updateActiveDoc} />;
      case 'lampiran-b':
        return <LampiranBEditor doc={activeDoc} onChange={updateActiveDoc} />;
      case 'lampiran-c':
        return <LampiranCEditor doc={activeDoc} onChange={updateActiveDoc} />;
    }
  };

  const currentIdx = SECTIONS.findIndex((s) => s.id === activeSection);
  const prevSection = currentIdx > 0 ? SECTIONS[currentIdx - 1] : null;
  const nextSection = currentIdx < SECTIONS.length - 1 ? SECTIONS[currentIdx + 1] : null;

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F7F9]">
      {/* Strictly clean 3-zone Top Navigation Bar */}
      <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between gap-8 border-b border-slate-200 bg-white px-5">
        {/* Zone 1: Single-line Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          {activeTab === 'editor' && (
            <button
              type="button"
              onClick={() => setMobileSidebarOpen((v) => !v)}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Toggle menu bagian"
            >
              {mobileSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveTab('generate')}
            className="text-lg font-bold tracking-tight text-[#1B365D] whitespace-nowrap shrink-0"
          >
            RenjaDok
          </button>
        </div>

        {/* Zone 2: concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-5 text-sm font-medium">
          {(
            [
              { id: 'generate', label: 'Buat Otomatis' },
              { id: 'infographics', label: 'Infografis' },
              { id: 'preview', label: 'Pratinjau' },
              { id: 'editor', label: 'Editor' },
              { id: 'signatures', label: 'Tanda Tangan' },
              { id: 'archive', label: 'Arsip' },
            ] as Array<{ id: WorkspaceTab; label: string }>
          ).map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative py-4 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-[#1B365D] font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute right-0 bottom-0 left-0 h-0.5 bg-[#1B365D]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Install PWA + Export dropdown */}
        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton
            onInstalled={() => notify('RenjaDok berhasil dipasang di perangkat Anda.')}
          />
          <div ref={exportRef} className="relative shrink-0">
          <button
            type="button"
            disabled={!!exporting}
            onClick={() => setExportMenuOpen((v) => !v)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1B365D] px-4 py-2 text-xs font-medium text-white hover:bg-[#142947] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <FileDown className="h-3.5 w-3.5" />
            {exporting === 'pdf'
              ? 'Membuat PDF...'
              : exporting === 'docx'
              ? 'Membuat Word...'
              : 'Ekspor Dokumen'}
            <ChevronDown className="h-3.5 w-3.5 opacity-80" />
          </button>

          {exportMenuOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg">
              <button
                type="button"
                onClick={handleExportPdf}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-xs text-slate-800 hover:bg-slate-50"
              >
                <FileText className="h-4 w-4 text-red-700" />
                <div>
                  <p className="font-semibold">Ekspor PDF (.pdf)</p>
                  <p className="text-[11px] text-slate-500">Vektor A4 · Daftar Isi otomatis</p>
                </div>
              </button>
              <button
                type="button"
                onClick={handleExportWord}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-xs text-slate-800 hover:bg-slate-50"
              >
                <FileSpreadsheet className="h-4 w-4 text-[#1B365D]" />
                <div>
                  <p className="font-semibold">Ekspor Word (.docx)</p>
                  <p className="text-[11px] text-slate-500">Tabel & format siap disunting</p>
                </div>
              </button>
              <div className="my-1 border-t border-slate-100" />
              <button
                type="button"
                onClick={handleExportJson}
                className="flex w-full items-center gap-3 px-4 py-2 text-left text-xs text-slate-600 hover:bg-slate-50"
              >
                <FileDown className="h-4 w-4 text-slate-400" />
                <span>Simpan Cadangan (.json)</span>
              </button>
            </div>
          )}
          </div>
        </div>
      </header>

      <OfflineIndicator />

      {/* Mobile Tab Bar */}
      <div className="no-print flex items-center border-b border-slate-200 bg-white px-2 md:hidden overflow-x-auto">
        {(
          [
            { id: 'generate', label: 'Buat Otomatis' },
            { id: 'infographics', label: 'Infografis' },
            { id: 'preview', label: 'Pratinjau' },
            { id: 'editor', label: 'Editor' },
            { id: 'signatures', label: 'Tanda Tangan' },
            { id: 'archive', label: 'Arsip' },
          ] as Array<{ id: WorkspaceTab; label: string }>
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id)}
            className={`px-3.5 py-2.5 text-xs font-medium whitespace-nowrap ${
              activeTab === item.id
                ? 'border-b-2 border-[#1B365D] text-[#1B365D]'
                : 'text-slate-600'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Main Workspace */}
      <main className="flex flex-1">
        {activeTab === 'generate' && (
          <div className="w-full">
            <SourceGeneratorView
              onGenerated={(newDoc) => {
                setDocuments((prev) => [newDoc, ...prev]);
                setActiveDocId(newDoc.id);
                setActiveTab('preview');
                window.scrollTo({ top: 0, behavior: 'smooth' });
                notify('Dokumen Renja berhasil dibuat dari dokumen acuan.');
              }}
              onOpenPreview={() => setActiveTab('preview')}
              onOpenEditor={() => setActiveTab('editor')}
            />
          </div>
        )}

        {activeTab === 'infographics' && (
          <div className="w-full">
            <InfographicsView
              document={activeDoc}
              onChange={updateActiveDoc}
              onNotify={notify}
            />
          </div>
        )}

        {activeTab === 'editor' && (
          <div className="flex w-full">
            {/* Desktop & Mobile Collapsible Section Navigator */}
            <aside
              className={`${
                mobileSidebarOpen ? 'fixed inset-y-14 left-0 z-20 block shadow-xl' : 'hidden'
              } w-64 shrink-0 border-r border-slate-200 bg-white lg:sticky lg:top-14 lg:block lg:h-[calc(100vh-3.5rem)] lg:overflow-y-auto`}
            >
              <div className="border-b border-slate-100 px-4 py-3.5">
                <p className="truncate text-xs font-semibold text-slate-900">
                  {activeDoc.meta.departmentName}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  TA {activeDoc.meta.fiscalYear} · {signedCount}/{activeDoc.meta.signers.length} TTD
                </p>
              </div>

              <div className="space-y-4 p-3">
                {SECTION_GROUPS.map((group) => (
                  <div key={group}>
                    <p className="mb-1.5 px-2.5 text-[11px] font-medium text-slate-400">
                      {group}
                    </p>
                    <div className="space-y-0.5">
                      {SECTIONS.filter((s) => s.group === group).map((sec) => {
                        const isActive = activeSection === sec.id;
                        return (
                          <button
                            key={sec.id}
                            type="button"
                            onClick={() => {
                              setActiveSection(sec.id);
                              setMobileSidebarOpen(false);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                              isActive
                                ? 'bg-[#EDF2F7] font-semibold text-[#1B365D]'
                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                            }`}
                          >
                            <span className="truncate">{sec.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                <div className="space-y-1 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      const adaptable: AiAdaptSection[] = [
                        'kata-pengantar',
                        'bab1',
                        'bab2',
                        'bab3',
                        'bab4',
                        'bab5',
                        'bab6',
                      ];
                      const sec = adaptable.includes(activeSection as AiAdaptSection)
                        ? (activeSection as AiAdaptSection)
                        : 'bab1';
                      setAiModal({ open: true, mode: 'full', section: sec });
                      setMobileSidebarOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg bg-[#EDF2F7] px-2.5 py-2 text-xs font-semibold text-[#1B365D] hover:bg-[#DCE6F2]"
                  >
                    <Wand2 className="h-3.5 w-3.5" />
                    Sesuaikan dengan AI
                  </button>
                  {(activeDoc.sourceFilesMeta?.length || 0) > 0 && (
                    <p className="px-2.5 text-[11px] text-slate-500">
                      {activeDoc.sourceFilesMeta?.length} file acuan tersimpan
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveTab('signatures')}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <PenLine className="h-3.5 w-3.5" />
                    Tanda Tangan Digital
                  </button>
                </div>
              </div>
            </aside>

            {/* Editor Content Area */}
            <div className="min-w-0 flex-1 px-5 py-7 md:px-8 lg:px-10">
              <div className="mx-auto max-w-4xl">
                {/* Contextual AI Action Strip */}
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
                  <p className="text-xs text-slate-600">
                    Ubah nama unit, sub-unit, atau tahun anggaran lalu biarkan AI menyesuaikan narasi, SWOT, IKU, dan analisis risiko secara otomatis.
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    {(
                      ['kata-pengantar', 'bab1', 'bab2', 'bab3', 'bab4', 'bab5', 'bab6'] as string[]
                    ).includes(activeSection) && (
                      <button
                        type="button"
                        onClick={() =>
                          setAiModal({
                            open: true,
                            mode: 'section',
                            section: activeSection as AiAdaptSection,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
                      >
                        <Wand2 className="h-3.5 w-3.5 text-[#1B365D]" />
                        Sesuaikan Bagian Ini
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setAiModal({ open: true, mode: 'full', section: 'bab1' })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B365D] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#142947] whitespace-nowrap"
                    >
                      <Wand2 className="h-3.5 w-3.5" />
                      Sesuaikan Semua Bab
                    </button>
                  </div>
                </div>

                {renderActiveEditor()}

                {/* Prev / Next Section Navigation */}
                <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5">
                  {prevSection ? (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSection(prevSection.id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Sebelumnya: {prevSection.label}
                    </button>
                  ) : (
                    <span />
                  )}

                  {nextSection ? (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSection(nextSection.id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="rounded-lg bg-[#1B365D] px-4 py-2 text-xs font-medium text-white hover:bg-[#142947]"
                    >
                      Berikutnya: {nextSection.label}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveTab('preview')}
                      className="rounded-lg bg-[#1B365D] px-4 py-2 text-xs font-medium text-white hover:bg-[#142947]"
                    >
                      Lihat Pratinjau Dokumen
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'preview' && (
          <div className="w-full">
            <DocumentPreview document={activeDoc} />
          </div>
        )}

        {activeTab === 'signatures' && (
          <div className="w-full">
            <SignaturesView document={activeDoc} onChange={updateActiveDoc} />
          </div>
        )}

        {activeTab === 'archive' && (
          <div className="w-full">
            <ArchiveView
              documents={documents}
              activeDocId={activeDoc.id}
              onSelect={(id) => {
                setActiveDocId(id);
                setActiveTab('editor');
                setActiveSection('cover');
              }}
              onCreate={handleCreateDoc}
              onDuplicate={handleDuplicateDoc}
              onDelete={handleDeleteDoc}
              onResetSample={handleResetSample}
              onNotify={notify}
            />
          </div>
        )}
      </main>

      {/* AI Adaptation Modal */}
      {aiModal.open && (
        <AiAdaptModal
          doc={activeDoc}
          defaultMode={aiModal.mode}
          defaultSection={aiModal.section}
          onPersistContext={(patch) =>
            updateActiveDoc((prev) => ({
              ...prev,
              ...patch,
            }))
          }
          onApply={(updated, msg) => {
            setDocuments((prev) => prev.map((d) => (d.id === activeDoc.id ? updated : d)));
            notify(msg);
          }}
          onClose={() => setAiModal((m) => ({ ...m, open: false }))}
        />
      )}

      {/* Transient Toast */}
      {toast && (
        <div className="no-print fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          <Check className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}
    </div>
  );
}
