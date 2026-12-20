import {
  CascadingGroup,
  Perspective,
  RenjaDocument,
  RiskLevel,
  StrategicGoalGroup,
} from '../types/renja';
import { formatPercent, formatRupiah, uid } from './format';
import { ParsedSourceFile } from './parseSourceFile';

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  fileNames?: string[];
  createdAt: string;
}

export type AiAdaptSection =
  | 'kata-pengantar'
  | 'bab1'
  | 'bab2'
  | 'bab3'
  | 'bab4'
  | 'bab5'
  | 'bab6';

function normalizePerspective(val: string): Perspective {
  const lower = (val || '').toLowerCase();
  if (lower.includes('customer')) return 'Customer';
  if (lower.includes('financial') || lower.includes('keuangan')) return 'Financial';
  if (lower.includes('learning') || lower.includes('growth') || lower.includes('sdm')) {
    return 'Learning and Growth';
  }
  return 'Internal Business Process';
}

function normalizeRiskLevel(val: string): RiskLevel {
  const lower = (val || '').toLowerCase();
  if (lower.includes('tinggi') || lower.includes('high')) return 'Tinggi';
  if (lower.includes('rendah') || lower.includes('low')) return 'Rendah';
  return 'Sedang';
}

function buildBudgetSummary(doc: RenjaDocument): string {
  const totalPpas = doc.bab4.unitBudgets.reduce((s, u) => s + (u.ppasAmount || 0), 0);
  const lines = [
    `Total PPAS ${doc.meta.fiscalYear}: ${formatRupiah(totalPpas)} (${
      doc.meta.totalFoundationBudget > 0
        ? formatPercent((totalPpas / doc.meta.totalFoundationBudget) * 100)
        : '0%'
    } dari total anggaran induk ${formatRupiah(doc.meta.totalFoundationBudget)})`,
    `Sebaran unit: ${doc.bab4.unitBudgets
      .map((u) => `${u.unitName} (${formatRupiah(u.ppasAmount)})`)
      .join(', ')}`,
  ];
  const overBudget = doc.bab4.rabComparisons.filter((r) => r.rabAmount > r.ppasAmount);
  if (overBudget.length > 0) {
    lines.push(
      `Unit dengan RAB melebihi PPAS: ${overBudget
        .map((r) => `${r.unitName} (selisih ${formatRupiah(r.ppasAmount - r.rabAmount)})`)
        .join(', ')}`
    );
  }
  return lines.join('\n');
}

