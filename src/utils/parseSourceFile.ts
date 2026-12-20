import * as XLSX from 'xlsx';
import mammoth from 'mammoth';
import {
  CascadingGroup,
  ClarificationAnswer,
  GapAnalysisResult,
  Perspective,
  RenjaDocument,
  RiskLevel,
  StrategicGoalGroup,
} from '../types/renja';
import { uid } from './format';

export type SourceSlot = 'renstra' | 'rab' | 'iku' | 'tambahan';

export interface ParsedSourceFile {
  id: string;
  slot: SourceSlot;
  name: string;
  sizeBytes: number;
  mimeType: string;
  kind: 'pdf' | 'image' | 'text';
  content: string; // base64 for pdf/image, extracted text/CSV for Excel/Word/TXT
  summary: string; // human-readable parsing status
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

/**
 * Parses PDF, Image, Excel (.xlsx/.xls/.csv), Word (.docx), or Plain Text files
 * into structured payloads suitable for multimodal Gemini analysis.
 */
export async function parseUploadedSourceFile(
  file: File,
  slot: SourceSlot
): Promise<ParsedSourceFile> {
  const lower = file.name.toLowerCase();
  const maxBytes = 15 * 1024 * 1024; // 15 MB per file
  if (file.size > maxBytes) {
    throw new Error(`File "${file.name}" melebihi batas 15 MB.`);
  }

  // PDF — send natively as multimodal document
  if (file.type === 'application/pdf' || lower.endsWith('.pdf')) {
    const buf = await file.arrayBuffer();
    const base64 = arrayBufferToBase64(buf);
    return {
      id: uid('src'),
      slot,
      name: file.name,
      sizeBytes: file.size,
      mimeType: 'application/pdf',
      kind: 'pdf',
      content: base64,
      summary: `PDF · ${formatFileSize(file.size)} · siap dibaca langsung`,
    };
  }

  // Images (scanned pages / photographed tables)
  if (file.type.startsWith('image/') || /\.(png|jpe?g|webp)$/.test(lower)) {
    const buf = await file.arrayBuffer();
    const base64 = arrayBufferToBase64(buf);
    return {
      id: uid('src'),
      slot,
      name: file.name,
      sizeBytes: file.size,
      mimeType: file.type || 'image/png',
      kind: 'image',
      content: base64,
      summary: `Gambar · ${formatFileSize(file.size)} · siap dibaca langsung`,
    };
  }

  // Excel / Spreadsheet (.xlsx, .xls, .csv)
  if (/\.(xlsx|xls|csv|ods)$/.test(lower)) {
    const buf = await file.arrayBuffer();
    const workbook = XLSX.read(buf, { type: 'array' });
    let totalRows = 0;
    const sheetTexts: string[] = [];

    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      const csv = XLSX.utils.sheet_to_csv(sheet, { blankrows: false });
      const rowCount = csv.split('\n').filter((line) => line.trim().length > 0).length;
      if (rowCount > 0) {
        totalRows += rowCount;
        sheetTexts.push(`[SHEET: ${sheetName}]\n${csv}`);
      }
    }

    return {
      id: uid('src'),
      slot,
      name: file.name,
      sizeBytes: file.size,
      mimeType: 'text/csv',
      kind: 'text',
      content: sheetTexts.join('\n\n'),
      summary: `Spreadsheet · ${workbook.SheetNames.length} sheet · ${totalRows} baris terbaca`,
    };
  }

  // Word (.docx)
  if (lower.endsWith('.docx')) {
    const buf = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer: buf });
    const text = (result.value || '').trim();
    const words = text.split(/\s+/).filter(Boolean).length;
    return {
      id: uid('src'),
      slot,
      name: file.name,
      sizeBytes: file.size,
      mimeType: 'text/plain',
      kind: 'text',
      content: text,
      summary: `Word · ~${words.toLocaleString('id-ID')} kata terbaca`,
    };
  }

  // Fallback text / markdown / json
  if (file.type.startsWith('text/') || /\.(txt|md|json)$/.test(lower)) {
    const text = await file.text();
    const words = text.split(/\s+/).filter(Boolean).length;
    return {
      id: uid('src'),
      slot,
      name: file.name,
      sizeBytes: file.size,
      mimeType: 'text/plain',
      kind: 'text',
      content: text,
      summary: `Teks · ~${words.toLocaleString('id-ID')} kata terbaca`,
    };
  }

  throw new Error(
    `Format file "${file.name}" belum didukung. Gunakan PDF, Excel (.xlsx/.xls/.csv), Word (.docx), Gambar, atau TXT.`
  );
}

