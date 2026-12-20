import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { RenjaDocument } from '../../types/renja';
import { formatRupiah, sumPpasGroup, uid } from '../../utils/format';
import { CardBlock, FieldLabel, NumberInput, SectionHeader, TextInput } from './EditorShared';

interface EditorProps {
  doc: RenjaDocument;
  onChange: (updater: (prev: RenjaDocument) => RenjaDocument) => void;
}

export const LampiranAEditor: React.FC<EditorProps> = ({ doc, onChange }) => {
  const { lampiran, meta } = doc;
  const setLampiran = <K extends keyof typeof lampiran>(key: K, val: (typeof lampiran)[K]) => {
    onChange((prev) => ({ ...prev, lampiran: { ...prev.lampiran, [key]: val } }));
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="Lampiran A"
        title="Matriks Cascading Sasaran Strategis & IKU"
        description={`Pemetaan kode IKU, PIC unit, dan perbandingan target ${meta.previousYear} vs ${meta.fiscalYear}.`}
        rightSlot={
          <button
            type="button"
            onClick={() =>
              setLampiran('cascadingGroups', [
                ...lampiran.cascadingGroups,
                { id: uid('cg'), header: 'PERSPEKTIF / SASARAN BARU', items: [] },
              ])
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B365D] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#142947]"
          >
            <Plus className="h-3.5 w-3.5" /> Tambah Kelompok
          </button>
        }
      />

      {lampiran.cascadingGroups.map((grp, gIdx) => (
        <CardBlock key={grp.id} className="space-y-3">
          <div className="flex items-center gap-2">
            <TextInput
              value={grp.header}
              onChange={(e) => {
                const copy = [...lampiran.cascadingGroups];
                copy[gIdx] = { ...grp, header: e.target.value };
                setLampiran('cascadingGroups', copy);
              }}
              className="font-semibold"
            />
            <button
              type="button"
              onClick={() => {
                const copy = [...lampiran.cascadingGroups];
                copy[gIdx] = {
                  ...grp,
                  items: [
                    ...grp.items,
                    { id: uid('ci'), code: '', name: '', pic: '', targetPrev: '', targetCurrent: '' },
                  ],
                };
                setLampiran('cascadingGroups', copy);
              }}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Plus className="h-3 w-3" /> IKU
            </button>
            <button
              type="button"
              onClick={() =>
                setLampiran(
                  'cascadingGroups',
                  lampiran.cascadingGroups.filter((x) => x.id !== grp.id)
                )
              }
              className="rounded p-2 text-slate-400 hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[660px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="w-28 py-1.5 pr-2">Kode</th>
                  <th className="py-1.5 pr-2">Sasaran Unit / IKU</th>
                  <th className="w-40 py-1.5 pr-2">PIC Unit</th>
                  <th className="w-32 py-1.5 pr-2">Target {meta.previousYear}</th>
                  <th className="w-32 py-1.5 pr-2">Target {meta.fiscalYear}</th>
                  <th className="w-8" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {grp.items.map((item, iIdx) => (
                  <tr key={item.id}>
                    <td className="py-1.5 pr-2">
                      <TextInput
                        value={item.code}
                        onChange={(e) => {
                          const copy = [...lampiran.cascadingGroups];
                          const items = [...grp.items];
                          items[iIdx] = { ...item, code: e.target.value };
                          copy[gIdx] = { ...grp, items };
                          setLampiran('cascadingGroups', copy);
                        }}
                        className="font-mono text-xs"
                      />
                    </td>
                    <td className="py-1.5 pr-2">
                      <TextInput
                        value={item.name}
                        onChange={(e) => {
                          const copy = [...lampiran.cascadingGroups];
                          const items = [...grp.items];
                          items[iIdx] = { ...item, name: e.target.value };
                          copy[gIdx] = { ...grp, items };
                          setLampiran('cascadingGroups', copy);
                        }}
                      />
                    </td>
                    <td className="py-1.5 pr-2">
                      <TextInput
                        value={item.pic}
                        onChange={(e) => {
                          const copy = [...lampiran.cascadingGroups];
                          const items = [...grp.items];
                          items[iIdx] = { ...item, pic: e.target.value };
                          copy[gIdx] = { ...grp, items };
                          setLampiran('cascadingGroups', copy);
                        }}
                      />
                    </td>
                    <td className="py-1.5 pr-2">
                      <TextInput
                        value={item.targetPrev}
                        onChange={(e) => {
                          const copy = [...lampiran.cascadingGroups];
                          const items = [...grp.items];
                          items[iIdx] = { ...item, targetPrev: e.target.value };
                          copy[gIdx] = { ...grp, items };
                          setLampiran('cascadingGroups', copy);
                        }}
                      />
                    </td>
                    <td className="py-1.5 pr-2">
                      <TextInput
                        value={item.targetCurrent}
                        onChange={(e) => {
                          const copy = [...lampiran.cascadingGroups];
                          const items = [...grp.items];
                          items[iIdx] = { ...item, targetCurrent: e.target.value };
                          copy[gIdx] = { ...grp, items };
                          setLampiran('cascadingGroups', copy);
                        }}
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => {
                          const copy = [...lampiran.cascadingGroups];
                          copy[gIdx] = { ...grp, items: grp.items.filter((x) => x.id !== item.id) };
                          setLampiran('cascadingGroups', copy);
                        }}
                        className="p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBlock>
      ))}

      <CardBlock title="Sumber Catatan Lampiran A">
        <TextInput
          value={lampiran.cascadingSourceNote}
          onChange={(e) => setLampiran('cascadingSourceNote', e.target.value)}
        />
      </CardBlock>
    </div>
  );
};

export const LampiranBEditor: React.FC<EditorProps> = ({ doc, onChange }) => {
  const { lampiran, meta } = doc;
  const setLampiran = <K extends keyof typeof lampiran>(key: K, val: (typeof lampiran)[K]) => {
    onChange((prev) => ({ ...prev, lampiran: { ...prev.lampiran, [key]: val } }));
  };

  const grandTotal = lampiran.ppasUnitGroups.reduce((sum, g) => sum + sumPpasGroup(g.items), 0);

  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="Lampiran B"
        title={`Rincian Pagu Anggaran (PPAS) ${meta.fiscalYear} per Unit`}
        description="Total tiap unit dan Grand Total dihitung otomatis. Gunakan tombol Sinkron di BAB IV untuk memperbarui Tabel 7."
        rightSlot={
          <button
            type="button"
            onClick={() =>
              setLampiran('ppasUnitGroups', [
                ...lampiran.ppasUnitGroups,
                {
                  id: uid('ppas'),
                  code: String(lampiran.ppasUnitGroups.length + 1),
                  unitName: 'UNIT BARU',
                  items: [{ id: uid('pi'), label: 'Anggaran Program/Kegiatan', amount: 0 }],
                },
              ])
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B365D] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#142947]"
          >
            <Plus className="h-3.5 w-3.5" /> Tambah Unit
          </button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5">
        <span className="text-xs font-medium text-slate-600">Total Keseluruhan Lampiran B</span>
        <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
          {formatRupiah(grandTotal)}
        </span>
      </div>

      {lampiran.ppasUnitGroups.map((grp, gIdx) => {
        const unitSum = sumPpasGroup(grp.items);
        return (
          <CardBlock key={grp.id} className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-1 items-center gap-2 min-w-[220px]">
                <TextInput
                  value={grp.code}
                  onChange={(e) => {
                    const copy = [...lampiran.ppasUnitGroups];
                    copy[gIdx] = { ...grp, code: e.target.value };
                    setLampiran('ppasUnitGroups', copy);
                  }}
                  className="w-14 text-center font-mono"
                />
                <TextInput
                  value={grp.unitName}
                  onChange={(e) => {
                    const copy = [...lampiran.ppasUnitGroups];
                    copy[gIdx] = { ...grp, unitName: e.target.value };
                    setLampiran('ppasUnitGroups', copy);
                  }}
                  className="font-semibold"
                />
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {formatRupiah(unitSum)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const copy = [...lampiran.ppasUnitGroups];
                    copy[gIdx] = {
                      ...grp,
                      items: [...grp.items, { id: uid('pi'), label: 'Pos Anggaran Baru', amount: 0 }],
                    };
                    setLampiran('ppasUnitGroups', copy);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Plus className="h-3 w-3" /> Pos
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLampiran(
                      'ppasUnitGroups',
                      lampiran.ppasUnitGroups.filter((x) => x.id !== grp.id)
                    )
                  }
                  className="rounded p-1.5 text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {grp.items.map((item, iIdx) => (
                <div key={item.id} className="flex items-center gap-2 py-1.5">
                  <TextInput
                    value={item.label}
                    onChange={(e) => {
                      const copy = [...lampiran.ppasUnitGroups];
                      const items = [...grp.items];
                      items[iIdx] = { ...item, label: e.target.value };
                      copy[gIdx] = { ...grp, items };
                      setLampiran('ppasUnitGroups', copy);
                    }}
                    className={item.isSubHeader ? 'bg-slate-50 font-semibold italic' : ''}
                  />
                  <label className="flex shrink-0 cursor-pointer items-center gap-1 text-[11px] text-slate-500 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={!!item.isSubHeader}
                      onChange={(e) => {
                        const copy = [...lampiran.ppasUnitGroups];
                        const items = [...grp.items];
                        items[iIdx] = { ...item, isSubHeader: e.target.checked };
                        copy[gIdx] = { ...grp, items };
                        setLampiran('ppasUnitGroups', copy);
                      }}
                    />
                    Subjudul
                  </label>
                  {!item.isSubHeader && (
                    <div className="w-44 shrink-0">
                      <NumberInput
                        value={item.amount}
                        onChange={(val) => {
                          const copy = [...lampiran.ppasUnitGroups];
                          const items = [...grp.items];
                          items[iIdx] = { ...item, amount: val };
                          copy[gIdx] = { ...grp, items };
                          setLampiran('ppasUnitGroups', copy);
                        }}
                      />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const copy = [...lampiran.ppasUnitGroups];
                      copy[gIdx] = { ...grp, items: grp.items.filter((x) => x.id !== item.id) };
                      setLampiran('ppasUnitGroups', copy);
                    }}
                    className="rounded p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </CardBlock>
        );
      })}

      <CardBlock title="Sumber Catatan Lampiran B">
        <TextInput
          value={lampiran.ppasSourceNote}
          onChange={(e) => setLampiran('ppasSourceNote', e.target.value)}
        />
      </CardBlock>
    </div>
  );
};

export const LampiranCEditor: React.FC<EditorProps> = ({ doc, onChange }) => {
  const { lampiran, meta } = doc;
  const setLampiran = <K extends keyof typeof lampiran>(key: K, val: (typeof lampiran)[K]) => {
    onChange((prev) => ({ ...prev, lampiran: { ...prev.lampiran, [key]: val } }));
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="Lampiran C"
        title={`Rekapitulasi RAB Usulan Unit ${meta.fiscalYear}`}
        description="Ringkasan pos anggaran usulan tiap unit dengan total otomatis."
        rightSlot={
          <button
            type="button"
            onClick={() =>
              setLampiran('rabRecapUnits', [
                ...lampiran.rabRecapUnits,
                {
                  id: uid('rr'),
                  unitName: 'Unit Baru',
                  items: [{ id: uid('rri'), posName: 'Program/Kegiatan', amount: 0 }],
                },
              ])
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B365D] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#142947]"
          >
            <Plus className="h-3.5 w-3.5" /> Tambah Unit
          </button>
        }
      />

      <CardBlock title="Pengantar Lampiran C">
        <FieldLabel>Keterangan</FieldLabel>
        <TextInput
          value={lampiran.rabRecapIntro}
          onChange={(e) => setLampiran('rabRecapIntro', e.target.value)}
        />
      </CardBlock>

      {lampiran.rabRecapUnits.map((unit, uIdx) => {
        const unitTotal = unit.items.reduce((s, x) => s + (x.amount || 0), 0);
        return (
          <CardBlock key={unit.id} className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <TextInput
                value={unit.unitName}
                onChange={(e) => {
                  const copy = [...lampiran.rabRecapUnits];
                  copy[uIdx] = { ...unit, unitName: e.target.value };
                  setLampiran('rabRecapUnits', copy);
                }}
                className="max-w-sm font-semibold"
              />
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {formatRupiah(unitTotal)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const copy = [...lampiran.rabRecapUnits];
                    copy[uIdx] = {
                      ...unit,
                      items: [...unit.items, { id: uid('rri'), posName: 'Pos Baru', amount: 0 }],
                    };
                    setLampiran('rabRecapUnits', copy);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Plus className="h-3 w-3" /> Pos
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLampiran(
                      'rabRecapUnits',
                      lampiran.rabRecapUnits.filter((x) => x.id !== unit.id)
                    )
                  }
                  className="rounded p-1.5 text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="divide-y divide-slate-100">
              {unit.items.map((item, iIdx) => (
                <div key={item.id} className="flex items-center gap-2 py-1.5">
                  <TextInput
                    value={item.posName}
                    onChange={(e) => {
                      const copy = [...lampiran.rabRecapUnits];
                      const items = [...unit.items];
                      items[iIdx] = { ...item, posName: e.target.value };
                      copy[uIdx] = { ...unit, items };
                      setLampiran('rabRecapUnits', copy);
                    }}
                  />
                  <div className="w-44 shrink-0">
                    <NumberInput
                      value={item.amount}
                      onChange={(val) => {
                        const copy = [...lampiran.rabRecapUnits];
                        const items = [...unit.items];
                        items[iIdx] = { ...item, amount: val };
                        copy[uIdx] = { ...unit, items };
                        setLampiran('rabRecapUnits', copy);
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const copy = [...lampiran.rabRecapUnits];
                      copy[uIdx] = { ...unit, items: unit.items.filter((x) => x.id !== item.id) };
                      setLampiran('rabRecapUnits', copy);
                    }}
                    className="rounded p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </CardBlock>
        );
      })}
    </div>
  );
};