function buildCascadingFromBab3(goals: StrategicGoalGroup[]): CascadingGroup[] {
  return goals.map((g) => ({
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
}

function applyBab1(doc: RenjaDocument, data: any): RenjaDocument['bab1'] {
  return {
    ...doc.bab1,
    latarBelakangParagraphs:
      Array.isArray(data.latarBelakangParagraphs) && data.latarBelakangParagraphs.length > 0
        ? data.latarBelakangParagraphs
        : doc.bab1.latarBelakangParagraphs,
    units:
      Array.isArray(data.units) && data.units.length > 0
        ? data.units.map((u: any) => ({
            id: uid('u'),
            name: String(u.name || ''),
            mainFunction: String(u.mainFunction || ''),
            ikuFocus: String(u.ikuFocus || ''),
          }))
        : doc.bab1.units,
    prevIkuIntro: data.prevIkuIntro || doc.bab1.prevIkuIntro,
    prevIkuRows:
      Array.isArray(data.prevIkuRows) && data.prevIkuRows.length > 0
        ? data.prevIkuRows.map((r: any) => ({
            id: uid('pi'),
            indicator: String(r.indicator || ''),
            target: String(r.target || ''),
            realization: String(r.realization || ''),
            achievement: String(r.achievement || ''),
          }))
        : doc.bab1.prevIkuRows,
    prevIkuFootnote: data.prevIkuFootnote || doc.bab1.prevIkuFootnote,
    prevBudgetNote: data.prevBudgetNote || doc.bab1.prevBudgetNote,
    targetAchievements:
      Array.isArray(data.targetAchievements) && data.targetAchievements.length > 0
        ? data.targetAchievements
        : doc.bab1.targetAchievements,
    objectives:
      Array.isArray(data.objectives) && data.objectives.length > 0
        ? data.objectives
        : doc.bab1.objectives,
    benefits: data.benefits || doc.bab1.benefits,
  };
}

function applyBab2(doc: RenjaDocument, data: any): RenjaDocument['bab2'] {
  const mapFactors = (arr: any[], defaultTag: string) =>
    Array.isArray(arr)
      ? arr.map((f) =>
          typeof f === 'string'
            ? { id: uid('f'), text: f, tag: defaultTag }
            : { id: uid('f'), text: String(f.text || ''), tag: String(f.tag || defaultTag) }
        )
      : [];

  return {
    intro: data.intro || doc.bab2.intro,
    strengths: data.strengths?.length ? mapFactors(data.strengths, 'Man') : doc.bab2.strengths,
    weaknesses: data.weaknesses?.length ? mapFactors(data.weaknesses, 'System') : doc.bab2.weaknesses,
    opportunities: data.opportunities?.length
      ? mapFactors(data.opportunities, 'Eksternal')
      : doc.bab2.opportunities,
    threats: data.threats?.length ? mapFactors(data.threats, 'Eksternal') : doc.bab2.threats,
    strategySO: data.strategySO?.length ? data.strategySO : doc.bab2.strategySO,
    strategyWO: data.strategyWO?.length ? data.strategyWO : doc.bab2.strategyWO,
    strategyST: data.strategyST?.length ? data.strategyST : doc.bab2.strategyST,
    strategyWT: data.strategyWT?.length ? data.strategyWT : doc.bab2.strategyWT,
  };
}

function applyBab3(doc: RenjaDocument, data: any): {
  bab3: RenjaDocument['bab3'];
  cascadingGroups: CascadingGroup[];
} {
  let ikuCounter = 1;
  const goals: StrategicGoalGroup[] =
    Array.isArray(data.strategicGoals) && data.strategicGoals.length > 0
      ? data.strategicGoals.map((g: any, gIdx: number) => ({
          id: uid('sg'),
          number: gIdx + 1,
          perspective: normalizePerspective(g.perspective),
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
                planning: Array.isArray(iku.planning) ? iku.planning : [],
                execution: Array.isArray(iku.execution) ? iku.execution : [],
                evaluation: Array.isArray(iku.evaluation) ? iku.evaluation : [],
              }))
            : [],
        }))
      : doc.bab3.strategicGoals;

  return {
    bab3: {
      strategyMapIntro: data.strategyMapIntro || doc.bab3.strategyMapIntro,
      strategyMap:
        Array.isArray(data.strategyMap) && data.strategyMap.length > 0
          ? data.strategyMap.map((r: any) => ({
              id: uid('sm'),
              perspective: normalizePerspective(r.perspective),
              ssuList: Array.isArray(r.ssuList) ? r.ssuList : [String(r.ssuList || '')],
              ikuSummary: String(r.ikuSummary || ''),
            }))
          : doc.bab3.strategyMap,
      grandStrategyIntro: data.grandStrategyIntro || doc.bab3.grandStrategyIntro,
      strategicGoals: goals,
    },
    cascadingGroups: buildCascadingFromBab3(goals),
  };
}

function applyBab4Narrative(doc: RenjaDocument, data: any): RenjaDocument['bab4'] {
  return {
    ...doc.bab4,
    introText: data.introText || doc.bab4.introText,
    unitBudgetsNote: data.unitBudgetsNote || doc.bab4.unitBudgetsNote,
    categoriesNote: data.categoriesNote || doc.bab4.categoriesNote,
    detailComparisonNote: data.detailComparisonNote || doc.bab4.detailComparisonNote,
    revenueSources:
      Array.isArray(data.revenueSources) && data.revenueSources.length > 0
        ? data.revenueSources.map((s: any) => ({
            id: uid('rs'),
            unitName: String(s.unitName || ''),
            source: String(s.source || ''),
            note: String(s.note || ''),
          }))
        : doc.bab4.revenueSources,
  };
}

