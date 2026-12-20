import React, { useEffect, useState } from 'react';
import {
  Upload,
  FileText,
  Trash2,
  Wand2,
  Loader2,
  AlertCircle,
  Eye,
  BookOpen,
  Calculator,
  Target,
  Paperclip,
  SearchCheck,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import {
  ClarificationAnswer,
  GapAnalysisResult,
  RenjaDocument,
} from '../types/renja';
import {
  analyzeSourceGaps,
  generateRenjaFromSourceFiles,
  ParsedSourceFile,
  parseUploadedSourceFile,
  SourceSlot,
} from '../utils/parseSourceFile';
import { buildInstantCanvasInfographic } from '../utils/infographicCanvas';
import {
  clearGeneratorDraft,
  GENERATOR_DRAFT_KEY,
  loadGeneratorDraft,
  loadSourceFiles,
  saveGeneratorDraft,
  saveSourceFiles,
  toSourceFileMeta,
} from '../utils/sourceStore';

interface SourceGeneratorViewProps {
  onGenerated: (doc: RenjaDocument) => void;
  onOpenPreview: () => void;
  onOpenEditor: () => void;
}

const SLOTS: Array<{
  id: SourceSlot;
  number: string;
  title: string;
  description: string;
  hint: string;
  accept: string;
  multiple: boolean;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'renstra',
    number: '01',
    title: 'Dokumen Renstra Yayasan / Perusahaan',
    description:
      'Menjadi acuan visi, misi, sasaran strategis, milestone tahunan, dan latar belakang.',
    hint: 'PDF, Word (.docx), Excel, Gambar, atau TXT',
    accept: '.pdf,.docx,.xlsx,.xls,.csv,.ods,.png,.jpg,.jpeg,.webp,.txt,.md',
    multiple: true,
    icon: BookOpen,
  },
  {
    id: 'rab',
    number: '02',
    title: 'Dokumen RAB & Pagu Anggaran (PPAS)',
    description:
      'Menjadi acuan angka pagu, rincian pos per unit, sebaran kategori, serta Lampiran B & C.',
    hint: 'Excel (.xlsx/.xls/.csv), PDF, Word, atau Gambar',
    accept: '.xlsx,.xls,.csv,.ods,.pdf,.docx,.png,.jpg,.jpeg,.webp,.txt',
    multiple: true,
    icon: Calculator,
  },
  {
    id: 'iku',
    number: '03',
    title: 'Dokumen IKU & Target IKU',
    description:
      'Menjadi acuan kode IKU, target tahun sebelumnya & berjalan, PIC, serta Matriks Cascading.',
    hint: 'Excel (.xlsx/.xls/.csv), PDF, Word, atau Gambar',
    accept: '.xlsx,.xls,.csv,.ods,.pdf,.docx,.png,.jpg,.jpeg,.webp,.txt',
    multiple: true,
    icon: Target,
  },
  {
    id: 'tambahan',
    number: '04',
    title: 'Dokumen Tambahan Lainnya',
    description:
      'Laporan evaluasi tahun lalu, SK Pengurus, SOP, profil unit, atau notulen rapat (opsional).',
    hint: 'Bisa unggah beberapa file sekaligus',
    accept: '.pdf,.docx,.xlsx,.xls,.csv,.ods,.png,.jpg,.jpeg,.webp,.txt,.md,.json',
    multiple: true,
    icon: Paperclip,
  },
];

const GENERATION_STEPS = [
  'Membaca dan mengekstrak seluruh dokumen acuan...',
  'Menyelaraskan Renstra, RAB/PPAS, IKU, dan klarifikasi Anda...',
  'Menyusun Kata Pengantar, BAB I–VI, SWOT, dan analisis risiko...',
  'Membuat infografis Canvas & merapikan tabel Lampiran A–C...',
];

