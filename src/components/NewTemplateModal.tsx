import React, { useState } from 'react';
import { X, FilePlus2, Wand2, Loader2, AlertCircle } from 'lucide-react';
import { createBlankRenja } from '../data/defaultRenja';
import { RenjaDocument } from '../types/renja';
import { requestAiAdaptation } from '../utils/aiAdapt';
import { FieldLabel, TextInput, NumberInput, TextArea } from './editors/EditorShared';

interface NewTemplateModalProps {
  onCreate: (doc: RenjaDocument) => void;
  onClose: () => void;
}

const PRESETS = [
  {
    label: 'Departemen Pendidikan',
    dept: 'Departemen Pendidikan',
    units: 'TK · SD · SMP · SMA · Kurikulum · Kesiswaan',
  },
  {
    label: 'Divisi Keuangan',
    dept: 'Divisi Keuangan dan Akuntansi',
    units: 'Perbendaharaan · Akuntansi · Pajak · Audit Internal',
  },
  {
    label: 'Unit Teknologi Informasi',
    dept: 'Unit Teknologi Informasi',
    units: 'Infrastruktur & Jaringan · Pengembangan Aplikasi · Dukungan Teknis',
  },
  {
    label: 'Divisi SDM / HRD',
    dept: 'Divisi Sumber Daya Manusia',
    units: 'Rekrutmen · Pelatihan & Pusdiklat · Kesejahteraan & Kinerja',
  },
];