function applyBab5(doc: RenjaDocument, data: any): RenjaDocument['bab5'] {
  return {
    intro: data.intro || doc.bab5.intro,
    risks:
      Array.isArray(data.risks) && data.risks.length > 0
        ? data.risks.map((r: any) => ({
            id: uid('rk'),
            risk: String(r.risk || ''),
            cause: String(r.cause || ''),
            impact: String(r.impact || ''),
            level: normalizeRiskLevel(r.level),
            mitigation: String(r.mitigation || ''),
            pic: String(r.pic || ''),
          }))
        : doc.bab5.risks,
  };
}

function buildDocDigest(doc: RenjaDocument): string {
  const totalIku = doc.bab3.strategicGoals.reduce((s, g) => s + g.ikus.length, 0);
  const lines = [
    `Sub-unit (${doc.bab1.units.length}): ${doc.bab1.units.map((u) => u.name).join(', ')}`,
    `Target ${doc.meta.fiscalYear}: ${doc.bab1.targetAchievements.slice(0, 4).join('; ')}`,
    `SWOT: ${doc.bab2.strengths.length} S, ${doc.bab2.weaknesses.length} W, ${doc.bab2.opportunities.length} O, ${doc.bab2.threats.length} T`,
    `IKU (${totalIku} item): ${doc.bab3.strategicGoals
      .flatMap((g) => g.ikus)
      .slice(0, 8)
      .map((i) => `${i.code} ${i.name} (Target: ${i.target})`)
      .join('; ')}`,
    `Risiko (${doc.bab5.risks.length}): ${doc.bab5.risks
      .slice(0, 5)
      .map((r) => `[${r.level}] ${r.risk}`)
      .join('; ')}`,
  ];
  if (doc.sourceNotes?.trim()) {
    lines.push(`Catatan awal pengguna: ${doc.sourceNotes.trim()}`);
  }
  if (doc.clarifications && doc.clarifications.length > 0) {
    lines.push(
      `Klarifikasi tersimpan:\n${doc.clarifications
        .map((c) => `- ${c.question}: ${c.answer}`)
        .join('\n')}`
    );
  }
  return lines.join('\n');
}

export async function requestAiAdaptChat(params: {
  doc: RenjaDocument;
  messages: AiChatMessage[];
  files: ParsedSourceFile[];
}): Promise<string> {
  const { doc, messages, files } = params;
  const response = await fetch('/api/ai/adapt-chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: messages.map((m) => ({ role: m.role, text: m.text })),
      files: files.map((f) => ({
        slot: f.slot,
        name: f.name,
        mimeType: f.mimeType,
        kind: f.kind,
        content: f.content,
      })),
      meta: {
        title: doc.meta.title,
        departmentName: doc.meta.departmentName,
        organizationName: doc.meta.organizationName,
        fiscalYear: doc.meta.fiscalYear,
        previousYear: doc.meta.previousYear,
        subUnitsSummary: doc.meta.subUnitsSummary,
      },
      budgetSummary: buildBudgetSummary(doc),
      existingUnits: doc.bab1.units.map((u) => u.name),
      docDigest: buildDocDigest(doc),
    }),
  });

  const json = await response.json().catch(() => ({}));
  if (!response.ok || !json.ok || !json.reply) {
    throw new Error(json.error || `Gagal mengirim pesan chat (${response.status}).`);
  }
  return String(json.reply);
}

