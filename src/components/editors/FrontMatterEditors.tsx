import React from 'react';
import { Upload, Trash2, PenLine } from 'lucide-react';
import { RenjaDocument } from '../../types/renja';
import { generateDefaultEmblemSvg } from '../../utils/logo';
import { CardBlock, FieldLabel, SectionHeader, StringListEditor, TextArea, TextInput, NumberInput } from './EditorShared';

interface EditorProps {
  doc: RenjaDocument;
  onChange: (updater: (prev: RenjaDocument) => RenjaDocument) => void;
  onOpenSignatures?: () => void;
}

export const CoverEditor: React.FC<EditorProps> = ({ doc, onChange }) => {
  const { meta } = doc;
  const setMeta = <K extends keyof typeof meta>(key: K, val: (typeof meta)[K]) => {
    onChange((prev) => ({ ...prev, meta: { ...prev.meta, [key]: val } }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      onChange((prev) => ({
        ...prev,
        meta: { ...prev.meta, logoDataUrl: String(reader.result), useDefaultLogo: false },
      }));
    };
    reader.readAsDataURL(file);
  };

  const defaultSvg = generateDefaultEmblemSvg();

  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="Halaman i"
        title="Sampul & Identitas Dokumen"
        description="Informasi utama ini digunakan secara otomatis di halaman sampul, header, Lembar Pengesahan, Kata Pengantar, Daftar Isi, dan footer ekspor PDF/Word."
      />

      <CardBlock title="Identitas Judul & Tahun Anggaran">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <FieldLabel>Judul Dokumen</FieldLabel>
            <TextInput
              value={meta.title}
              onChange={(e) => setMeta('title', e.target.value)}
            />
          </div>
          <div>
            <FieldLabel>Nama Unit / Divisi / Departemen</FieldLabel>
            <TextInput
              value={meta.departmentName}
              onChange={(e) => setMeta('departmentName', e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel>Tahun Anggaran</FieldLabel>
              <NumberInput
                value={meta.fiscalYear}
                onChange={(v) => setMeta('fiscalYear', Math.round(v) || 2027)}
                className="text-left"
              />
            </div>
            <div>
              <FieldLabel>Tahun Evaluasi</FieldLabel>
              <NumberInput
                value={meta.previousYear}
                onChange={(v) => setMeta('previousYear', Math.round(v) || 2026)}
                className="text-left"
              />
            </div>
          </div>
          <div className="md:col-span-2">
            <FieldLabel>Daftar Sub-Unit yang Dibawahi (dipisahkan titik tengah)</FieldLabel>
            <TextInput
              value={meta.subUnitsSummary}
              onChange={(e) => setMeta('subUnitsSummary', e.target.value)}
            />
          </div>
        </div>
      </CardBlock>

      <CardBlock title="Instansi & Referensi Kebijakan">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <FieldLabel>Nama Yayasan / Perusahaan / Instansi</FieldLabel>
            <TextInput
              value={meta.organizationName}
              onChange={(e) => setMeta('organizationName', e.target.value)}
            />
          </div>
          <div>
            <FieldLabel>Periode Renstra</FieldLabel>
            <TextInput
              value={meta.renstraPeriod}
              onChange={(e) => setMeta('renstraPeriod', e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <FieldLabel>Alamat Instansi</FieldLabel>
            <TextInput
              value={meta.organizationAddress}
              onChange={(e) => setMeta('organizationAddress', e.target.value)}
            />
          </div>
          <div>
            <FieldLabel>Nomor SK PPAS / Acuan Anggaran</FieldLabel>
            <TextInput
              value={meta.skPpasNumber}
              onChange={(e) => setMeta('skPpasNumber', e.target.value)}
            />
          </div>
          <div>
            <FieldLabel>Total Anggaran Induk / Yayasan (Rp)</FieldLabel>
            <NumberInput
              value={meta.totalFoundationBudget}
              onChange={(v) => setMeta('totalFoundationBudget', v)}
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Dipakai otomatis menghitung kolom “Porsi thd. Yayasan” di Tabel 7.
            </p>
          </div>
          <div>
            <FieldLabel>Kota</FieldLabel>
            <TextInput
              value={meta.city}
              onChange={(e) => setMeta('city', e.target.value)}
            />
          </div>
          <div>
            <FieldLabel>Tanggal Dokumen</FieldLabel>
            <TextInput
              value={meta.documentDate}
              onChange={(e) => setMeta('documentDate', e.target.value)}
            />
          </div>
        </div>
      </CardBlock>

      <CardBlock title="Logo Sampul">
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex h-28 w-28 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-2">
            {meta.logoDataUrl ? (
              <img
                src={meta.logoDataUrl}
                alt="Logo instansi"
                className="max-h-full max-w-full object-contain"
              />
            ) : meta.useDefaultLogo ? (
              <div
                className="h-24 w-24"
                dangerouslySetInnerHTML={{ __html: defaultSvg }}
              />
            ) : (
              <span className="text-center text-[11px] text-slate-400">Tanpa logo</span>
            )}
          </div>
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#1B365D] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#142947]">
                <Upload className="h-3.5 w-3.5" />
                Unggah Logo Instansi
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
              {meta.logoDataUrl && (
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      meta: { ...prev.meta, logoDataUrl: null, useDefaultLogo: true },
                    }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Gunakan Emblem Bawaan
                </button>
              )}
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={meta.logoDataUrl ? true : meta.useDefaultLogo}
                disabled={!!meta.logoDataUrl}
                onChange={(e) => setMeta('useDefaultLogo', e.target.checked)}
                className="h-3.5 w-3.5 accent-[#1B365D]"
              />
              Tampilkan logo/emblem pada sampul PDF & Word
            </label>
          </div>
        </div>
      </CardBlock>
    </div>
  );
};

export const PengesahanEditor: React.FC<EditorProps> = ({ doc, onChange, onOpenSignatures }) => {
  const signedCount = doc.meta.signers.filter((s) => !!s.signatureDataUrl).length;
  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="Halaman ii"
        title="Lembar Pengesahan"
        description="Halaman pengesahan resmi yang terhubung langsung dengan modul tanda tangan digital ber-QR."
        rightSlot={
          onOpenSignatures && (
            <button
              type="button"
              onClick={onOpenSignatures}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1B365D] px-4 py-2 text-xs font-medium text-white hover:bg-[#142947] whitespace-nowrap"
            >
              <PenLine className="h-3.5 w-3.5" />
              Kelola Tanda Tangan ({signedCount}/{doc.meta.signers.length})
            </button>
          )
        }
      />

      <CardBlock title="Ringkasan Penandatangan">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {doc.meta.signers.map((s) => (
            <div
              key={s.id}
              className="rounded-lg border border-slate-200 bg-slate-50/60 p-4"
            >
              <p className="text-xs text-slate-500">{s.label}</p>
              <p className="mt-0.5 text-sm font-medium text-slate-900">{s.role}</p>
              <div className="my-3 flex h-16 items-center justify-center rounded border border-dashed border-slate-300 bg-white">
                {s.signatureDataUrl ? (
                  <img
                    src={s.signatureDataUrl}
                    alt={s.name}
                    className="max-h-12 object-contain"
                  />
                ) : (
                  <span className="text-xs text-slate-400">Belum ditandatangani</span>
                )}
              </div>
              <p className="text-sm font-semibold text-slate-900 underline">{s.name}</p>
              <p className="font-mono text-xs text-slate-600">NIP. {s.nip}</p>
            </div>
          ))}
        </div>
      </CardBlock>

      <CardBlock title="Tanggal & Kota Pengesahan">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <FieldLabel>Kota</FieldLabel>
            <TextInput
              value={doc.meta.city}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, meta: { ...prev.meta, city: e.target.value } }))
              }
            />
          </div>
          <div>
            <FieldLabel>Tanggal Pengesahan</FieldLabel>
            <TextInput
              value={doc.meta.documentDate}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  meta: { ...prev.meta, documentDate: e.target.value },
                }))
              }
            />
          </div>
        </div>
      </CardBlock>
    </div>
  );
};