function normPerspective(val: string): Perspective {
  const lower = (val || '').toLowerCase();
  if (lower.includes('customer')) return 'Customer';
  if (lower.includes('financial') || lower.includes('keuangan')) return 'Financial';
  if (lower.includes('learning') || lower.includes('growth') || lower.includes('sdm')) {
    return 'Learning and Growth';
  }
  return 'Internal Business Process';
}

function normRiskLevel(val: string): RiskLevel {
  const lower = (val || '').toLowerCase();
  if (lower.includes('tinggi') || lower.includes('high')) return 'Tinggi';
  if (lower.includes('rendah') || lower.includes('low')) return 'Rendah';
  return 'Sedang';
}

function toNumber(val: unknown): number {
  if (typeof val === 'number' && Number.isFinite(val)) return Math.round(val);
  if (typeof val === 'string') {
    const cleaned = val.replace(/[^0-9-]/g, '');
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

/**
 * Analyzes uploaded source files to identify missing data, unclear details,
 * or helpful supporting documents before generating the full Renja.
 */
export async function analyzeSourceGaps(
  files: ParsedSourceFile[],
  notes: string
): Promise<GapAnalysisResult> {
  const response = await fetch('/api/ai/analyze-gaps', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      files: files.map((f) => ({
        slot: f.slot,
        name: f.name,
        mimeType: f.mimeType,
        kind: f.kind,
        content: f.content,
      })),
      notes,
    }),
  });

  const json = await response.json().catch(() => ({}));
  if (!response.ok || !json.ok || !json.analysis) {
    throw new Error(json.error || `Gagal memeriksa kelengkapan dokumen (${response.status}).`);
  }

  return json.analysis as GapAnalysisResult;
}

/**
 * Calls /api/ai/generate-from-docs with all uploaded source files and builds
 * a complete, normalized RenjaDocument ready for A4 preview, digital signing, and PDF/Word export.
 */
