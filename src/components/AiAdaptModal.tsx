import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Wand2,
  Loader2,
  AlertCircle,
  Paperclip,
  Send,
  FileText,
  Trash2,
  RotateCcw,
} from 'lucide-react';
import { RenjaDocument } from '../types/renja';
import {
  AiAdaptSection,
  AiChatMessage,
  requestAiAdaptChat,
  requestAiAdaptation,
} from '../utils/aiAdapt';
import { ParsedSourceFile, parseUploadedSourceFile } from '../utils/parseSourceFile';
import {
  loadSourceFiles,
  saveSourceFiles,
  toSourceFileMeta,
} from '../utils/sourceStore';
import { uid } from '../utils/format';

interface AiAdaptModalProps {
  doc: RenjaDocument;
  defaultSection?: AiAdaptSection;
  defaultMode?: 'full' | 'section';
  onPersistContext: (
    patch: Pick<Partial<RenjaDocument>, 'sourceFilesMeta' | 'aiChatHistory' | 'sourceNotes'>
  ) => void;
  onApply: (updated: RenjaDocument, summaryMsg: string) => void;
  onClose: () => void;
}

const SECTION_LABELS: Array<{ id: AiAdaptSection; label: string }> = [
  { id: 'kata-pengantar', label: 'Kata Pengantar (iii)' },
  { id: 'bab1', label: 'BAB I Pendahuluan' },
  { id: 'bab2', label: 'BAB II Analisis SWOT' },
  { id: 'bab3', label: 'BAB III Grand Strategy & IKU (+ Lampiran A)' },
  { id: 'bab4', label: 'BAB IV Narasi & Sumber Pendapatan' },
  { id: 'bab5', label: 'BAB V Analisis Risiko & Mitigasi' },
  { id: 'bab6', label: 'BAB VI Penutup' },
];

const QUICK_PROMPTS = [
  'Tinjau keselarasan IKU dengan pagu anggaran saat ini',
  'Perkuat analisis SWOT dan risiko berdasarkan file tersimpan',
  'Usulkan target yang lebih tajam dan realistis untuk tahun ini',
];

function createGreeting(doc: RenjaDocument, storedFileCount: number): AiChatMessage {
  const fileNote =
    storedFileCount > 0
      ? ` ${storedFileCount} file acuan yang pernah diunggah sudah terhubung dan tersimpan otomatis.`
      : '';
  return {
    id: uid('msg'),
    role: 'assistant',
    text: `Halo! Saya siap membantu menyesuaikan isi Renja ${doc.meta.departmentName} (TA ${doc.meta.fiscalYear}).${fileNote} Tambahkan file baru bila diperlukan, diskusikan perbaikan di sini, lalu klik "Terapkan ke Dokumen" saat sudah sesuai.`,
    createdAt: new Date().toISOString(),
  };
}