export const SourceGeneratorView: React.FC<SourceGeneratorViewProps> = ({
  onGenerated,
  onOpenPreview,
  onOpenEditor,
}) => {
  const [files, setFiles] = useState<ParsedSourceFile[]>([]);
  const [notes, setNotes] = useState('');
  const [dragOverSlot, setDragOverSlot] = useState<SourceSlot | null>(null);
  const [parsingSlot, setParsingSlot] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [gapAnalysis, setGapAnalysis] = useState<GapAnalysisResult | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [includeInfographics, setIncludeInfographics] = useState(true);
  const [attachedByQuestion, setAttachedByQuestion] = useState<Record<string, string[]>>({});
  const [hydrated, setHydrated] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  // Restore saved files, notes, gap analysis, and clarification answers on mount
  useEffect(() => {
    let active = true;
    const restore = async () => {
      const [savedFiles, savedDraft] = await Promise.all([
        loadSourceFiles(GENERATOR_DRAFT_KEY),
        loadGeneratorDraft(),
      ]);
      if (!active) return;
      if (savedFiles.length > 0) setFiles(savedFiles);
      if (savedDraft) {
        setNotes(savedDraft.notes || '');
        setGapAnalysis(savedDraft.gapAnalysis || null);
        setAnswers(savedDraft.answers || {});
        setAttachedByQuestion(savedDraft.attachedByQuestion || {});
        if (typeof savedDraft.includeInfographics === 'boolean') {
          setIncludeInfographics(savedDraft.includeInfographics);
        }
      }
      setHydrated(true);
    };
    void restore();
    return () => {
      active = false;
    };
  }, []);

  // Auto-persist uploaded files whenever changed after hydration
  useEffect(() => {
    if (!hydrated) return;
    void saveSourceFiles(GENERATOR_DRAFT_KEY, files);
  }, [files, hydrated]);

  // Auto-persist notes, gap analysis, answers, and options whenever changed
  useEffect(() => {
    if (!hydrated) return;
    void saveGeneratorDraft({
      notes,
      gapAnalysis,
      answers,
      attachedByQuestion,
      includeInfographics,
      updatedAt: new Date().toISOString(),
    });
  }, [notes, gapAnalysis, answers, attachedByQuestion, includeInfographics, hydrated]);

  const handleResetAllDrafts = async () => {
    await clearGeneratorDraft();
    setFiles([]);
    setNotes('');
    setGapAnalysis(null);
    setAnswers({});
    setAttachedByQuestion({});
    setIncludeInfographics(true);
    setConfirmClear(false);
    setErrorMsg(null);
  };

  const handleFilesAdded = async (
    slot: SourceSlot,
    fileList: FileList | null,
    questionId?: string
  ) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);
    setParsingSlot(questionId || slot);
    try {
      const parsedBatch: ParsedSourceFile[] = [];
      for (const file of Array.from(fileList)) {
        const parsed = await parseUploadedSourceFile(file, slot);
        parsedBatch.push(parsed);
      }
      setFiles((prev) => [...prev, ...parsedBatch]);
      if (questionId) {
        setAttachedByQuestion((prev) => ({
          ...prev,
          [questionId]: [...(prev[questionId] || []), ...parsedBatch.map((p) => p.name)],
        }));
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal membaca file yang diunggah.'
      );
    } finally {
      setParsingSlot(null);
    }
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleAnalyzeGaps = async () => {
    if (files.length === 0) {
      setErrorMsg(
        'Unggah minimal satu dokumen acuan terlebih dahulu sebelum memeriksa kelengkapan.'
      );
      return;
    }

    setErrorMsg(null);
    setIsAnalyzing(true);
    try {
      const result = await analyzeSourceGaps(files, notes);
      setGapAnalysis(result);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Gagal memeriksa kelengkapan dokumen.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerate = async (skipClarifications = false) => {
    if (files.length === 0) {
      setErrorMsg(
        'Unggah minimal satu dokumen acuan (Renstra, RAB, IKU, atau dokumen pendukung).'
      );
      return;
    }

    setErrorMsg(null);
    setIsGenerating(true);
    setStepIdx(0);

    const timer = window.setInterval(() => {
      setStepIdx((cur) => (cur < GENERATION_STEPS.length - 1 ? cur + 1 : cur));
    }, 4500);

    try {
      const clarifications: ClarificationAnswer[] =
        !skipClarifications && gapAnalysis
          ? gapAnalysis.questions
              .filter((q) => (answers[q.id] || '').trim().length > 0)
              .map((q) => ({
                questionId: q.id,
                question: q.title,
                answer: answers[q.id].trim(),
              }))
          : [];

      const generated = await generateRenjaFromSourceFiles(files, notes, clarifications);

      if (includeInfographics) {
        try {
          const [strategyMap, budgetOverview, unitScope] = await Promise.all([
            buildInstantCanvasInfographic(generated, 'strategy-map', 'bab3'),
            buildInstantCanvasInfographic(generated, 'budget-overview', 'bab4'),
            buildInstantCanvasInfographic(generated, 'unit-scope', 'bab1'),
          ]);
          generated.infographics = [unitScope, strategyMap, budgetOverview];
        } catch {
          generated.infographics = [];
        }
      }

      // Attach all provided context & persist original files under the new document ID
      // so nothing is ever lost during subsequent editing or AI chat adjustments.
      generated.sourceNotes = notes.trim();
      generated.sourceFilesMeta = files.map(toSourceFileMeta);
      generated.gapAnalysis = gapAnalysis;
      generated.clarifications = clarifications;
      await saveSourceFiles(generated.id, files);

      onGenerated(generated);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Gagal membuat dokumen Renja dari bahan yang diunggah.'
      );
    } finally {
      window.clearInterval(timer);
      setIsGenerating(false);
    }
  };

  const totalSizeMb = (
    files.reduce((s, f) => s + f.sizeBytes, 0) /
    (1024 * 1024)
  ).toFixed(1);

  const busy = isAnalyzing || isGenerating;

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      {/* Editorial Intro */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Buat Renja dari Dokumen Acuan
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Unggah Renstra, RAB, IKU beserta targetnya, dan dokumen pendukung lainnya. Seluruh file, catatan, dan jawaban klarifikasi disimpan otomatis agar tidak hilang saat Anda menyunting atau menyesuaikan ulang dokumen dengan AI.
          </p>
        </div>

        {(files.length > 0 || notes.trim() || gapAnalysis) && (
          <div className="shrink-0">
            {confirmClear ? (
              <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs">
                <span className="text-red-700">Hapus bahan tersimpan?</span>
                <button
                  type="button"
                  onClick={() => void handleResetAllDrafts()}
                  className="font-semibold text-red-700 underline"
                >
                  Ya, Kosongkan
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="text-slate-600 hover:underline"
                >
                  Batal
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmClear(true)}
                className="text-xs font-medium text-slate-500 hover:text-red-600 hover:underline disabled:opacity-40"
              >
                Mulai Bahan Baru
              </button>
            )}
          </div>
        )}
      </div>

      {/* 2x2 Reference Document Upload Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {SLOTS.map((slot) => {
          const Icon = slot.icon;
          const slotFiles = files.filter((f) => f.slot === slot.id);
          const isOver = dragOverSlot === slot.id;
          const isParsing = parsingSlot === slot.id;

          return (
            <div
              key={slot.id}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverSlot(slot.id);
              }}
              onDragLeave={() => setDragOverSlot(null)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverSlot(null);
                void handleFilesAdded(slot.id, e.dataTransfer.files);
              }}
              className={`flex flex-col rounded-xl border bg-white p-5 transition-colors ${
                isOver ? 'border-[#1B365D] bg-[#EDF2F7]/50' : 'border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] font-medium text-slate-400">
                    {slot.number}
                  </p>
                  <h2 className="mt-0.5 text-sm font-semibold text-slate-900">
                    {slot.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {slot.description}
                  </p>
                </div>
                <Icon className="h-5 w-5 shrink-0 text-slate-400" />
              </div>

              <label
                className={`mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed px-4 py-3.5 text-center transition-colors ${
                  isOver
                    ? 'border-[#1B365D] bg-white text-[#1B365D]'
                    : 'border-slate-300 bg-[#FAFBFC] text-slate-700 hover:border-[#1B365D] hover:bg-slate-50'
                }`}
              >
                {isParsing ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#1B365D]" />
                ) : (
                  <Upload className="h-4 w-4 text-slate-500" />
                )}
                <span className="text-xs font-medium">
                  {isParsing
                    ? 'Membaca file...'
                    : slotFiles.length > 0
                    ? 'Tambah file lain'
                    : 'Pilih atau seret file ke sini'}
                </span>
                <input
                  type="file"
                  accept={slot.accept}
                  multiple={slot.multiple}
                  disabled={busy || isParsing}
                  onChange={(e) => {
                    void handleFilesAdded(slot.id, e.target.files);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
              </label>

              <p className="mt-2 text-[11px] text-slate-400">{slot.hint}</p>

              {slotFiles.length > 0 && (
                <ul className="mt-3 divide-y divide-slate-100 border-t border-slate-100 pt-2">
                  {slotFiles.map((f) => (
                    <li
                      key={f.id}
                      className="flex items-center justify-between gap-3 py-2"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <FileText className="h-4 w-4 shrink-0 text-[#1B365D]" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-slate-900">
                            {f.name}
                          </p>
                          <p className="text-[11px] text-slate-500">{f.summary}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => removeFile(f.id)}
                        className="shrink-0 rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                        title="Hapus file"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      {/* Notes & Primary Action Card */}
      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
        <label
          htmlFor="renja-notes"
          className="mb-1.5 block text-xs font-semibold text-slate-800"
        >
          Catatan / Fokus Penyusunan (opsional)
        </label>
        <textarea
          id="renja-notes"
          rows={2}
          disabled={busy}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Contoh: Susun khusus Renja Departemen Pendidikan Tahun Anggaran 2027. Fokus pada peningkatan akreditasi dan efisiensi operasional."
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1B365D] focus:outline-none focus:ring-1 focus:ring-[#1B365D]"
        />

        <label className="mt-3.5 flex cursor-pointer items-center gap-2.5 text-xs text-slate-700">
          <input
            type="checkbox"
            checked={includeInfographics}
            onChange={(e) => setIncludeInfographics(e.target.checked)}
            disabled={busy}
            className="h-4 w-4 rounded border-slate-300 text-[#1B365D] focus:ring-[#1B365D]"
          />
          <span>
            Sertakan otomatis infografis <strong>Bagan Unit</strong>,{' '}
            <strong>Peta Strategi (BSC)</strong>, dan <strong>Ringkasan Pagu Anggaran</strong> (Canvas gratis, siap cetak PDF & Word)
          </span>
        </label>

        {isAnalyzing && (
          <div className="mt-4 flex items-center gap-3 rounded-lg border border-slate-200 bg-[#EDF2F7] px-4 py-3 text-xs font-medium text-[#1B365D]">
            <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
            <span>Memeriksa kelengkapan dokumen acuan & mengidentifikasi informasi yang perlu ditambahkan...</span>
          </div>
        )}

        {isGenerating && (
          <div className="mt-4 flex items-center gap-3 rounded-lg border border-slate-200 bg-[#EDF2F7] px-4 py-3 text-xs font-medium text-[#1B365D]">
            <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
            <span>{GENERATION_STEPS[stepIdx]}</span>
          </div>
        )}

        {errorMsg && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
          <div className="text-xs text-slate-500 tabular-nums">
            {files.length > 0
              ? `${files.length} dokumen acuan siap diproses · Total ${totalSizeMb} MB`
              : 'Belum ada dokumen yang diunggah (maks. 15 MB per file)'}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={busy || files.length === 0}
              onClick={() => void handleAnalyzeGaps()}
              className="inline-flex items-center gap-2 rounded-lg border border-[#1B365D] bg-white px-4 py-2.5 text-xs font-semibold text-[#1B365D] hover:bg-[#EDF2F7] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
            >
              {isAnalyzing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <SearchCheck className="h-3.5 w-3.5" />
              )}
              Periksa Kelengkapan & Usulan
            </button>

            <button
              type="button"
              disabled={busy || files.length === 0}
              onClick={() => void handleGenerate(false)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1B365D] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#142947] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
            >
              {isGenerating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="h-4 w-4" />
              )}
              {isGenerating ? 'Menyusun Dokumen...' : 'Buat Dokumen Renja Otomatis'}
            </button>
          </div>
        </div>
      </div>

      {/* Gap Analysis & Clarification Request Panel */}
      {gapAnalysis && (
        <section className="mt-6 rounded-xl border border-slate-300 bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0F766E]">
                Hasil Pemeriksaan Kelengkapan Bahan
              </p>
              <h2 className="mt-1 text-lg font-semibold text-slate-900">
                {gapAnalysis.detectedContext.departmentName} · {gapAnalysis.detectedContext.organizationName} ({gapAnalysis.detectedContext.fiscalYear})
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {gapAnalysis.summary}
              </p>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-[11px] font-medium text-slate-500">Kesiapan Data</p>
              <p className="font-mono text-2xl font-bold text-[#1B365D] tabular-nums">
                {Math.max(0, Math.min(100, Math.round(gapAnalysis.readinessScore)))}%
              </p>
              <div className="mt-1.5 h-1.5 w-28 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-[#1B365D] transition-all"
                  style={{
                    width: `${Math.max(0, Math.min(100, Math.round(gapAnalysis.readinessScore)))}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Strengths already detected */}
          {gapAnalysis.strengths.length > 0 && (
            <div className="mt-5">
              <p className="mb-2 text-xs font-semibold text-slate-700">
                Informasi yang sudah terbaca baik
              </p>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {gapAnalysis.strengths.map((s, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs leading-relaxed text-slate-600"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Proposed missing info / documents */}
          {gapAnalysis.questions.length > 0 ? (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Usulan Informasi atau Dokumen Tambahan ({gapAnalysis.questions.length})
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Lengkapi yang tersedia di bawah agar isi Renja lebih akurat. Bagian yang dikosongkan akan disesuaikan otomatis secara proporsional.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleAnalyzeGaps()}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B365D] hover:underline disabled:opacity-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Periksa Ulang
                </button>
              </div>

              <div className="space-y-4">
                {gapAnalysis.questions.map((q, idx) => {
                  const slotForUpload: SourceSlot = q.suggestedDocSlot || 'tambahan';
                  const attached = attachedByQuestion[q.id] || [];
                  const priorityColor =
                    q.priority === 'Wajib'
                      ? 'text-red-700'
                      : q.priority === 'Disarankan'
                      ? 'text-amber-700'
                      : 'text-slate-500';

                  return (
                    <div
                      key={q.id || idx}
                      className="rounded-lg border border-slate-200 bg-[#FAFBFC] p-4"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="text-sm font-semibold text-slate-900">
                          {idx + 1}. {q.title}
                        </h4>
                        <span className={`text-[11px] font-semibold ${priorityColor}`}>
                          {q.priority}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {q.reason}
                      </p>

                      <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-start">
                        {(q.kind === 'text' || q.kind === 'both') && (
                          <input
                            type="text"
                            disabled={busy}
                            value={answers[q.id] || ''}
                            onChange={(e) =>
                              setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                            }
                            placeholder={q.placeholder || 'Tuliskan informasi atau penjelasan singkat di sini...'}
                            className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1B365D] focus:outline-none focus:ring-1 focus:ring-[#1B365D]"
                          />
                        )}

                        {(q.kind === 'document' || q.kind === 'both') && (
                          <label className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:border-[#1B365D] hover:text-[#1B365D]">
                            {parsingSlot === q.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Upload className="h-3.5 w-3.5" />
                            )}
                            Unggah File
                            <input
                              type="file"
                              accept=".pdf,.docx,.xlsx,.xls,.csv,.ods,.png,.jpg,.jpeg,.webp,.txt,.md"
                              multiple
                              disabled={busy}
                              onChange={(e) => {
                                void handleFilesAdded(slotForUpload, e.target.files, q.id);
                                e.target.value = '';
                              }}
                              className="hidden"
                            />
                          </label>
                        )}
                      </div>

                      {attached.length > 0 && (
                        <p className="mt-2 text-[11px] font-medium text-[#0F766E]">
                          Terlampir: {attached.join(', ')}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
              Seluruh dokumen acuan utama sudah sangat lengkap dan siap disusun menjadi Renja resmi.
            </div>
          )}

          {/* Suggested Infographics */}
          {gapAnalysis.suggestedInfographics.length > 0 && (
            <div className="mt-6 border-t border-slate-100 pt-4">
              <p className="mb-2 text-xs font-semibold text-slate-700">
                Rekomendasi Infografis untuk Dokumen Ini (via Canvas Gratis)
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {gapAnalysis.suggestedInfographics.map((inf, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5"
                  >
                    <p className="text-xs font-semibold text-[#1B365D]">
                      {inf.title}{' '}
                      <span className="font-normal text-slate-400 uppercase">
                        · {inf.slot}
                      </span>
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                      {inf.reason}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions after Review */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleGenerate(true)}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 hover:underline disabled:opacity-50"
            >
              Lewati klarifikasi & langsung buat sekarang
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => void handleGenerate(false)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1B365D] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#142947] disabled:opacity-50"
            >
              {isGenerating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowRight className="h-4 w-4" />
              )}
              {isGenerating
                ? 'Menyusun Renja...'
                : 'Susun Dokumen Renja dengan Jawaban Ini'}
            </button>
          </div>
        </section>
      )}

      {/* Quiet secondary shortcuts */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <span>
          Semua infografis dibuat menggunakan Canvas vektor gratis sehingga tajam di PDF, Word (.docx), dan layar A4.
        </span>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onOpenPreview}
            className="inline-flex items-center gap-1.5 font-medium text-[#1B365D] hover:underline whitespace-nowrap"
          >
            <Eye className="h-3.5 w-3.5" />
            Lihat Contoh Hasil
          </button>
          <button
            type="button"
            onClick={onOpenEditor}
            className="font-medium text-slate-600 hover:text-slate-900 hover:underline whitespace-nowrap"
          >
            Buka Editor Manual
          </button>
        </div>
      </div>
    </div>
  );
};