export async function generateRenjaFromSourceFiles(
  files: ParsedSourceFile[],
  notes: string,
  clarifications: ClarificationAnswer[] = []
): Promise<RenjaDocument> {
  const response = await fetch('/api/ai/generate-from-docs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      files: files.map((f) => ({
        slot: f.slot,
        name: f.name,
        mimeType: f.mimeType,
        kind: f.kind,
        content: f.content,
      })),
      notes,
      clarifications: clarifications
        .filter((c) => c.answer?.trim())
        .map((c) => ({ question: c.question, answer: c.answer.trim() })),
    }),
  });

  const json = await response.json().catch(() => ({}));
  if (!response.ok || !json.ok || !json.data) {
    throw new Error(json.error || `Gagal memproses dokumen (${response.status}).`);
  }

  const d = json.data;
  const m = d.meta || {};
  const fiscalYear = toNumber(m.fiscalYear) || 2027;
  const prevYear = toNumber(m.previousYear) || fiscalYear - 1;

  let ikuCounter = 1;
  const strategicGoals: StrategicGoalGroup[] = Array.isArray(d.bab3?.strategicGoals)
    ? d.bab3.strategicGoals.map((g: any, gIdx: number) => ({
        id: uid('sg'),
        number: gIdx + 1,
        perspective: normPerspective(g.perspective),
        title: String(g.title || `Sasaran Strategis ${gIdx + 1}`),
        ikus: Array.isArray(g.ikus)
          ? g.ikus.map((iku: any) => ({
              id: uid('iku'),
              number: ikuCounter++,
              code: String(iku.code || `IKU.${ikuCounter - 1}`),
              name: String(iku.name || ''),
              description: String(iku.description || ''),
              target: String(iku.target || ''),
              pic: String(iku.pic || 'Seluruh unit'),
              planning: Array.isArray(iku.planning) ? iku.planning.map(String) : [],
              execution: Array.isArray(iku.execution) ? iku.execution.map(String) : [],
              evaluation: Array.isArray(iku.evaluation) ? iku.evaluation.map(String) : [],
            }))
          : [],
      }))
    : [];

  const cascadingGroups: CascadingGroup[] = strategicGoals.map((g) => ({
    id: uid('cg'),
    header: `PERSPEKTIF ${g.perspective.toUpperCase()} – ${g.title}`,
    items: g.ikus.map((iku) => ({
      id: uid('ci'),
      code: iku.code,
      name: iku.name,
      pic: iku.pic,
      targetPrev: '–',
      targetCurrent: iku.target,
    })),
  }));

  const unitBudgets = Array.isArray(d.bab4?.unitBudgets)
    ? d.bab4.unitBudgets.map((u: any) => ({
        id: uid('ub'),
        unitName: String(u.unitName || 'Unit'),
        ppasAmount: toNumber(u.ppasAmount),
      }))
    : [];

  const totalPpas = unitBudgets.reduce((s: number, u: { ppasAmount: number }) => s + u.ppasAmount, 0);
  const totalFoundationBudget = toNumber(m.totalFoundationBudget) || (totalPpas > 0 ? totalPpas * 4 : 10000000000);

  const fileNamesList = files.map((f) => f.name).join(', ');

  return {
    id: uid('renja'),
    savedAt: new Date().toISOString(),
    meta: {
      title: String(m.title || 'RENCANA KERJA DAN ANGGARAN').toUpperCase(),
      departmentName: String(m.departmentName || 'DEPARTEMEN').toUpperCase(),
      fiscalYear,
      previousYear: prevYear,
      organizationName: String(m.organizationName || 'NAMA INSTANSI').toUpperCase(),
      organizationAddress: String(m.organizationAddress || ''),
      city: String(m.city || 'Subang'),
      documentDate: String(m.documentDate || `1 Januari ${fiscalYear}`),
      renstraPeriod: String(m.renstraPeriod || `${prevYear}–${fiscalYear + 3}`),
      milestoneLabel: String(m.milestoneLabel || 'Perbaikan Internal'),
      skPpasNumber: String(m.skPpasNumber || '-'),
      totalFoundationBudget,
      logoDataUrl: null,
      useDefaultLogo: true,
      showDigitalStamp: true,
      showSignatureInPreface: true,
      showSignatureInClosing: true,
      subUnitsSummary: String(m.subUnitsSummary || ''),
      signers: [
        {
          id: uid('signer'),
          label: 'Disusun oleh,',
          role: String(m.preparerRole || `Kepala ${m.departmentName || 'Departemen'}`),
          name: String(m.preparerName || 'Nama Penyusun'),
          nip: String(m.preparerNip || '-'),
          signatureDataUrl: null,
          signatureMethod: 'draw',
          signedAt: null,
          hashShort: null,
          qrDataUrl: null,
        },
        {
          id: uid('signer'),
          label: 'Mengetahui,',
          role: String(m.approverRole || `Pimpinan ${m.organizationName || 'Instansi'}`),
          name: String(m.approverName || 'Nama Pimpinan'),
          nip: String(m.approverNip || '-'),
          signatureDataUrl: null,
          signatureMethod: 'draw',
          signedAt: null,
          hashShort: null,
          qrDataUrl: null,
        },
      ],
    },
    preface: {
      openingGreeting: 'السلام عليكم ورحمة الله وبركاته',
      paragraphs: Array.isArray(d.prefaceParagraphs) ? d.prefaceParagraphs.map(String) : [],
      closingGreeting: 'والسلام عليكم ورحمة الله وبركاته',
      signerRole: String(m.preparerRole || `Kepala ${m.departmentName || 'Departemen'}`),
      signerName: String(m.preparerName || 'Nama Penyusun'),
    },
    bab1: {
      latarBelakangParagraphs: Array.isArray(d.bab1?.latarBelakangParagraphs)
        ? d.bab1.latarBelakangParagraphs.map(String)
        : [],
      units: Array.isArray(d.bab1?.units)
        ? d.bab1.units.map((u: any) => ({
            id: uid('u'),
            name: String(u.name || ''),
            mainFunction: String(u.mainFunction || ''),
            ikuFocus: String(u.ikuFocus || ''),
          }))
        : [],
      prevIkuIntro: String(d.bab1?.prevIkuIntro || ''),
      prevIkuUnitLabel: String(d.bab1?.prevIkuUnitLabel || m.departmentName || ''),
      prevIkuRows: Array.isArray(d.bab1?.prevIkuRows)
        ? d.bab1.prevIkuRows.map((r: any) => ({
            id: uid('pi'),
            indicator: String(r.indicator || ''),
            target: String(r.target || ''),
            realization: String(r.realization || ''),
            achievement: String(r.achievement || ''),
          }))
        : [],
      prevRevenueIntro: String(d.bab1?.prevRevenueIntro || ''),
      prevRevenueRows: Array.isArray(d.bab1?.prevRevenueRows)
        ? d.bab1.prevRevenueRows.map((r: any) => ({
            id: uid('pr'),
            description: String(r.description || ''),
            target: toNumber(r.target),
            realization: toNumber(r.realization),
          }))
        : [],
      prevIkuFootnote: String(d.bab1?.prevIkuFootnote || ''),
      prevBudgetIntro: String(d.bab1?.prevBudgetIntro || ''),
      prevBudgetRows: Array.isArray(d.bab1?.prevBudgetRows)
        ? d.bab1.prevBudgetRows.map((r: any) => ({
            id: uid('pb'),
            indicator: String(r.indicator || ''),
            allocation: toNumber(r.allocation),
            realization: toNumber(r.realization),
          }))
        : [],
      prevBudgetNote: String(d.bab1?.prevBudgetNote || ''),
      targetAchievements: Array.isArray(d.bab1?.targetAchievements)
        ? d.bab1.targetAchievements.map(String)
        : [],
      objectives: Array.isArray(d.bab1?.objectives) ? d.bab1.objectives.map(String) : [],
      benefits: String(d.bab1?.benefits || ''),
    },
    bab2: {
      intro: String(d.bab2?.intro || ''),
      strengths: Array.isArray(d.bab2?.strengths)
        ? d.bab2.strengths.map((f: any) => ({ id: uid('s'), text: String(f.text || ''), tag: String(f.tag || 'Man') }))
        : [],
      weaknesses: Array.isArray(d.bab2?.weaknesses)
        ? d.bab2.weaknesses.map((f: any) => ({ id: uid('w'), text: String(f.text || ''), tag: String(f.tag || 'System') }))
        : [],
      opportunities: Array.isArray(d.bab2?.opportunities)
        ? d.bab2.opportunities.map((t: any) => ({ id: uid('o'), text: String(t), tag: 'Eksternal' }))
        : [],
      threats: Array.isArray(d.bab2?.threats)
        ? d.bab2.threats.map((t: any) => ({ id: uid('t'), text: String(t), tag: 'Eksternal' }))
        : [],
      strategySO: Array.isArray(d.bab2?.strategySO) ? d.bab2.strategySO.map(String) : [],
      strategyWO: Array.isArray(d.bab2?.strategyWO) ? d.bab2.strategyWO.map(String) : [],
      strategyST: Array.isArray(d.bab2?.strategyST) ? d.bab2.strategyST.map(String) : [],
      strategyWT: Array.isArray(d.bab2?.strategyWT) ? d.bab2.strategyWT.map(String) : [],
    },
    bab3: {
      strategyMapIntro: String(d.bab3?.strategyMapIntro || ''),
      strategyMap: Array.isArray(d.bab3?.strategyMap)
        ? d.bab3.strategyMap.map((r: any) => ({
            id: uid('sm'),
            perspective: normPerspective(r.perspective),
            ssuList: Array.isArray(r.ssuList) ? r.ssuList.map(String) : [],
            ikuSummary: String(r.ikuSummary || ''),
          }))
        : [],
      grandStrategyIntro: String(d.bab3?.grandStrategyIntro || ''),
      strategicGoals,
    },
    bab4: {
      introText: String(d.bab4?.introText || ''),
      unitBudgets,
      unitBudgetsNote: String(d.bab4?.unitBudgetsNote || ''),
      categories: Array.isArray(d.bab4?.categories)
        ? d.bab4.categories.map((c: any) => ({
            id: uid('cat'),
            category: String(c.category || ''),
            amount: toNumber(c.amount),
          }))
        : [],
      categoriesNote: String(d.bab4?.categoriesNote || ''),
      rabComparisons: Array.isArray(d.bab4?.rabComparisons)
        ? d.bab4.rabComparisons.map((r: any) => ({
            id: uid('rc'),
            unitName: String(r.unitName || ''),
            ppasAmount: toNumber(r.ppasAmount),
            rabAmount: toNumber(r.rabAmount),
            note: String(r.note || ''),
          }))
        : [],
      detailComparisonTitle: String(d.bab4?.detailComparisonTitle || 'Perbandingan Pos Anggaran'),
      detailComparisonNote: String(d.bab4?.detailComparisonNote || ''),
      detailComparisons: Array.isArray(d.bab4?.detailComparisons)
        ? d.bab4.detailComparisons.map((x: any) => ({
            id: uid('dc'),
            posName: String(x.posName || ''),
            ppasAmount: toNumber(x.ppasAmount),
            rabAmount: toNumber(x.rabAmount),
          }))
        : [],
      revenueSources: Array.isArray(d.bab4?.revenueSources)
        ? d.bab4.revenueSources.map((s: any) => ({
            id: uid('rs'),
            unitName: String(s.unitName || ''),
            source: String(s.source || ''),
            note: String(s.note || ''),
          }))
        : [],
    },
    bab5: {
      intro: String(d.bab5?.intro || ''),
      risks: Array.isArray(d.bab5?.risks)
        ? d.bab5.risks.map((r: any) => ({
            id: uid('rk'),
            risk: String(r.risk || ''),
            cause: String(r.cause || ''),
            impact: String(r.impact || ''),
            level: normRiskLevel(r.level),
            mitigation: String(r.mitigation || ''),
            pic: String(r.pic || ''),
          }))
        : [],
    },
    bab6: {
      paragraphs: Array.isArray(d.bab6Paragraphs) ? d.bab6Paragraphs.map(String) : [],
      signerRole: String(m.preparerRole || `Kepala ${m.departmentName || 'Departemen'}`),
      signerName: String(m.preparerName || 'Nama Penyusun'),
    },
    lampiran: {
      cascadingGroups,
      cascadingSourceNote: `Disusun otomatis berdasarkan dokumen acuan: ${fileNamesList}.`,
      ppasSourceNote: `Sumber: ${m.skPpasNumber && m.skPpasNumber !== '-' ? `SK ${m.skPpasNumber} · ` : ''}${fileNamesList}.`,
      ppasUnitGroups: Array.isArray(d.lampiranB)
        ? d.lampiranB.map((grp: any, idx: number) => ({
            id: uid('ppas'),
            code: String(grp.code || idx + 1),
            unitName: String(grp.unitName || `Unit ${idx + 1}`).toUpperCase(),
            items: Array.isArray(grp.items)
              ? grp.items.map((item: any) => ({
                  id: uid('pi'),
                  label: String(item.label || ''),
                  amount: toNumber(item.amount),
                  isSubHeader: Boolean(item.isSubHeader),
                }))
              : [],
          }))
        : [],
      rabRecapIntro: `Ringkasan RAB usulan berdasarkan dokumen acuan (${fileNamesList}).`,
      rabRecapUnits: Array.isArray(d.lampiranC)
        ? d.lampiranC.map((unit: any) => ({
            id: uid('rr'),
            unitName: String(unit.unitName || 'Unit'),
            items: Array.isArray(unit.items)
              ? unit.items.map((item: any) => ({
                  id: uid('rri'),
                  posName: String(item.posName || ''),
                  amount: toNumber(item.amount),
                }))
              : [],
          }))
        : [],
    },
  };
}