export async function requestAiAdaptation(params: {
  doc: RenjaDocument;
  mode: 'full' | 'section';
  section?: AiAdaptSection;
  instructions?: string;
  files?: ParsedSourceFile[];
  chatHistory?: AiChatMessage[];
}): Promise<RenjaDocument> {
  const { doc, mode, section = 'bab1', instructions = '', files = [], chatHistory = [] } = params;

  const response = await fetch('/api/ai/adapt-renja', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mode,
      section,
      meta: {
        title: doc.meta.title,
        departmentName: doc.meta.departmentName,
        organizationName: doc.meta.organizationName,
        organizationAddress: doc.meta.organizationAddress,
        city: doc.meta.city,
        documentDate: doc.meta.documentDate,
        fiscalYear: doc.meta.fiscalYear,
        previousYear: doc.meta.previousYear,
        renstraPeriod: doc.meta.renstraPeriod,
        skPpasNumber: doc.meta.skPpasNumber,
        subUnitsSummary: doc.meta.subUnitsSummary,
      },
      instructions,
      budgetSummary: buildBudgetSummary(doc),
      existingUnits: doc.bab1.units.map((u) => u.name),
      files: files.map((f) => ({
        slot: f.slot,
        name: f.name,
        mimeType: f.mimeType,
        kind: f.kind,
        content: f.content,
      })),
      chatHistory: chatHistory.map((m) => ({ role: m.role, text: m.text })),
    }),
  });

  const json = await response.json().catch(() => ({}));
  if (!response.ok || !json.ok) {
    throw new Error(json.error || `Permintaan AI gagal (${response.status}).`);
  }

  const d = json.data;
  const now = new Date().toISOString();

  if (mode === 'full') {
    const bab3Merged = applyBab3(doc, d.bab3 || {});
    return {
      ...doc,
      savedAt: now,
      preface: {
        ...doc.preface,
        paragraphs:
          Array.isArray(d.prefaceParagraphs) && d.prefaceParagraphs.length > 0
            ? d.prefaceParagraphs
            : doc.preface.paragraphs,
      },
      bab1: applyBab1(doc, d.bab1 || {}),
      bab2: applyBab2(doc, d.bab2 || {}),
      bab3: bab3Merged.bab3,
      bab4: applyBab4Narrative(doc, d.bab4Narrative || {}),
      bab5: applyBab5(doc, d.bab5 || {}),
      bab6: {
        ...doc.bab6,
        paragraphs:
          Array.isArray(d.bab6Paragraphs) && d.bab6Paragraphs.length > 0
            ? d.bab6Paragraphs
            : doc.bab6.paragraphs,
      },
      lampiran: {
        ...doc.lampiran,
        cascadingGroups: bab3Merged.cascadingGroups,
      },
    };
  }

  // Single section merge
  if (section === 'kata-pengantar') {
    return {
      ...doc,
      savedAt: now,
      preface: {
        ...doc.preface,
        paragraphs: Array.isArray(d.paragraphs) && d.paragraphs.length ? d.paragraphs : doc.preface.paragraphs,
      },
    };
  }
  if (section === 'bab1') return { ...doc, savedAt: now, bab1: applyBab1(doc, d) };
  if (section === 'bab2') return { ...doc, savedAt: now, bab2: applyBab2(doc, d) };
  if (section === 'bab3') {
    const merged = applyBab3(doc, d);
    return {
      ...doc,
      savedAt: now,
      bab3: merged.bab3,
      lampiran: { ...doc.lampiran, cascadingGroups: merged.cascadingGroups },
    };
  }
  if (section === 'bab4') return { ...doc, savedAt: now, bab4: applyBab4Narrative(doc, d) };
  if (section === 'bab5') return { ...doc, savedAt: now, bab5: applyBab5(doc, d) };
  if (section === 'bab6') {
    return {
      ...doc,
      savedAt: now,
      bab6: {
        ...doc.bab6,
        paragraphs: Array.isArray(d.paragraphs) && d.paragraphs.length ? d.paragraphs : doc.bab6.paragraphs,
      },
    };
  }

  return doc;
}