export const AiAdaptModal: React.FC<AiAdaptModalProps> = ({
  doc,
  defaultSection = 'bab1',
  defaultMode = 'full',
  onPersistContext,
  onApply,
  onClose,
}) => {
  const [mode, setMode] = useState<'full' | 'section'>(defaultMode);
  const [section, setSection] = useState<AiAdaptSection>(defaultSection);
  const [files, setFiles] = useState<ParsedSourceFile[]>([]);
  const [filesLoaded, setFilesLoaded] = useState(false);
  const [messages, setMessages] = useState<AiChatMessage[]>(() =>
    doc.aiChatHistory && doc.aiChatHistory.length > 0
      ? doc.aiChatHistory
      : [createGreeting(doc, doc.sourceFilesMeta?.length || 0)]
  );
  const [draftInput, setDraftInput] = useState('');
  const [parsingFiles, setParsingFiles] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Hydrate all persisted files (original Renstra/RAB/IKU + previous chat uploads) for this document
  useEffect(() => {
    let active = true;
    const load = async () => {
      const saved = await loadSourceFiles(doc.id);
      if (!active) return;
      setFiles(saved);
      setFilesLoaded(true);
      // Update greeting only if there is no saved chat history yet
      if (!doc.aiChatHistory || doc.aiChatHistory.length === 0) {
        setMessages([createGreeting(doc, saved.length)]);
      }
    };
    void load();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc.id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatLoading]);

  const busy = chatLoading || applying || parsingFiles;

  const persistFiles = async (nextFiles: ParsedSourceFile[]) => {
    setFiles(nextFiles);
    await saveSourceFiles(doc.id, nextFiles);
    onPersistContext({
      sourceFilesMeta: nextFiles.map(toSourceFileMeta),
    });
  };

  const persistMessages = (nextMessages: AiChatMessage[]) => {
    setMessages(nextMessages);
    onPersistContext({ aiChatHistory: nextMessages });
  };

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);
    setParsingFiles(true);
    try {
      const added: ParsedSourceFile[] = [];
      for (const file of Array.from(fileList)) {
        const parsed = await parseUploadedSourceFile(file, 'tambahan');
        added.push(parsed);
      }
      await persistFiles([...files, ...added]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal membaca file tambahan.'
      );
    } finally {
      setParsingFiles(false);
    }
  };

  const removeFile = async (id: string) => {
    const next = files.filter((f) => f.id !== id);
    await persistFiles(next);
  };

  const handleResetChatOnly = () => {
    const greeting = createGreeting(doc, files.length);
    persistMessages([greeting]);
    setErrorMsg(null);
  };

  const handleSendChat = async (presetText?: string) => {
    const text = (presetText ?? draftInput).trim();
    if (!text && files.length === 0) return;
    const messageText =
      text ||
      'Mohon tinjau file yang tersimpan dan usulkan penyesuaian untuk dokumen Renja ini.';

    const userMsg: AiChatMessage = {
      id: uid('msg'),
      role: 'user',
      text: messageText,
      fileNames: files.length > 0 ? files.map((f) => f.name) : undefined,
      createdAt: new Date().toISOString(),
    };

    const nextMessages = [...messages, userMsg];
    persistMessages(nextMessages);
    if (!presetText) setDraftInput('');
    setErrorMsg(null);
    setChatLoading(true);

    try {
      const reply = await requestAiAdaptChat({
        doc,
        messages: nextMessages,
        files,
      });
      persistMessages([
        ...nextMessages,
        {
          id: uid('msg'),
          role: 'assistant',
          text: reply,
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal mengirim pesan ke AI.'
      );
    } finally {
      setChatLoading(false);
    }
  };

  const handleApplyToDocument = async () => {
    setApplying(true);
    setErrorMsg(null);
    try {
      // Gather notes, clarifications, draft input, and all chat history so nothing is missed
      const priorContextLines: string[] = [];
      if (doc.sourceNotes?.trim()) {
        priorContextLines.push(`Catatan awal: ${doc.sourceNotes.trim()}`);
      }
      if (doc.clarifications && doc.clarifications.length > 0) {
        priorContextLines.push(
          ...doc.clarifications.map((c) => `${c.question}: ${c.answer}`)
        );
      }
      const userChatLines = messages
        .filter((m) => m.role === 'user')
        .map((m) => m.text);
      const combinedInstructions = [
        ...priorContextLines,
        ...userChatLines,
        draftInput.trim(),
      ]
        .filter(Boolean)
        .join('\n');

      const updated = await requestAiAdaptation({
        doc,
        mode,
        section,
        instructions: combinedInstructions,
        files,
        chatHistory: messages,
      });

      // Always keep all saved files, notes, clarifications, and chat history attached
      updated.sourceFilesMeta = files.map(toSourceFileMeta);
      updated.aiChatHistory = messages;
      updated.sourceNotes = doc.sourceNotes;
      updated.gapAnalysis = doc.gapAnalysis;
      updated.clarifications = doc.clarifications;

      const label =
        mode === 'full'
          ? 'Seluruh isi dokumen berhasil disesuaikan. Semua file & riwayat chat tetap tersimpan.'
          : `${SECTION_LABELS.find((s) => s.id === section)?.label || 'Bagian'} berhasil disesuaikan. Semua file & riwayat chat tetap tersimpan.`;
      onApply(updated, label);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Gagal menerapkan penyesuaian AI ke dokumen.'
      );
    } finally {
      setApplying(false);
    }
  };

  const hasSavedNotes = !!doc.sourceNotes?.trim() || (doc.clarifications?.length || 0) > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-4 backdrop-blur-[1px]"
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        void handleFilesSelected(e.dataTransfer.files);
      }}
    >
      <div
        className={`flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border bg-white shadow-xl transition-colors ${
          dragOver ? 'border-[#1B365D] ring-2 ring-[#1B365D]/30' : 'border-slate-200'
        }`}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-slate-900">
              Sesuaikan Isi Dokumen dengan AI
            </h3>
            <p className="mt-0.5 truncate text-xs text-slate-500">
              {doc.meta.departmentName} · {doc.meta.organizationName} · TA {doc.meta.fiscalYear}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {messages.length > 1 && (
              <button
                type="button"
                disabled={busy}
                onClick={handleResetChatOnly}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-40"
                title="Bersihkan riwayat chat saja (file tersimpan tidak dihapus)"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Chat Baru
              </button>
            )}
            <button
              type="button"
              disabled={applying}
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scope Bar */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-[#FAFBFC] px-5 py-2.5">
          <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-0.5">
            <button
              type="button"
              disabled={busy}
              onClick={() => setMode('full')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                mode === 'full'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Seluruh Dokumen
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setMode('section')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                mode === 'section'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Bagian Tertentu
            </button>
          </div>

          {mode === 'section' ? (
            <select
              value={section}
              disabled={busy}
              onChange={(e) => setSection(e.target.value as AiAdaptSection)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-[#1B365D] focus:outline-none"
            >
              {SECTION_LABELS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          ) : (
            <span className="text-[11px] text-slate-500">
              Bab I–VI & Lampiran A · Angka PPAS/RAB tetap terjaga
            </span>
          )}
        </div>

        {/* Attached Persistent Files Strip */}
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-slate-100 bg-white px-5 py-2.5">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-[#FAFBFC] px-3 py-1.5 text-xs font-medium text-[#1B365D] hover:border-[#1B365D] hover:bg-[#EDF2F7]/50">
            {parsingFiles ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Paperclip className="h-3.5 w-3.5" />
            )}
            {parsingFiles ? 'Membaca file...' : 'Unggah File Tambahan'}
            <input
              type="file"
              accept=".pdf,.docx,.xlsx,.xls,.csv,.ods,.png,.jpg,.jpeg,.webp,.txt,.md,.json"
              multiple
              disabled={busy}
              onChange={(e) => {
                void handleFilesSelected(e.target.files);
                e.target.value = '';
              }}
              className="hidden"
            />
          </label>

          {!filesLoaded ? (
            <span className="text-[11px] text-slate-400">Memuat file tersimpan...</span>
          ) : files.length === 0 ? (
            <span className="text-[11px] text-slate-400">
              File yang diunggah akan disimpan otomatis agar bisa dipakai ulang saat editing berikutnya
            </span>
          ) : (
            files.map((f) => (
              <div
                key={f.id}
                className="flex max-w-[230px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] text-slate-800"
              >
                <FileText className="h-3.5 w-3.5 shrink-0 text-[#1B365D]" />
                <span className="truncate font-medium" title={`${f.name} (${f.summary})`}>
                  {f.name}
                </span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void removeFile(f.id)}
                  className="shrink-0 text-slate-400 hover:text-red-600 disabled:opacity-40"
                  title="Hapus file ini secara permanen"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Saved Initial Notes / Clarifications Reference Line */}
        {hasSavedNotes && (
          <div className="shrink-0 border-b border-slate-100 bg-[#F8FAFC] px-5 py-2 text-[11px] text-slate-600">
            <span className="font-semibold text-slate-700">Bahan tersimpan ikut dibaca AI:</span>{' '}
            {doc.sourceNotes?.trim() ? `Catatan awal` : ''}
            {doc.sourceNotes?.trim() && (doc.clarifications?.length || 0) > 0 ? ' · ' : ''}
            {(doc.clarifications?.length || 0) > 0
              ? `${doc.clarifications?.length} jawaban klarifikasi`
              : ''}
            {files.length > 0 ? ` · ${files.length} dokumen acuan` : ''}
          </div>
        )}

        {/* Chat Conversation Transcript */}
        <div className="flex-1 space-y-3.5 overflow-y-auto bg-[#F8FAFC] px-5 py-4">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? 'bg-[#1B365D] text-white'
                      : 'border border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  {msg.fileNames && msg.fileNames.length > 0 && (
                    <p
                      className={`mb-1.5 text-[10.5px] font-medium ${
                        isUser ? 'text-blue-100' : 'text-slate-500'
                      }`}
                    >
                      Lampiran: {msg.fileNames.join(', ')}
                    </p>
                  )}
                  {msg.text}
                </div>
              </div>
            );
          })}

          {messages.length === 1 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={busy}
                  onClick={() => void handleSendChat(q)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-left text-[11px] font-medium text-slate-600 hover:border-[#1B365D] hover:text-[#1B365D] disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {chatLoading && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1B365D]" />
                <span>Sedang membaca & menyusun tanggapan...</span>
              </div>
            </div>
          )}

          {applying && (
            <div className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-[#EDF2F7] px-4 py-3 text-xs font-medium text-[#1B365D]">
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
              <span>
                {mode === 'full'
                  ? 'Sedang menerapkan hasil diskusi & seluruh file tersimpan ke dokumen...'
                  : 'Sedang menerapkan hasil diskusi & seluruh file tersimpan ke bagian terpilih...'}
              </span>
            </div>
          )}

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Chat Composer */}
        <div className="shrink-0 border-t border-slate-200 bg-white px-5 py-3">
          <div className="flex items-end gap-2">
            <textarea
              rows={2}
              disabled={busy}
              value={draftInput}
              onChange={(e) => setDraftInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSendChat();
                }
              }}
              placeholder="Ketik pesan diskusi atau instruksi penyesuaian... (Enter kirim chat, Shift+Enter baris baru)"
              className="flex-1 resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1B365D] focus:outline-none focus:ring-1 focus:ring-[#1B365D]"
            />
            <button
              type="button"
              disabled={busy || (!draftInput.trim() && files.length === 0)}
              onClick={() => void handleSendChat()}
              className="inline-flex h-[54px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:border-[#1B365D] hover:text-[#1B365D] disabled:opacity-45"
              title="Kirim pesan chat"
            >
              <Send className="h-3.5 w-3.5" />
              Kirim
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <button
              type="button"
              disabled={applying}
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Tutup (Tersimpan)
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => void handleApplyToDocument()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1B365D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#142947] disabled:opacity-60"
            >
              {applying ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Wand2 className="h-3.5 w-3.5" />
              )}
              {applying ? 'Menerapkan...' : 'Terapkan ke Dokumen'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