export const NewTemplateModal: React.FC<NewTemplateModalProps> = ({ onCreate, onClose }) => {
  const [departmentName, setDepartmentName] = useState('Departemen Pendidikan');
  const [organizationName, setOrganizationName] = useState('YAYASAN AS-SYIFA AL-KHOERIYYAH');
  const [organizationAddress, setOrganizationAddress] = useState(
    'Jalan Raya Subang Bandung KM.12 Desa Tambakmekar Kec. Jalancagak, Kab. Subang'
  );
  const [city, setCity] = useState('Subang');
  const [fiscalYear, setFiscalYear] = useState(2027);
  const [skPpasNumber, setSkPpasNumber] = useState('115/SK/as-syifa/XI/2026');
  const [subUnitsRaw, setSubUnitsRaw] = useState('Kurikulum · Kesiswaan · Sarana Belajar · Evaluasi');
  const [preparerName, setPreparerName] = useState('');
  const [preparerRole, setPreparerRole] = useState('Direktur / Kepala Departemen');
  const [approverName, setApproverName] = useState('');
  const [approverRole, setApproverRole] = useState('Ketua Yayasan / Pimpinan');
  const [useAiAutoFill, setUseAiAutoFill] = useState(true);
  const [aiInstructions, setAiInstructions] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const subUnits = subUnitsRaw
      .split(/[·,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const newDoc = createBlankRenja({
      departmentName: departmentName.trim() || 'Departemen Baru',
      organizationName: organizationName.trim() || 'Nama Instansi',
      organizationAddress: organizationAddress.trim(),
      city: city.trim() || 'Subang',
      fiscalYear: fiscalYear || 2027,
      skPpasNumber: skPpasNumber.trim(),
      subUnits,
      preparerName: preparerName.trim() || 'Nama Penyusun',
      preparerRole: preparerRole.trim() || 'Kepala Departemen',
      approverName: approverName.trim() || 'Nama Pimpinan',
      approverRole: approverRole.trim() || 'Pimpinan Instansi',
    });

    if (!useAiAutoFill) {
      onCreate(newDoc);
      onClose();
      return;
    }

    setIsGenerating(true);
    try {
      const adapted = await requestAiAdaptation({
        doc: newDoc,
        mode: 'full',
        instructions: aiInstructions,
      });
      onCreate(adapted);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `${err.message} Anda tetap dapat membuat draf dasar tanpa AI.`
          : 'Gagal menyesuaikan dokumen dengan AI.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Buat Dokumen Renja Baru
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Pilih preset unit atau isi identitas kustom untuk membuat draf Renja terstruktur otomatis.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div>
            <p className="mb-2 text-xs font-medium text-slate-600">Preset cepat:</p>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setDepartmentName(p.dept);
                    setSubUnitsRaw(p.units);
                  }}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-[#1B365D] hover:bg-slate-50"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <FieldLabel>Nama Unit / Divisi / Departemen</FieldLabel>
              <TextInput
                required
                value={departmentName}
                onChange={(e) => setDepartmentName(e.target.value)}
              />
            </div>
            <div>
              <FieldLabel>Tahun Anggaran</FieldLabel>
              <NumberInput
                value={fiscalYear}
                onChange={(v) => setFiscalYear(Math.round(v) || 2027)}
                className="text-left"
              />
            </div>
            <div className="md:col-span-2">
              <FieldLabel>Sub-Unit yang Dibawahi (pisahkan dengan koma atau titik tengah)</FieldLabel>
              <TextInput
                value={subUnitsRaw}
                onChange={(e) => setSubUnitsRaw(e.target.value)}
              />
            </div>
            <div>
              <FieldLabel>Nama Yayasan / Instansi</FieldLabel>
              <TextInput
                required
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
              />
            </div>
            <div>
              <FieldLabel>Nomor SK PPAS / Acuan</FieldLabel>
              <TextInput
                value={skPpasNumber}
                onChange={(e) => setSkPpasNumber(e.target.value)}
              />
            </div>
            <div className="md:col-span-2">
              <FieldLabel>Alamat Instansi</FieldLabel>
              <TextInput
                value={organizationAddress}
                onChange={(e) => setOrganizationAddress(e.target.value)}
              />
            </div>
            <div>
              <FieldLabel>Kota</FieldLabel>
              <TextInput value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
            <div />
            <div>
              <FieldLabel>Nama Penyusun</FieldLabel>
              <TextInput
                placeholder="Contoh: Ahmad Fauzi, S.Pd."
                value={preparerName}
                onChange={(e) => setPreparerName(e.target.value)}
              />
            </div>
            <div>
              <FieldLabel>Jabatan Penyusun</FieldLabel>
              <TextInput
                value={preparerRole}
                onChange={(e) => setPreparerRole(e.target.value)}
              />
            </div>
            <div>
              <FieldLabel>Nama Pimpinan / Mengetahui</FieldLabel>
              <TextInput
                placeholder="Contoh: Dr. KH. Lalu Agus Pujiartha, MA"
                value={approverName}
                onChange={(e) => setApproverName(e.target.value)}
              />
            </div>
            <div>
              <FieldLabel>Jabatan Pimpinan</FieldLabel>
              <TextInput
                value={approverRole}
                onChange={(e) => setApproverRole(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <label className="flex cursor-pointer items-start gap-2.5">
              <input
                type="checkbox"
                checked={useAiAutoFill}
                disabled={isGenerating}
                onChange={(e) => setUseAiAutoFill(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#1B365D]"
              />
              <div>
                <span className="text-xs font-semibold text-slate-900">
                  Sesuaikan seluruh isi dokumen secara otomatis dengan AI
                </span>
                <span className="mt-0.5 block text-[11px] text-slate-600">
                  AI menyusun Kata Pengantar, BAB I–VI, tabel ruang lingkup, analisis SWOT 5M, Peta Strategi, IKU, matriks cascading, dan analisis risiko khusus untuk unit ini.
                </span>
              </div>
            </label>
            {useAiAutoFill && (
              <div>
                <FieldLabel>Fokus program / catatan khusus untuk AI (opsional)</FieldLabel>
                <TextArea
                  rows={2}
                  disabled={isGenerating}
                  value={aiInstructions}
                  onChange={(e) => setAiInstructions(e.target.value)}
                  placeholder="Contoh: Fokus peningkatan mutu kurikulum berbasis proyek, digitalisasi administrasi sekolah, dan efisiensi anggaran laboratorium."
                />
              </div>
            )}
          </div>

          {isGenerating && (
            <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-[#EDF2F7] px-4 py-3 text-xs font-medium text-[#1B365D]">
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
              <span>AI sedang menyusun seluruh isi dokumen Renja... (sekitar 10–25 detik)</span>
            </div>
          )}

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              disabled={isGenerating}
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isGenerating}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1B365D] px-4 py-2 text-xs font-medium text-white hover:bg-[#142947] disabled:opacity-60"
            >
              {isGenerating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : useAiAutoFill ? (
                <Wand2 className="h-3.5 w-3.5" />
              ) : (
                <FilePlus2 className="h-3.5 w-3.5" />
              )}
              {isGenerating
                ? 'Menyusun dengan AI...'
                : useAiAutoFill
                ? 'Buat & Sesuaikan dengan AI'
                : 'Buat Draf Renja'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
