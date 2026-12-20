import React, { useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronRight } from 'lucide-react';
import { Perspective, RenjaDocument, SwotFactor } from '../../types/renja';
import { formatPercent, formatRupiah, uid } from '../../utils/format';
import {
  CardBlock,
  FieldLabel,
  NumberInput,
  SectionHeader,
  StringListEditor,
  TextArea,
  TextInput,
} from './EditorShared';

interface EditorProps {
  doc: RenjaDocument;
  onChange: (updater: (prev: RenjaDocument) => RenjaDocument) => void;
}

const PERSPECTIVES: Perspective[] = [
  'Customer',
  'Financial',
  'Internal Business Process',
  'Learning and Growth',
];

export const Bab1Editor: React.FC<EditorProps> = ({ doc, onChange }) => {
  const { bab1, meta } = doc;
  const setBab1 = <K extends keyof typeof bab1>(key: K, val: (typeof bab1)[K]) => {
    onChange((prev) => ({ ...prev, bab1: { ...prev.bab1, [key]: val } }));
  };

  const revTargetSum = bab1.prevRevenueRows.reduce((s, r) => s + (r.target || 0), 0);
  const revRealSum = bab1.prevRevenueRows.reduce((s, r) => s + (r.realization || 0), 0);
  const budAllocSum = bab1.prevBudgetRows.reduce((s, r) => s + (r.allocation || 0), 0);
  const budRealSum = bab1.prevBudgetRows.reduce((s, r) => s + (r.realization || 0), 0);

  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="BAB I"
        title="Pendahuluan"
        description="Latar belakang, ruang lingkup unit, evaluasi tahun sebelumnya (Tabel 1–4), target capaian, tujuan, dan manfaat."
      />

      <CardBlock title="A. Latar Belakang">
        <StringListEditor
          items={bab1.latarBelakangParagraphs}
          onChange={(next) => setBab1('latarBelakangParagraphs', next)}
          addLabel="Tambah Paragraf"
          multiline
        />
      </CardBlock>

      <CardBlock
        title="Tabel 1 — Ruang Lingkup Unit"
        action={
          <button
            type="button"
            onClick={() =>
              setBab1('units', [
                ...bab1.units,
                { id: uid('u'), name: 'Unit Baru', mainFunction: '', ikuFocus: '' },
              ])
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B365D] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#142947]"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Unit
          </button>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="w-10 py-2 pr-2">No</th>
                <th className="w-48 py-2 pr-2">Unit</th>
                <th className="py-2 pr-2">Fungsi Utama</th>
                <th className="w-56 py-2 pr-2">IKU Fokus {meta.fiscalYear}</th>
                <th className="w-10 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bab1.units.map((u, idx) => (
                <tr key={u.id}>
                  <td className="py-2 pr-2 font-mono text-slate-500 tabular-nums">{idx + 1}</td>
                  <td className="py-2 pr-2">
                    <TextInput
                      value={u.name}
                      onChange={(e) => {
                        const copy = [...bab1.units];
                        copy[idx] = { ...u, name: e.target.value };
                        setBab1('units', copy);
                      }}
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <TextArea
                      rows={2}
                      value={u.mainFunction}
                      onChange={(e) => {
                        const copy = [...bab1.units];
                        copy[idx] = { ...u, mainFunction: e.target.value };
                        setBab1('units', copy);
                      }}
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <TextArea
                      rows={2}
                      value={u.ikuFocus}
                      onChange={(e) => {
                        const copy = [...bab1.units];
                        copy[idx] = { ...u, ikuFocus: e.target.value };
                        setBab1('units', copy);
                      }}
                    />
                  </td>
                  <td className="py-2 text-right">
                    <button
                      type="button"
                      onClick={() => setBab1('units', bab1.units.filter((x) => x.id !== u.id))}
                      className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardBlock>

      <CardBlock
        title={`Tabel 2 — Capaian IKU ${meta.previousYear}`}
        action={
          <button
            type="button"
            onClick={() =>
              setBab1('prevIkuRows', [
                ...bab1.prevIkuRows,
                { id: uid('pi'), indicator: '', target: '', realization: '', achievement: '' },
              ])
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Baris
          </button>
        }
      >
        <div className="mb-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="md:col-span-2">
            <FieldLabel>Narasi Pengantar</FieldLabel>
            <TextInput
              value={bab1.prevIkuIntro}
              onChange={(e) => setBab1('prevIkuIntro', e.target.value)}
            />
          </div>
          <div>
            <FieldLabel>Label Unit</FieldLabel>
            <TextInput
              value={bab1.prevIkuUnitLabel}
              onChange={(e) => setBab1('prevIkuUnitLabel', e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="py-2 pr-2">Indikator Kinerja Utama</th>
                <th className="w-36 py-2 pr-2">Target</th>
                <th className="w-40 py-2 pr-2">Realisasi</th>
                <th className="w-28 py-2 pr-2">Capaian</th>
                <th className="w-10 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bab1.prevIkuRows.map((row, idx) => (
                <tr key={row.id}>
                  <td className="py-2 pr-2">
                    <TextInput
                      value={row.indicator}
                      onChange={(e) => {
                        const copy = [...bab1.prevIkuRows];
                        copy[idx] = { ...row, indicator: e.target.value };
                        setBab1('prevIkuRows', copy);
                      }}
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <TextInput
                      value={row.target}
                      onChange={(e) => {
                        const copy = [...bab1.prevIkuRows];
                        copy[idx] = { ...row, target: e.target.value };
                        setBab1('prevIkuRows', copy);
                      }}
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <TextInput
                      value={row.realization}
                      onChange={(e) => {
                        const copy = [...bab1.prevIkuRows];
                        copy[idx] = { ...row, realization: e.target.value };
                        setBab1('prevIkuRows', copy);
                      }}
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <TextInput
                      value={row.achievement}
                      onChange={(e) => {
                        const copy = [...bab1.prevIkuRows];
                        copy[idx] = { ...row, achievement: e.target.value };
                        setBab1('prevIkuRows', copy);
                      }}
                    />
                  </td>
                  <td className="py-2 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        setBab1('prevIkuRows', bab1.prevIkuRows.filter((x) => x.id !== row.id))
                      }
                      className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardBlock>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <CardBlock
          title={`Tabel 3 — Rekap Pendapatan ${meta.previousYear}`}
          subtitle="Persentase capaian dihitung otomatis."
          action={
            <button
              type="button"
              onClick={() =>
                setBab1('prevRevenueRows', [
                  ...bab1.prevRevenueRows,
                  { id: uid('pr'), description: 'Unit Usaha', target: 0, realization: 0 },
                ])
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Plus className="h-3 w-3" /> Tambah
            </button>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="py-2 pr-2">Uraian</th>
                  <th className="w-32 py-2 pr-2 text-right">Target (Rp)</th>
                  <th className="w-32 py-2 pr-2 text-right">Realisasi (Rp)</th>
                  <th className="w-20 py-2 text-right">Capaian</th>
                  <th className="w-8" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bab1.prevRevenueRows.map((row, idx) => (
                  <tr key={row.id}>
                    <td className="py-1.5 pr-2">
                      <TextInput
                        value={row.description}
                        onChange={(e) => {
                          const copy = [...bab1.prevRevenueRows];
                          copy[idx] = { ...row, description: e.target.value };
                          setBab1('prevRevenueRows', copy);
                        }}
                      />
                    </td>
                    <td className="py-1.5 pr-2">
                      <NumberInput
                        value={row.target}
                        onChange={(val) => {
                          const copy = [...bab1.prevRevenueRows];
                          copy[idx] = { ...row, target: val };
                          setBab1('prevRevenueRows', copy);
                        }}
                      />
                    </td>
                    <td className="py-1.5 pr-2">
                      <NumberInput
                        value={row.realization}
                        onChange={(val) => {
                          const copy = [...bab1.prevRevenueRows];
                          copy[idx] = { ...row, realization: val };
                          setBab1('prevRevenueRows', copy);
                        }}
                      />
                    </td>
                    <td className="py-1.5 text-right font-mono text-xs tabular-nums">
                      {row.target ? formatPercent((row.realization / row.target) * 100) : '0%'}
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() =>
                          setBab1('prevRevenueRows', bab1.prevRevenueRows.filter((x) => x.id !== row.id))
                        }
                        className="p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-300 font-semibold text-slate-900">
                  <td className="py-2">Jumlah</td>
                  <td className="py-2 pr-2 text-right font-mono tabular-nums">{formatRupiah(revTargetSum)}</td>
                  <td className="py-2 pr-2 text-right font-mono tabular-nums">{formatRupiah(revRealSum)}</td>
                  <td className="py-2 text-right font-mono tabular-nums">
                    {revTargetSum ? formatPercent((revRealSum / revTargetSum) * 100) : '0%'}
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        </CardBlock>

        <CardBlock
          title={`Tabel 4 — Realisasi Serapan Anggaran ${meta.previousYear}`}
          subtitle="Persentase serapan dihitung otomatis."
          action={
            <button
              type="button"
              onClick={() =>
                setBab1('prevBudgetRows', [
                  ...bab1.prevBudgetRows,
                  { id: uid('pb'), indicator: 'Pos IKU', allocation: 0, realization: 0 },
                ])
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Plus className="h-3 w-3" /> Tambah
            </button>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="py-2 pr-2">Indikator / Pos</th>
                  <th className="w-32 py-2 pr-2 text-right">Alokasi (Rp)</th>
                  <th className="w-32 py-2 pr-2 text-right">Realisasi (Rp)</th>
                  <th className="w-20 py-2 text-right">Serapan</th>
                  <th className="w-8" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bab1.prevBudgetRows.map((row, idx) => (
                  <tr key={row.id}>
                    <td className="py-1.5 pr-2">
                      <TextInput
                        value={row.indicator}
                        onChange={(e) => {
                          const copy = [...bab1.prevBudgetRows];
                          copy[idx] = { ...row, indicator: e.target.value };
                          setBab1('prevBudgetRows', copy);
                        }}
                      />
                    </td>
                    <td className="py-1.5 pr-2">
                      <NumberInput
                        value={row.allocation}
                        onChange={(val) => {
                          const copy = [...bab1.prevBudgetRows];
                          copy[idx] = { ...row, allocation: val };
                          setBab1('prevBudgetRows', copy);
                        }}
                      />
                    </td>
                    <td className="py-1.5 pr-2">
                      <NumberInput
                        value={row.realization}
                        onChange={(val) => {
                          const copy = [...bab1.prevBudgetRows];
                          copy[idx] = { ...row, realization: val };
                          setBab1('prevBudgetRows', copy);
                        }}
                      />
                    </td>
                    <td className="py-1.5 text-right font-mono text-xs tabular-nums">
                      {row.allocation ? formatPercent((row.realization / row.allocation) * 100) : '0%'}
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() =>
                          setBab1('prevBudgetRows', bab1.prevBudgetRows.filter((x) => x.id !== row.id))
                        }
                        className="p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-300 font-semibold text-slate-900">
                  <td className="py-2">Jumlah</td>
                  <td className="py-2 pr-2 text-right font-mono tabular-nums">{formatRupiah(budAllocSum)}</td>
                  <td className="py-2 pr-2 text-right font-mono tabular-nums">{formatRupiah(budRealSum)}</td>
                  <td className="py-2 text-right font-mono tabular-nums">
                    {budAllocSum ? formatPercent((budRealSum / budAllocSum) * 100) : '0%'}
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        </CardBlock>
      </div>

      <CardBlock title={`3. Deskripsi yang Ingin Dicapai pada Tahun ${meta.fiscalYear}`}>
        <StringListEditor
          items={bab1.targetAchievements}
          onChange={(next) => setBab1('targetAchievements', next)}
          addLabel="Tambah Target"
          multiline
        />
      </CardBlock>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <CardBlock title="B. Tujuan">
          <StringListEditor
            items={bab1.objectives}
            onChange={(next) => setBab1('objectives', next)}
            addLabel="Tambah Tujuan"
            multiline
          />
        </CardBlock>
        <CardBlock title="C. Manfaat">
          <TextArea
            rows={5}
            value={bab1.benefits}
            onChange={(e) => setBab1('benefits', e.target.value)}
          />
        </CardBlock>
      </div>
    </div>
  );
};

export const Bab2Editor: React.FC<EditorProps> = ({ doc, onChange }) => {
  const { bab2 } = doc;
  const setBab2 = <K extends keyof typeof bab2>(key: K, val: (typeof bab2)[K]) => {
    onChange((prev) => ({ ...prev, bab2: { ...prev.bab2, [key]: val } }));
  };

  const renderFactorList = (
    title: string,
    key: 'strengths' | 'weaknesses' | 'opportunities' | 'threats',
    showTag: boolean
  ) => {
    const list: SwotFactor[] = bab2[key];
    return (
      <CardBlock
        title={title}
        action={
          <button
            type="button"
            onClick={() =>
              setBab2(key, [...list, { id: uid(key[0]), text: '', tag: showTag ? 'Man' : 'Eksternal' }])
            }
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3 w-3" /> Tambah
          </button>
        }
      >
        <div className="space-y-2">
          {list.map((item, idx) => (
            <div key={item.id} className="flex items-center gap-2">
              <TextInput
                value={item.text}
                onChange={(e) => {
                  const copy = [...list];
                  copy[idx] = { ...item, text: e.target.value };
                  setBab2(key, copy);
                }}
              />
              {showTag && (
                <select
                  value={item.tag}
                  onChange={(e) => {
                    const copy = [...list];
                    copy[idx] = { ...item, tag: e.target.value };
                    setBab2(key, copy);
                  }}
                  className="w-28 shrink-0 rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs text-slate-700 focus:border-[#1B365D] focus:outline-none"
                >
                  <option value="Man">Man</option>
                  <option value="Material">Material</option>
                  <option value="Money">Money</option>
                  <option value="Method">Method</option>
                  <option value="System">System</option>
                </select>
              )}
              <button
                type="button"
                onClick={() => setBab2(key, list.filter((x) => x.id !== item.id))}
                className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </CardBlock>
    );
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="BAB II"
        title="Analisis Kondisi Lingkungan (SWOT)"
        description="Analisis faktor internal (5M) dan eksternal beserta matriks strategi SO, WO, ST, dan WT (Tabel 5)."
      />
      <CardBlock title="Pengantar Analisis Lingkungan">
        <TextArea
          rows={2}
          value={bab2.intro}
          onChange={(e) => setBab2('intro', e.target.value)}
        />
      </CardBlock>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {renderFactorList('Kekuatan (Strengths)', 'strengths', true)}
        {renderFactorList('Kelemahan (Weaknesses)', 'weaknesses', true)}
        {renderFactorList('Peluang (Opportunities)', 'opportunities', false)}
        {renderFactorList('Ancaman / Tantangan (Threats)', 'threats', false)}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <CardBlock title="Strategi SO (Kekuatan + Peluang)">
          <StringListEditor
            items={bab2.strategySO}
            onChange={(next) => setBab2('strategySO', next)}
            addLabel="Tambah Strategi SO"
          />
        </CardBlock>
        <CardBlock title="Strategi WO (Kelemahan + Peluang)">
          <StringListEditor
            items={bab2.strategyWO}
            onChange={(next) => setBab2('strategyWO', next)}
            addLabel="Tambah Strategi WO"
          />
        </CardBlock>
        <CardBlock title="Strategi ST (Kekuatan + Ancaman)">
          <StringListEditor
            items={bab2.strategyST}
            onChange={(next) => setBab2('strategyST', next)}
            addLabel="Tambah Strategi ST"
          />
        </CardBlock>
        <CardBlock title="Strategi WT (Kelemahan + Ancaman)">
          <StringListEditor
            items={bab2.strategyWT}
            onChange={(next) => setBab2('strategyWT', next)}
            addLabel="Tambah Strategi WT"
          />
        </CardBlock>
      </div>
    </div>
  );
};

export const Bab3Editor: React.FC<EditorProps> = ({ doc, onChange }) => {
  const { bab3, meta } = doc;
  const [expandedIkuId, setExpandedIkuId] = useState<string | null>(
    bab3.strategicGoals[0]?.ikus[0]?.id || null
  );

  const setBab3 = <K extends keyof typeof bab3>(key: K, val: (typeof bab3)[K]) => {
    onChange((prev) => ({ ...prev, bab3: { ...prev.bab3, [key]: val } }));
  };

  const updateGoal = (goalId: string, updater: (g: (typeof bab3.strategicGoals)[0]) => (typeof bab3.strategicGoals)[0]) => {
    setBab3(
      'strategicGoals',
      bab3.strategicGoals.map((g) => (g.id === goalId ? updater(g) : g))
    );
  };

  const totalIkus = bab3.strategicGoals.reduce((s, g) => s + g.ikus.length, 0);

  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="BAB III"
        title="Grand Strategy & IKU"
        description={`Peta Strategi Balanced Scorecard (Tabel 6) beserta ${bab3.strategicGoals.length} kelompok sasaran strategis dan ${totalIkus} Indikator Kinerja Utama.`}
      />

      <CardBlock
        title={`Tabel 6 — Peta Strategi ${meta.fiscalYear}`}
        action={
          <button
            type="button"
            onClick={() =>
              setBab3('strategyMap', [
                ...bab3.strategyMap,
                { id: uid('sm'), perspective: 'Customer', ssuList: [''], ikuSummary: '' },
              ])
            }
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3 w-3" /> Tambah Baris
          </button>
        }
      >
        <div className="space-y-3">
          {bab3.strategyMap.map((row, idx) => (
            <div key={row.id} className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50/50 p-3 md:grid-cols-12">
              <div className="md:col-span-3">
                <FieldLabel>Perspektif</FieldLabel>
                <select
                  value={row.perspective}
                  onChange={(e) => {
                    const copy = [...bab3.strategyMap];
                    copy[idx] = { ...row, perspective: e.target.value as Perspective };
                    setBab3('strategyMap', copy);
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-800"
                >
                  {PERSPECTIVES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-5">
                <FieldLabel>Sasaran Strategis Unit (1 baris = 1 SSU)</FieldLabel>
                <TextArea
                  rows={2}
                  value={row.ssuList.join('\n')}
                  onChange={(e) => {
                    const copy = [...bab3.strategyMap];
                    copy[idx] = { ...row, ssuList: e.target.value.split('\n') };
                    setBab3('strategyMap', copy);
                  }}
                />
              </div>
              <div className="md:col-span-3">
                <FieldLabel>Ringkasan IKU Utama</FieldLabel>
                <TextArea
                  rows={2}
                  value={row.ikuSummary}
                  onChange={(e) => {
                    const copy = [...bab3.strategyMap];
                    copy[idx] = { ...row, ikuSummary: e.target.value };
                    setBab3('strategyMap', copy);
                  }}
                />
              </div>
              <div className="flex items-end justify-end md:col-span-1">
                <button
                  type="button"
                  onClick={() => setBab3('strategyMap', bab3.strategyMap.filter((x) => x.id !== row.id))}
                  className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </CardBlock>

      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-slate-900">
          Daftar Sasaran Strategis & Kartu IKU ({totalIkus})
        </h3>
        <button
          type="button"
          onClick={() =>
            setBab3('strategicGoals', [
              ...bab3.strategicGoals,
              {
                id: uid('sg'),
                number: bab3.strategicGoals.length + 1,
                perspective: 'Internal Business Process',
                title: 'Sasaran Strategis Baru',
                ikus: [],
              },
            ])
          }
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B365D] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#142947]"
        >
          <Plus className="h-3.5 w-3.5" />
          Tambah Kelompok Sasaran
        </button>
      </div>

      <div className="space-y-4">
        {bab3.strategicGoals.map((goal) => (
          <CardBlock key={goal.id} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <div className="md:col-span-3">
                <FieldLabel>Perspektif</FieldLabel>
                <select
                  value={goal.perspective}
                  onChange={(e) =>
                    updateGoal(goal.id, (g) => ({ ...g, perspective: e.target.value as Perspective }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-800"
                >
                  {PERSPECTIVES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-7">
                <FieldLabel>Judul Sasaran Strategis {goal.number}</FieldLabel>
                <TextInput
                  value={goal.title}
                  onChange={(e) => updateGoal(goal.id, (g) => ({ ...g, title: e.target.value }))}
                />
              </div>
              <div className="flex items-end justify-end gap-2 md:col-span-2">
                <button
                  type="button"
                  onClick={() => {
                    const nextNum = totalIkus + 1;
                    const newId = uid('iku');
                    updateGoal(goal.id, (g) => ({
                      ...g,
                      ikus: [
                        ...g.ikus,
                        {
                          id: newId,
                          number: nextNum,
                          code: `IKU.${nextNum}`,
                          name: 'Indikator Kinerja Baru',
                          description: '',
                          target: '100%',
                          pic: 'Seluruh unit',
                          planning: [''],
                          execution: [''],
                          evaluation: [''],
                        },
                      ],
                    }));
                    setExpandedIkuId(newId);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  <Plus className="h-3 w-3" /> IKU
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setBab3('strategicGoals', bab3.strategicGoals.filter((x) => x.id !== goal.id))
                  }
                  className="rounded p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="divide-y divide-slate-200 rounded-lg border border-slate-200">
              {goal.ikus.map((iku) => {
                const isOpen = expandedIkuId === iku.id;
                return (
                  <div key={iku.id}>
                    <div className="flex items-center justify-between gap-2 bg-[#EDF2F7]/70 px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() => setExpandedIkuId(isOpen ? null : iku.id)}
                        className="flex flex-1 items-center gap-2 text-left text-sm font-medium text-slate-900"
                      >
                        {isOpen ? (
                          <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
                        ) : (
                          <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
                        )}
                        <span className="truncate">
                          IKU {iku.number}: {iku.name} ({iku.code})
                        </span>
                      </button>
                      <span className="hidden text-xs text-slate-500 sm:inline whitespace-nowrap">
                        Target: {iku.target.slice(0, 28)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateGoal(goal.id, (g) => ({
                            ...g,
                            ikus: g.ikus.filter((x) => x.id !== iku.id),
                          }))
                        }
                        className="rounded p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {isOpen && (
                      <div className="space-y-4 bg-white p-4">
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                          <div className="md:col-span-2">
                            <FieldLabel>Kode IKU</FieldLabel>
                            <TextInput
                              value={iku.code}
                              onChange={(e) =>
                                updateGoal(goal.id, (g) => ({
                                  ...g,
                                  ikus: g.ikus.map((x) =>
                                    x.id === iku.id ? { ...x, code: e.target.value } : x
                                  ),
                                }))
                              }
                            />
                          </div>
                          <div className="md:col-span-6">
                            <FieldLabel>Nama IKU</FieldLabel>
                            <TextInput
                              value={iku.name}
                              onChange={(e) =>
                                updateGoal(goal.id, (g) => ({
                                  ...g,
                                  ikus: g.ikus.map((x) =>
                                    x.id === iku.id ? { ...x, name: e.target.value } : x
                                  ),
                                }))
                              }
                            />
                          </div>
                          <div className="md:col-span-4">
                            <FieldLabel>Target {meta.fiscalYear}</FieldLabel>
                            <TextInput
                              value={iku.target}
                              onChange={(e) =>
                                updateGoal(goal.id, (g) => ({
                                  ...g,
                                  ikus: g.ikus.map((x) =>
                                    x.id === iku.id ? { ...x, target: e.target.value } : x
                                  ),
                                }))
                              }
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                          <div className="md:col-span-8">
                            <FieldLabel>Deskripsi IKU</FieldLabel>
                            <TextArea
                              rows={2}
                              value={iku.description}
                              onChange={(e) =>
                                updateGoal(goal.id, (g) => ({
                                  ...g,
                                  ikus: g.ikus.map((x) =>
                                    x.id === iku.id ? { ...x, description: e.target.value } : x
                                  ),
                                }))
                              }
                            />
                          </div>
                          <div className="md:col-span-4">
                            <FieldLabel>PIC IKU</FieldLabel>
                            <TextInput
                              value={iku.pic}
                              onChange={(e) =>
                                updateGoal(goal.id, (g) => ({
                                  ...g,
                                  ikus: g.ikus.map((x) =>
                                    x.id === iku.id ? { ...x, pic: e.target.value } : x
                                  ),
                                }))
                              }
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 gap-4 pt-2 lg:grid-cols-3">
                          <div>
                            <FieldLabel>1) Perencanaan</FieldLabel>
                            <StringListEditor
                              items={iku.planning}
                              onChange={(next) =>
                                updateGoal(goal.id, (g) => ({
                                  ...g,
                                  ikus: g.ikus.map((x) =>
                                    x.id === iku.id ? { ...x, planning: next } : x
                                  ),
                                }))
                              }
                              addLabel="Tambah"
                            />
                          </div>
                          <div>
                            <FieldLabel>2) Pelaksanaan</FieldLabel>
                            <StringListEditor
                              items={iku.execution}
                              onChange={(next) =>
                                updateGoal(goal.id, (g) => ({
                                  ...g,
                                  ikus: g.ikus.map((x) =>
                                    x.id === iku.id ? { ...x, execution: next } : x
                                  ),
                                }))
                              }
                              addLabel="Tambah"
                            />
                          </div>
                          <div>
                            <FieldLabel>3) Evaluasi</FieldLabel>
                            <StringListEditor
                              items={iku.evaluation}
                              onChange={(next) =>
                                updateGoal(goal.id, (g) => ({
                                  ...g,
                                  ikus: g.ikus.map((x) =>
                                    x.id === iku.id ? { ...x, evaluation: next } : x
                                  ),
                                }))
                              }
                              addLabel="Tambah"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardBlock>
        ))}
      </div>
    </div>
  );
};
