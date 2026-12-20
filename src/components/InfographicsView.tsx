import React, { useEffect, useState } from 'react';
import {
  Wand2,
  Zap,
  Download,
  Trash2,
  Check,
  Loader2,
  AlertCircle,
  Image as ImageIcon,
  FileCode2,
  Plus,
} from 'lucide-react';
import {
  DocumentInfographic,
  InfographicSlot,
  InfographicTemplate,
  RenjaDocument,
} from '../types/renja';
import {
  buildInstantCanvasInfographic,
  downloadPngFile,
  downloadSvgFile,
  generateInfographicWithAiCanvas,
  INFOGRAPHIC_TEMPLATES,
  SLOT_DISPLAY_LABELS,
  svgToDataUrl,
} from '../utils/infographicCanvas';

interface InfographicsViewProps {
  document: RenjaDocument;
  onChange: (updater: (prev: RenjaDocument) => RenjaDocument) => void;
  onNotify: (msg: string) => void;
}

export const InfographicsView: React.FC<InfographicsViewProps> = ({
  document: doc,
  onChange,
  onNotify,
}) => {
  const [template, setTemplate] = useState<InfographicTemplate>('strategy-map');
  const [slot, setSlot] = useState<InfographicSlot>('bab3');
  const [title, setTitle] = useState(
    `Peta Strategi ${doc.meta.departmentName} ${doc.meta.fiscalYear}`
  );
  const [instruction, setInstruction] = useState('');
  const [draft, setDraft] = useState<DocumentInfographic | null>(null);
  const [isBuildingInstant, setIsBuildingInstant] = useState(false);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const savedList = doc.infographics || [];

  // Load initial preview instantly from live document data
  useEffect(() => {
    let active = true;
    const loadDefault = async () => {
      if (savedList.length > 0 && !draft) {
        setDraft(savedList[0]);
        setTemplate(savedList[0].template);
        setSlot(savedList[0].slot);
        setTitle(savedList[0].title);
        return;
      }
      if (!draft) {
        const instant = await buildInstantCanvasInfographic(doc, 'strategy-map', 'bab3');
        if (active) setDraft(instant);
      }
    };
    void loadDefault();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc.id]);

  const handleSelectTemplate = async (nextTpl: InfographicTemplate) => {
    setTemplate(nextTpl);
    setErrorMsg(null);
    const meta = INFOGRAPHIC_TEMPLATES.find((t) => t.id === nextTpl);
    if (meta) {
      setSlot(meta.slot);
      if (nextTpl === 'custom') {
        setTitle(`Infografis Strategis ${doc.meta.departmentName}`);
        return;
      }
      setIsBuildingInstant(true);
      try {
        const instant = await buildInstantCanvasInfographic(doc, nextTpl, meta.slot);
        setDraft(instant);
        setTitle(instant.title);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Gagal membuat pratinjau instan.');
      } finally {
        setIsBuildingInstant(false);
      }
    }
  };

  const handleInstantBuild = async () => {
    setErrorMsg(null);
    setIsBuildingInstant(true);
    try {
      const targetTpl = template === 'custom' ? 'strategy-map' : template;
      const built = await buildInstantCanvasInfographic(doc, targetTpl, slot);
      built.title = title.trim() || built.title;
      setDraft(built);
      onNotify('Infografis instan berhasil dibuat dari data dokumen.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyusun infografis.');
    } finally {
      setIsBuildingInstant(false);
    }
  };

  const handleAiCanvasGenerate = async () => {
    setErrorMsg(null);
    setIsGeneratingAi(true);
    try {
      const built = await generateInfographicWithAiCanvas({
        doc,
        template,
        slot,
        title: title.trim() || 'Infografis Renja',
        instruction: instruction.trim(),
      });
      setDraft(built);
      onNotify('Infografis Gemini Canvas (gratis) berhasil dirancang.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Gagal merancang infografis dengan Gemini Canvas.'
      );
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleSaveToDocument = () => {
    if (!draft) return;
    const updatedItem: DocumentInfographic = {
      ...draft,
      slot,
      title: title.trim() || draft.title,
    };
    onChange((prev) => {
      const existing = prev.infographics || [];
      const existsIdx = existing.findIndex((x) => x.id === updatedItem.id);
      const nextList =
        existsIdx >= 0
          ? existing.map((x, idx) => (idx === existsIdx ? updatedItem : x))
          : [...existing, updatedItem];
      return { ...prev, infographics: nextList };
    });
    setDraft(updatedItem);
    onNotify(`Infografis disematkan ke ${SLOT_DISPLAY_LABELS[slot]} (tampil di Pratinjau, PDF & Word).`);
  };

  const handleRemoveSaved = (id: string) => {
    onChange((prev) => ({
      ...prev,
      infographics: (prev.infographics || []).filter((x) => x.id !== id),
    }));
    onNotify('Infografis dihapus dari dokumen.');
  };

  const handleBatchPreset = async () => {
    setErrorMsg(null);
    setIsBuildingInstant(true);
    try {
      const [unitScope, strategyMap, budgetOverview, riskMatrix] = await Promise.all([
        buildInstantCanvasInfographic(doc, 'unit-scope', 'bab1'),
        buildInstantCanvasInfographic(doc, 'strategy-map', 'bab3'),
        buildInstantCanvasInfographic(doc, 'budget-overview', 'bab4'),
        buildInstantCanvasInfographic(doc, 'risk-matrix', 'bab5'),
      ]);
      onChange((prev) => ({
        ...prev,
        infographics: [unitScope, strategyMap, budgetOverview, riskMatrix],
      }));
      setDraft(strategyMap);
      setTitle(strategyMap.title);
      setSlot('bab3');
      onNotify('4 infografis utama (Unit, Peta Strategi, Anggaran, Risiko) otomatis ditambahkan ke dokumen.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal membuat paket infografis.');
    } finally {
      setIsBuildingInstant(false);
    }
  };

  const isSavedInDoc = !!draft && savedList.some((x) => x.id === draft.id);
  const busy = isBuildingInstant || isGeneratingAi;

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Studio Infografis Canvas
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Rancang Peta Strategi, ringkasan anggaran, struktur unit, peta jalan, dan diagram kustom berbasis vektor SVG tajam — gratis tanpa kunci API berbayar, langsung tersisip ke Pratinjau A4, PDF, dan Word.
          </p>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={() => void handleBatchPreset()}
          className="inline-flex items-center gap-2 rounded-lg border border-[#1B365D] bg-white px-4 py-2 text-xs font-semibold text-[#1B365D] hover:bg-[#EDF2F7] disabled:opacity-50 whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          Pasang 4 Infografis Utama Sekaligus
        </button>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Controls */}
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="mb-2.5 text-xs font-semibold text-slate-800">
              Pilih Jenis Infografis
            </p>
            <div className="space-y-1.5">
              {INFOGRAPHIC_TEMPLATES.map((tpl) => {
                const active = template === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    disabled={busy}
                    onClick={() => void handleSelectTemplate(tpl.id)}
                    className={`w-full rounded-lg border px-3 py-2 text-left transition-colors ${
                      active
                        ? 'border-[#1B365D] bg-[#EDF2F7] text-[#1B365D]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-xs font-semibold">{tpl.name}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">{tpl.shortDesc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Posisi di Dokumen
              </label>
              <select
                value={slot}
                onChange={(e) => setSlot(e.target.value as InfographicSlot)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-[#1B365D] focus:outline-none"
              >
                {(Object.keys(SLOT_DISPLAY_LABELS) as InfographicSlot[]).map((key) => (
                  <option key={key} value={key}>
                    {SLOT_DISPLAY_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Judul Gambar
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1B365D] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Arahan Desain Gemini Canvas (opsional)
              </label>
              <textarea
                rows={3}
                value={instruction}
                onChange={(e) => setInstruction(e.target.value)}
                placeholder="Contoh: Gunakan alur piramida dari bawah ke atas, tampilkan ikon sederhana di tiap perspektif, soroti target utama 2027..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1B365D] focus:outline-none"
              />
            </div>

            {errorMsg && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5 text-[11px] text-red-700">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-2 pt-1">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleAiCanvasGenerate()}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1B365D] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#142947] disabled:opacity-50"
              >
                {isGeneratingAi ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Wand2 className="h-3.5 w-3.5" />
                )}
                {isGeneratingAi
                  ? 'Merancang di Canvas...'
                  : 'Rancang dengan Gemini Canvas (Gratis)'}
              </button>

              {template !== 'custom' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleInstantBuild()}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  {isBuildingInstant ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Zap className="h-3.5 w-3.5 text-[#0F766E]" />
                  )}
                  Buat Instan dari Data Dokumen
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Canvas Preview */}
        <div className="flex flex-col gap-5 lg:col-span-8">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {draft?.title || title || 'Pratinjau Kanvas Infografis'}
                </p>
                <p className="text-[11px] text-slate-500">
                  {draft?.source === 'ai-canvas'
                    ? 'Dirancang dengan Gemini Canvas SVG'
                    : 'Canvas vektor instan dari data dokumen'}{' '}
                  · {SLOT_DISPLAY_LABELS[slot]}
                </p>
              </div>

              {draft && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => downloadSvgFile(draft.svgCode, title || draft.title)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <FileCode2 className="h-3.5 w-3.5" />
                    SVG
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void downloadPngFile(
                        draft.svgCode,
                        title || draft.title,
                        draft.width,
                        draft.height,
                        draft.pngDataUrl
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    PNG
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveToDocument}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      isSavedInDoc
                        ? 'bg-[#0F766E] text-white hover:bg-[#0B5B55]'
                        : 'bg-[#1B365D] text-white hover:bg-[#142947]'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    {isSavedInDoc ? 'Perbarui di Dokumen' : 'Sematkan ke Dokumen'}
                  </button>
                </div>
              )}
            </div>

            <div className="relative flex min-h-[380px] items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-[#F8FAFC] p-3">
              {busy && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-white/85 backdrop-blur-[1px]">
                  <Loader2 className="h-6 w-6 animate-spin text-[#1B365D]" />
                  <p className="text-xs font-medium text-[#1B365D]">
                    {isGeneratingAi
                      ? 'Gemini Canvas sedang merancang tata letak vektor...'
                      : 'Menyusun infografis dari data dokumen...'}
                  </p>
                </div>
              )}

              {draft ? (
                <img
                  src={svgToDataUrl(draft.svgCode)}
                  alt={draft.title}
                  className="max-h-[520px] w-full rounded bg-white object-contain shadow-sm"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-slate-400">
                  <ImageIcon className="h-8 w-8" />
                  <p className="text-xs">
                    Pilih template atau klik Rancang dengan Gemini Canvas
                  </p>
                </div>
              )}
            </div>

            {draft?.caption && (
              <p className="mt-2.5 text-center text-xs italic text-slate-500">
                {draft.caption}
              </p>
            )}
          </div>

          {/* Saved Infographics embedded in the active Document */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">
              Infografis Terpasang di Dokumen ({savedList.length})
            </h2>

            {savedList.length === 0 ? (
              <p className="text-xs text-slate-500">
                Belum ada infografis yang disematkan. Klik <strong>Sematkan ke Dokumen</strong> atau <strong>Pasang 4 Infografis Utama Sekaligus</strong> agar otomatis muncul di Pratinjau A4, PDF, dan Word.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {savedList.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-lg border border-slate-200 p-2.5 hover:bg-slate-50"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setDraft(item);
                        setTemplate(item.template);
                        setSlot(item.slot);
                        setTitle(item.title);
                      }}
                      className="h-14 w-20 shrink-0 overflow-hidden rounded border border-slate-200 bg-white"
                    >
                      <img
                        src={svgToDataUrl(item.svgCode)}
                        alt={item.title}
                        className="h-full w-full object-contain"
                      />
                    </button>
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => {
                          setDraft(item);
                          setTemplate(item.template);
                          setSlot(item.slot);
                          setTitle(item.title);
                        }}
                        className="block truncate text-left text-xs font-semibold text-slate-900 hover:text-[#1B365D]"
                      >
                        {item.title}
                      </button>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {SLOT_DISPLAY_LABELS[item.slot]}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveSaved(item.id)}
                      className="shrink-0 rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      title="Hapus dari dokumen"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
