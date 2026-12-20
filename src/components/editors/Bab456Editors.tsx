import React from 'react';
import { Plus, Trash2, AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';
import { RenjaDocument, RiskLevel } from '../../types/renja';
import { formatPercent, formatRupiah, sumPpasGroup, uid } from '../../utils/format';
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

export const Bab4Editor: React.FC<EditorProps> = ({ doc, onChange }) => {
  const { bab4, meta, lampiran } = doc;
  const setBab4 = <K extends keyof typeof bab4>(key: K, val: (typeof bab4)[K]) => {
    onChange((prev) => ({ ...prev, bab4: { ...prev.bab4, [key]: val } }));
  };

  const totalPpas = bab4.unitBudgets.reduce((s, r) => s + (r.ppasAmount || 0), 0);
  const totalCategory = bab4.categories.reduce((s, r) => s + (r.amount || 0), 0);
  const detailPpasTotal = bab4.detailComparisons.reduce((s, r) => s + (r.ppasAmount || 0), 0);
  const detailRabTotal = bab4.detailComparisons.reduce((s, r) => s + (r.rabAmount || 0), 0);

  const syncFromLampiranB = () => {
    const derived = lampiran.ppasUnitGroups.map((grp) => ({
      id: uid('ub'),
      unitName: grp.unitName,
      ppasAmount: sumPpasGroup(grp.items),
    }));
    if (derived.length > 0) {
      setBab4('unitBudgets', derived);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="BAB IV"
        title="Rencana Keuangan & PPAS"
        description="Seluruh persentase porsi, total pagu, dan selisih RAB vs PPAS dihitung secara otomatis."
      />

      {/* Quick Budget Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Total Pagu Departemen (PPAS {meta.fiscalYear})</p>
          <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
            {formatRupiah(totalPpas)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            {meta.totalFoundationBudget > 0
              ? `${formatPercent((totalPpas / meta.totalFoundationBudget) * 100)} dari total anggaran induk`
              : 'Atur total anggaran induk di Sampul'}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Total Kategori Anggaran (Tabel 8)</p>
          <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
            {formatRupiah(totalCategory)}
          </p>
          <p
            className={`mt-0.5 flex items-center gap-1 text-xs ${
              totalCategory === totalPpas ? 'text-emerald-700' : 'text-amber-700'
            }`}
          >
            {totalCategory === totalPpas ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" /> Seimbang dengan Tabel 7
              </>
            ) : (
              <>
                <AlertTriangle className="h-3.5 w-3.5" /> Selisih {formatRupiah(totalPpas - totalCategory)}
              </>
            )}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Unit Melebihi Pagu (Tabel 9)</p>
          <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
            {bab4.rabComparisons.filter((r) => r.rabAmount > r.ppasAmount).length} Unit
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {bab4.rabComparisons.filter((r) => r.rabAmount > r.ppasAmount).length > 0
              ? 'Perlu rasionalisasi sebelum pengesahan'
              : 'Semua unit sesuai pagu'}
          </p>
        </div>
      </div>

      <CardBlock title="Narasi Pengantar BAB IV">
        <TextArea
          rows={3}
          value={bab4.introText}
          onChange={(e) => setBab4('introText', e.target.value)}
        />
      </CardBlock>

      <CardBlock
        title={`Tabel 7 — Pagu Anggaran (PPAS) ${meta.fiscalYear} per Unit`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={syncFromLampiranB}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              title="Ambil jumlah total tiap unit dari Lampiran B"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Sinkron dari Lampiran B
            </button>
            <button
              type="button"
              onClick={() =>
                setBab4('unitBudgets', [
                  ...bab4.unitBudgets,
                  { id: uid('ub'), unitName: 'Unit Baru', ppasAmount: 0 },
                ])
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B365D] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#142947] whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah Unit
            </button>
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="w-10 py-2">No</th>
                <th className="py-2 pr-3">Unit</th>
                <th className="w-48 py-2 pr-3 text-right">PPAS {meta.fiscalYear} (Rp)</th>
                <th className="w-28 py-2 pr-3 text-right">Porsi Dept.</th>
                <th className="w-28 py-2 pr-3 text-right">Porsi Yayasan</th>
                <th className="w-10 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bab4.unitBudgets.map((row, idx) => (
                <tr key={row.id}>
                  <td className="py-1.5 font-mono text-slate-500 tabular-nums">{idx + 1}</td>
                  <td className="py-1.5 pr-3">
                    <TextInput
                      value={row.unitName}
                      onChange={(e) => {
                        const copy = [...bab4.unitBudgets];
                        copy[idx] = { ...row, unitName: e.target.value };
                        setBab4('unitBudgets', copy);
                      }}
                    />
                  </td>
                  <td className="py-1.5 pr-3">
                    <NumberInput
                      value={row.ppasAmount}
                      onChange={(val) => {
                        const copy = [...bab4.unitBudgets];
                        copy[idx] = { ...row, ppasAmount: val };
                        setBab4('unitBudgets', copy);
                      }}
                    />
                  </td>
                  <td className="py-1.5 pr-3 text-right font-mono tabular-nums text-slate-700">
                    {totalPpas > 0 ? formatPercent((row.ppasAmount / totalPpas) * 100) : '0%'}
                  </td>
                  <td className="py-1.5 pr-3 text-right font-mono tabular-nums text-slate-700">
                    {meta.totalFoundationBudget > 0
                      ? formatPercent((row.ppasAmount / meta.totalFoundationBudget) * 100)
                      : '0%'}
                  </td>
                  <td className="py-1.5 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        setBab4('unitBudgets', bab4.unitBudgets.filter((x) => x.id !== row.id))
                      }
                      className="rounded p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-300 font-semibold text-slate-900">
                <td colSpan={2} className="py-2">Jumlah</td>
                <td className="py-2 pr-3 text-right font-mono tabular-nums">{formatRupiah(totalPpas)}</td>
                <td className="py-2 pr-3 text-right font-mono tabular-nums">100%</td>
                <td className="py-2 pr-3 text-right font-mono tabular-nums">
                  {meta.totalFoundationBudget > 0
                    ? formatPercent((totalPpas / meta.totalFoundationBudget) * 100)
                    : '0%'}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
        <div className="mt-4">
          <FieldLabel>Catatan di bawah Tabel 7</FieldLabel>
          <TextInput
            value={bab4.unitBudgetsNote}
            onChange={(e) => setBab4('unitBudgetsNote', e.target.value)}
          />
        </div>
      </CardBlock>

      <CardBlock
        title="Tabel 8 — Sebaran Anggaran Berdasarkan Kategori"
        action={
          <button
            type="button"
            onClick={() =>
              setBab4('categories', [
                ...bab4.categories,
                { id: uid('cat'), category: 'Kategori Baru', amount: 0 },
              ])
            }
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" /> Tambah Kategori
          </button>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="w-10 py-2">No</th>
                <th className="py-2 pr-3">Kategori Anggaran</th>
                <th className="w-48 py-2 pr-3 text-right">Jumlah (Rp)</th>
                <th className="w-24 py-2 pr-3 text-right">Porsi</th>
                <th className="w-10" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bab4.categories.map((row, idx) => (
                <tr key={row.id}>
                  <td className="py-1.5 font-mono text-slate-500 tabular-nums">{idx + 1}</td>
                  <td className="py-1.5 pr-3">
                    <TextInput
                      value={row.category}
                      onChange={(e) => {
                        const copy = [...bab4.categories];
                        copy[idx] = { ...row, category: e.target.value };
                        setBab4('categories', copy);
                      }}
                    />
                  </td>
                  <td className="py-1.5 pr-3">
                    <NumberInput
                      value={row.amount}
                      onChange={(val) => {
                        const copy = [...bab4.categories];
                        copy[idx] = { ...row, amount: val };
                        setBab4('categories', copy);
                      }}
                    />
                  </td>
                  <td className="py-1.5 pr-3 text-right font-mono tabular-nums text-slate-700">
                    {totalCategory > 0 ? formatPercent((row.amount / totalCategory) * 100) : '0%'}
                  </td>
                  <td className="py-1.5 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        setBab4('categories', bab4.categories.filter((x) => x.id !== row.id))
                      }
                      className="rounded p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-300 font-semibold text-slate-900">
                <td colSpan={2} className="py-2">Jumlah</td>
                <td className="py-2 pr-3 text-right font-mono tabular-nums">{formatRupiah(totalCategory)}</td>
                <td className="py-2 pr-3 text-right font-mono tabular-nums">100%</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
        <div className="mt-4">
          <FieldLabel>Catatan di bawah Tabel 8</FieldLabel>
          <TextInput
            value={bab4.categoriesNote}
            onChange={(e) => setBab4('categoriesNote', e.target.value)}
          />
        </div>
      </CardBlock>

      <CardBlock
        title={`Tabel 9 — Perbandingan PPAS dan RAB Usulan ${meta.fiscalYear}`}
        action={
          <button
            type="button"
            onClick={() =>
              setBab4('rabComparisons', [
                ...bab4.rabComparisons,
                { id: uid('rc'), unitName: 'Unit Baru', ppasAmount: 0, rabAmount: 0, note: '' },
              ])
            }
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" /> Tambah Baris
          </button>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="w-40 py-2 pr-2">Unit</th>
                <th className="w-36 py-2 pr-2 text-right">PPAS (Rp)</th>
                <th className="w-36 py-2 pr-2 text-right">RAB Usulan (Rp)</th>
                <th className="w-36 py-2 pr-2 text-right">Selisih (Rp)</th>
                <th className="py-2 pr-2">Keterangan</th>
                <th className="w-10" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bab4.rabComparisons.map((row, idx) => {
                const diff = row.ppasAmount - row.rabAmount;
                return (
                  <tr key={row.id}>
                    <td className="py-1.5 pr-2">
                      <TextInput
                        value={row.unitName}
                        onChange={(e) => {
                          const copy = [...bab4.rabComparisons];
                          copy[idx] = { ...row, unitName: e.target.value };
                          setBab4('rabComparisons', copy);
                        }}
                      />
                    </td>
                    <td className="py-1.5 pr-2">
                      <NumberInput
                        value={row.ppasAmount}
                        onChange={(val) => {
                          const copy = [...bab4.rabComparisons];
                          copy[idx] = { ...row, ppasAmount: val };
                          setBab4('rabComparisons', copy);
                        }}
                      />
                    </td>
                    <td className="py-1.5 pr-2">
                      <NumberInput
                        value={row.rabAmount}
                        onChange={(val) => {
                          const copy = [...bab4.rabComparisons];
                          copy[idx] = { ...row, rabAmount: val };
                          setBab4('rabComparisons', copy);
                        }}
                      />
                    </td>
                    <td
                      className={`py-1.5 pr-2 text-right font-mono tabular-nums font-medium ${
                        diff < 0 ? 'text-red-700' : 'text-slate-700'
                      }`}
                    >
                      {formatRupiah(diff)}
                    </td>
                    <td className="py-1.5 pr-2">
                      <TextInput
                        value={row.note}
                        onChange={(e) => {
                          const copy = [...bab4.rabComparisons];
                          copy[idx] = { ...row, note: e.target.value };
                          setBab4('rabComparisons', copy);
                        }}
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() =>
                          setBab4('rabComparisons', bab4.rabComparisons.filter((x) => x.id !== row.id))
                        }
                        className="p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardBlock>

      <CardBlock
        title={`Tabel 10 — ${bab4.detailComparisonTitle}`}
        action={
          <button
            type="button"
            onClick={() =>
              setBab4('detailComparisons', [
                ...bab4.detailComparisons,
                { id: uid('dc'), posName: 'Pos Baru', ppasAmount: 0, rabAmount: 0 },
              ])
            }
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" /> Tambah Pos
          </button>
        }
      >
        <div className="mb-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <FieldLabel>Judul Tabel 10</FieldLabel>
            <TextInput
              value={bab4.detailComparisonTitle}
              onChange={(e) => setBab4('detailComparisonTitle', e.target.value)}
            />
          </div>
          <div>
            <FieldLabel>Catatan Tabel 10</FieldLabel>
            <TextInput
              value={bab4.detailComparisonNote}
              onChange={(e) => setBab4('detailComparisonNote', e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="py-2 pr-2">Pos Anggaran</th>
                <th className="w-40 py-2 pr-2 text-right">PPAS (Rp)</th>
                <th className="w-40 py-2 pr-2 text-right">RAB Usulan (Rp)</th>
                <th className="w-40 py-2 pr-2 text-right">Selisih (Rp)</th>
                <th className="w-10" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bab4.detailComparisons.map((row, idx) => {
                const diff = row.ppasAmount - row.rabAmount;
                return (
                  <tr key={row.id}>
                    <td className="py-1.5 pr-2">
                      <TextInput
                        value={row.posName}
                        onChange={(e) => {
                          const copy = [...bab4.detailComparisons];
                          copy[idx] = { ...row, posName: e.target.value };
                          setBab4('detailComparisons', copy);
                        }}
                      />
                    </td>
                    <td className="py-1.5 pr-2">
                      <NumberInput
                        value={row.ppasAmount}
                        onChange={(val) => {
                          const copy = [...bab4.detailComparisons];
                          copy[idx] = { ...row, ppasAmount: val };
                          setBab4('detailComparisons', copy);
                        }}
                      />
                    </td>
                    <td className="py-1.5 pr-2">
                      <NumberInput
                        value={row.rabAmount}
                        onChange={(val) => {
                          const copy = [...bab4.detailComparisons];
                          copy[idx] = { ...row, rabAmount: val };
                          setBab4('detailComparisons', copy);
                        }}
                      />
                    </td>
                    <td
                      className={`py-1.5 pr-2 text-right font-mono tabular-nums ${
                        diff < 0 ? 'font-medium text-red-700' : 'text-slate-700'
                      }`}
                    >
                      {formatRupiah(diff)}
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() =>
                          setBab4(
                            'detailComparisons',
                            bab4.detailComparisons.filter((x) => x.id !== row.id)
                          )
                        }
                        className="p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-300 font-semibold text-slate-900">
                <td className="py-2">Jumlah</td>
                <td className="py-2 pr-2 text-right font-mono tabular-nums">{formatRupiah(detailPpasTotal)}</td>
                <td className="py-2 pr-2 text-right font-mono tabular-nums">{formatRupiah(detailRabTotal)}</td>
                <td className="py-2 pr-2 text-right font-mono tabular-nums">
                  {formatRupiah(detailPpasTotal - detailRabTotal)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </CardBlock>

      <CardBlock
        title={`Tabel 11 — Sumber Pendapatan ${meta.departmentName}`}
        action={
          <button
            type="button"
            onClick={() =>
              setBab4('revenueSources', [
                ...bab4.revenueSources,
                { id: uid('rs'), unitName: '', source: '', note: '' },
              ])
            }
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" /> Tambah Sumber
          </button>
        }
      >
        <div className="space-y-3">
          {bab4.revenueSources.map((row, idx) => (
            <div key={row.id} className="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-slate-50/40 p-3 md:grid-cols-12">
              <div className="md:col-span-3">
                <FieldLabel>Unit</FieldLabel>
                <TextInput
                  value={row.unitName}
                  onChange={(e) => {
                    const copy = [...bab4.revenueSources];
                    copy[idx] = { ...row, unitName: e.target.value };
                    setBab4('revenueSources', copy);
                  }}
                />
              </div>
              <div className="md:col-span-4">
                <FieldLabel>Sumber Pendapatan</FieldLabel>
                <TextInput
                  value={row.source}
                  onChange={(e) => {
                    const copy = [...bab4.revenueSources];
                    copy[idx] = { ...row, source: e.target.value };
                    setBab4('revenueSources', copy);
                  }}
                />
              </div>
              <div className="md:col-span-4">
                <FieldLabel>Keterangan</FieldLabel>
                <TextInput
                  value={row.note}
                  onChange={(e) => {
                    const copy = [...bab4.revenueSources];
                    copy[idx] = { ...row, note: e.target.value };
                    setBab4('revenueSources', copy);
                  }}
                />
              </div>
              <div className="flex items-end justify-end md:col-span-1">
                <button
                  type="button"
                  onClick={() =>
                    setBab4('revenueSources', bab4.revenueSources.filter((x) => x.id !== row.id))
                  }
                  className="rounded p-2 text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </CardBlock>
    </div>
  );
};

export const Bab5Editor: React.FC<EditorProps> = ({ doc, onChange }) => {
  const { bab5 } = doc;
  const setBab5 = <K extends keyof typeof bab5>(key: K, val: (typeof bab5)[K]) => {
    onChange((prev) => ({ ...prev, bab5: { ...prev.bab5, [key]: val } }));
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="BAB V"
        title="Analisis Risiko & Mitigasi"
        description="Identifikasi risiko operasional, penyebab, dampak, tingkat risiko, rencana mitigasi, dan PIC (Tabel 12)."
        rightSlot={
          <button
            type="button"
            onClick={() =>
              setBab5('risks', [
                ...bab5.risks,
                {
                  id: uid('rk'),
                  risk: '',
                  cause: '',
                  impact: '',
                  level: 'Sedang',
                  mitigation: '',
                  pic: '',
                },
              ])
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B365D] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#142947] whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Risiko
          </button>
        }
      />

      <CardBlock title="Pengantar Analisis Risiko">
        <TextArea
          rows={2}
          value={bab5.intro}
          onChange={(e) => setBab5('intro', e.target.value)}
        />
      </CardBlock>

      <div className="space-y-3">
        {bab5.risks.map((row, idx) => (
          <CardBlock key={row.id} className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Risiko #{idx + 1} · Tingkat: {row.level}
              </span>
              <button
                type="button"
                onClick={() => setBab5('risks', bab5.risks.filter((x) => x.id !== row.id))}
                className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <div className="md:col-span-5">
                <FieldLabel>Risiko</FieldLabel>
                <TextInput
                  value={row.risk}
                  onChange={(e) => {
                    const copy = [...bab5.risks];
                    copy[idx] = { ...row, risk: e.target.value };
                    setBab5('risks', copy);
                  }}
                />
              </div>
              <div className="md:col-span-3">
                <FieldLabel>Tingkat Risiko</FieldLabel>
                <select
                  value={row.level}
                  onChange={(e) => {
                    const copy = [...bab5.risks];
                    copy[idx] = { ...row, level: e.target.value as RiskLevel };
                    setBab5('risks', copy);
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="Tinggi">Tinggi</option>
                  <option value="Sedang">Sedang</option>
                  <option value="Rendah">Rendah</option>
                </select>
              </div>
              <div className="md:col-span-4">
                <FieldLabel>PIC</FieldLabel>
                <TextInput
                  value={row.pic}
                  onChange={(e) => {
                    const copy = [...bab5.risks];
                    copy[idx] = { ...row, pic: e.target.value };
                    setBab5('risks', copy);
                  }}
                />
              </div>
              <div className="md:col-span-4">
                <FieldLabel>Penyebab</FieldLabel>
                <TextArea
                  rows={2}
                  value={row.cause}
                  onChange={(e) => {
                    const copy = [...bab5.risks];
                    copy[idx] = { ...row, cause: e.target.value };
                    setBab5('risks', copy);
                  }}
                />
              </div>
              <div className="md:col-span-4">
                <FieldLabel>Dampak</FieldLabel>
                <TextArea
                  rows={2}
                  value={row.impact}
                  onChange={(e) => {
                    const copy = [...bab5.risks];
                    copy[idx] = { ...row, impact: e.target.value };
                    setBab5('risks', copy);
                  }}
                />
              </div>
              <div className="md:col-span-4">
                <FieldLabel>Rencana Mitigasi</FieldLabel>
                <TextArea
                  rows={2}
                  value={row.mitigation}
                  onChange={(e) => {
                    const copy = [...bab5.risks];
                    copy[idx] = { ...row, mitigation: e.target.value };
                    setBab5('risks', copy);
                  }}
                />
              </div>
            </div>
          </CardBlock>
        ))}
      </div>
    </div>
  );
};

export const Bab6Editor: React.FC<EditorProps> = ({ doc, onChange }) => {
  const { bab6 } = doc;
  const setBab6 = <K extends keyof typeof bab6>(key: K, val: (typeof bab6)[K]) => {
    onChange((prev) => ({ ...prev, bab6: { ...prev.bab6, [key]: val } }));
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="BAB VI"
        title="Penutup"
        description="Paragraf penutup dokumen Renja dan blok penandatangan pimpinan unit."
      />
      <CardBlock title="Paragraf Penutup">
        <StringListEditor
          items={bab6.paragraphs}
          onChange={(next) => setBab6('paragraphs', next)}
          addLabel="Tambah Paragraf"
          multiline
        />
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <FieldLabel>Jabatan Penandatangan</FieldLabel>
            <TextInput
              value={bab6.signerRole}
              onChange={(e) => setBab6('signerRole', e.target.value)}
            />
          </div>
          <div>
            <FieldLabel>Nama Penandatangan</FieldLabel>
            <TextInput
              value={bab6.signerName}
              onChange={(e) => setBab6('signerName', e.target.value)}
            />
          </div>
        </div>
      </CardBlock>
    </div>
  );
};