export const PrefaceEditor: React.FC<EditorProps> = ({ doc, onChange }) => {
  const { preface } = doc;
  const setPreface = <K extends keyof typeof preface>(key: K, val: (typeof preface)[K]) => {
    onChange((prev) => ({ ...prev, preface: { ...prev.preface, [key]: val } }));
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="Halaman iii"
        title="Kata Pengantar"
        description="Susun salam pembuka, paragraf pengantar, salam penutup, dan nama penandatangan."
      />
      <CardBlock title="Salam & Isi Kata Pengantar">
        <div className="space-y-4">
          <div>
            <FieldLabel>Salam Pembuka (opsional)</FieldLabel>
            <TextInput
              value={preface.openingGreeting}
              onChange={(e) => setPreface('openingGreeting', e.target.value)}
              dir="rtl"
              className="text-center font-serif text-base"
            />
          </div>
          <div>
            <FieldLabel>Paragraf Kata Pengantar</FieldLabel>
            <StringListEditor
              items={preface.paragraphs}
              onChange={(next) => setPreface('paragraphs', next)}
              addLabel="Tambah Paragraf"
              multiline
            />
          </div>
          <div>
            <FieldLabel>Salam Penutup (opsional)</FieldLabel>
            <TextInput
              value={preface.closingGreeting}
              onChange={(e) => setPreface('closingGreeting', e.target.value)}
              dir="rtl"
              className="text-center font-serif text-base"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 pt-2 md:grid-cols-2">
            <div>
              <FieldLabel>Jabatan Penandatangan</FieldLabel>
              <TextInput
                value={preface.signerRole}
                onChange={(e) => setPreface('signerRole', e.target.value)}
              />
            </div>
            <div>
              <FieldLabel>Nama Penandatangan</FieldLabel>
              <TextInput
                value={preface.signerName}
                onChange={(e) => setPreface('signerName', e.target.value)}
              />
            </div>
          </div>
        </div>
      </CardBlock>
    </div>
  );
};
