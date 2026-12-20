import React, { useState } from 'react';
import { Printer, ZoomIn, ZoomOut } from 'lucide-react';
import { InfographicSlot, RenjaDocument } from '../types/renja';
import {
  formatNumber,
  formatPercent,
  formatRupiah,
  sumPpasGroup,
} from '../utils/format';
import { generateDefaultEmblemSvg } from '../utils/logo';
import { svgToDataUrl } from '../utils/infographicCanvas';

interface DocumentPreviewProps {
  document: RenjaDocument;
}

const PageShell: React.FC<{
  id?: string;
  pageLabel: string;
  showPageNumber?: boolean;
  children: React.ReactNode;
}> = ({ id, pageLabel, showPageNumber = true, children }) => (
  <article id={id} className="a4-sheet mx-auto">
    <div className="flex-1">{children}</div>
    {showPageNumber && (
      <div className="mt-6 pt-2 text-center font-serif text-[9.5pt] text-slate-700">
        {pageLabel}
      </div>
    )}
  </article>
);

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({ document: doc }) => {
  const [zoom, setZoom] = useState(0.88);
  const { meta, preface, bab1, bab2, bab3, bab4, bab5, bab6, lampiran } = doc;

  const revTargetSum = bab1.prevRevenueRows.reduce((s, r) => s + (r.target || 0), 0);
  const revRealSum = bab1.prevRevenueRows.reduce((s, r) => s + (r.realization || 0), 0);
  const budAllocSum = bab1.prevBudgetRows.reduce((s, r) => s + (r.allocation || 0), 0);
  const budRealSum = bab1.prevBudgetRows.reduce((s, r) => s + (r.realization || 0), 0);
  const totalPpas = bab4.unitBudgets.reduce((s, r) => s + (r.ppasAmount || 0), 0);
  const totalCat = bab4.categories.reduce((s, r) => s + (r.amount || 0), 0);
  const detailPpasSum = bab4.detailComparisons.reduce((s, r) => s + (r.ppasAmount || 0), 0);
  const detailRabSum = bab4.detailComparisons.reduce((s, r) => s + (r.rabAmount || 0), 0);
  const lampiranBGrandTotal = lampiran.ppasUnitGroups.reduce(
    (s, g) => s + sumPpasGroup(g.items),
    0
  );

  const primarySigner = meta.signers[0];
  const defaultSvg = generateDefaultEmblemSvg();
  const infographics = doc.infographics || [];

  const renderSlotInfographics = (slot: InfographicSlot) => {
    const items = infographics.filter((i) => i.slot === slot);
    if (items.length === 0) return null;
    return (
      <div className="my-5 space-y-4">
        {items.map((item) => (
          <figure key={item.id} className="rounded border border-slate-200 bg-white p-2.5">
            <img
              src={item.pngDataUrl || svgToDataUrl(item.svgCode)}
              alt={item.title}
              className="mx-auto max-h-[110mm] w-full object-contain"
            />
            <figcaption className="mt-1.5 text-center text-[8.5pt] italic text-slate-600">
              {item.title}
              {item.caption ? ` — ${item.caption}` : ''}
            </figcaption>
          </figure>
        ))}
      </div>
    );
  };

  const jumpTo = (id: string) => {
    const el = window.document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="flex flex-col">
      {/* Preview Toolbar */}
      <div className="no-print sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-6 py-2.5 backdrop-blur">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-600">Lompat ke bagian:</span>
          <select
            onChange={(e) => jumpTo(e.target.value)}
            defaultValue="pv-cover"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-[#1B365D] focus:outline-none"
          >
            <option value="pv-cover">Halaman Judul (i)</option>
            <option value="pv-pengesahan">Lembar Pengesahan (ii)</option>
            <option value="pv-preface">Kata Pengantar (iii)</option>
            <option value="pv-toc">Daftar Isi (iv)</option>
            <option value="pv-lot">Daftar Tabel (v)</option>
            <option value="pv-bab1">BAB I Pendahuluan</option>
            <option value="pv-bab2">BAB II Analisis Lingkungan</option>
            <option value="pv-bab3">BAB III Grand Strategy</option>
            <option value="pv-bab4">BAB IV Rencana Keuangan</option>
            <option value="pv-bab5">BAB V Analisis Risiko</option>
            <option value="pv-bab6">BAB VI Penutup</option>
            <option value="pv-lamp-a">Lampiran A (Cascading)</option>
            <option value="pv-lamp-b">Lampiran B (PPAS)</option>
            <option value="pv-lamp-c">Lampiran C (RAB Usulan)</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.1).toFixed(2))))}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
            title="Perkecil"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="w-12 text-center font-mono text-xs text-slate-700 tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.15, Number((z + 0.1).toFixed(2))))}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
            title="Perbesar"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <div className="mx-1 h-4 w-px bg-slate-200" />
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5" />
            Cetak A4
          </button>
        </div>
      </div>

      {/* A4 Sheets Canvas */}
      <div className="print-container flex flex-col items-center gap-7 overflow-x-auto bg-[#E8ECF1] px-4 py-8">
        <div
          className="flex flex-col gap-7 transition-transform origin-top"
          style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
        >
          {/* PAGE i: COVER */}
          <PageShell id="pv-cover" pageLabel="i">
            <div className="flex h-full min-h-[245mm] flex-col items-center justify-between py-12 text-center">
              <div>
                <h1 className="text-[20pt] font-bold tracking-wide text-slate-900 uppercase">
                  {meta.title}
                </h1>
                <p className="mt-2 text-[15pt] font-bold text-slate-900 uppercase">
                  {meta.departmentName}
                </p>
                <p className="mt-2 text-[12pt] font-bold text-slate-900">
                  TAHUN ANGGARAN {meta.fiscalYear}
                </p>
              </div>

              <div className="my-10 flex h-56 w-56 items-center justify-center">
                {meta.logoDataUrl ? (
                  <img
                    src={meta.logoDataUrl}
                    alt="Logo"
                    className="max-h-full max-w-full object-contain"
                  />
                ) : meta.useDefaultLogo ? (
                  <div
                    className="h-52 w-52"
                    dangerouslySetInnerHTML={{ __html: defaultSvg }}
                  />
                ) : null}
              </div>

              <div className="space-y-1">
                <p className="text-[10.5pt] font-bold text-slate-900">Membawahi Unit:</p>
                <p className="max-w-lg text-[10pt] text-slate-800">{meta.subUnitsSummary}</p>
              </div>

              <div className="mt-10">
                <p className="text-[13pt] font-bold text-slate-900 uppercase">
                  {meta.organizationName}
                </p>
                <p className="mt-1 text-[9.5pt] text-slate-700">
                  {meta.organizationAddress}
                </p>
              </div>
            </div>
          </PageShell>

          {/* PAGE ii: LEMBAR PENGESAHAN */}
          <PageShell id="pv-pengesahan" pageLabel="ii">
            <div className="pt-8 text-center">
              <h2 className="text-[14pt] font-bold tracking-wide text-slate-900 uppercase">
                LEMBAR PENGESAHAN
              </h2>
              <div className="mt-8 space-y-1 text-[11.5pt] font-bold text-slate-900 uppercase">
                <p>{meta.title}</p>
                <p>{meta.departmentName}</p>
                <p>
                  {meta.organizationName} TAHUN {meta.fiscalYear}
                </p>
              </div>

              <p className="mt-12 text-[10.5pt] text-slate-800">
                {meta.city}, {meta.documentDate}
              </p>

              <div
                className={`mt-10 grid gap-8 ${
                  meta.signers.length === 1
                    ? 'grid-cols-1 max-w-xs mx-auto'
                    : meta.signers.length === 3
                    ? 'grid-cols-3'
                    : 'grid-cols-2'
                }`}
              >
                {meta.signers.map((s) => (
                  <div key={s.id} className="flex flex-col items-center text-center">
                    <p className="text-[10pt] text-slate-800">{s.label}</p>
                    <p className="text-[10pt] text-slate-800">{s.role}</p>

                    <div className="my-4 flex min-h-[76px] items-center justify-center gap-2">
                      {s.signatureDataUrl ? (
                        <>
                          <img
                            src={s.signatureDataUrl}
                            alt={s.name}
                            className="max-h-16 max-w-[125px] object-contain"
                          />
                          {meta.showDigitalStamp && s.qrDataUrl && (
                            <div className="flex flex-col items-center border-l border-slate-300 pl-2">
                              <img src={s.qrDataUrl} alt="QR" className="h-12 w-12" />
                              <span className="font-mono text-[6.5pt] text-slate-500">
                                {s.hashShort?.slice(0, 8)}
                              </span>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="h-16" />
                      )}
                    </div>

                    <p className="text-[10pt] font-bold text-slate-900 underline">
                      {s.name}
                    </p>
                    <p className="mt-0.5 text-[9.5pt] text-slate-800">NIP. {s.nip}</p>
                    {meta.showDigitalStamp && s.signedAt && (
                      <p className="mt-1 font-sans text-[7pt] text-slate-500">
                        Ditandatangani secara digital
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </PageShell>

          {/* PAGE iii: KATA PENGANTAR */}
          <PageShell id="pv-preface" pageLabel="iii">
            <h2 className="mb-6 text-center text-[13pt] font-bold uppercase text-slate-900">
              KATA PENGANTAR
            </h2>
            {preface.openingGreeting && (
              <p dir="rtl" className="mb-5 text-center text-[12.5pt] font-bold text-slate-900">
                {preface.openingGreeting}
              </p>
            )}
            <div className="space-y-3 text-justify text-[10.5pt] leading-[1.6] text-slate-900">
              {preface.paragraphs.map((p, idx) => (
                <p key={idx} className="indent-8">
                  {p}
                </p>
              ))}
            </div>
            {preface.closingGreeting && (
              <p dir="rtl" className="my-6 text-center text-[12.5pt] font-bold text-slate-900">
                {preface.closingGreeting}
              </p>
            )}
            <div className="mt-10 ml-auto w-64 text-left text-[10.5pt] text-slate-900">
              <p>
                {meta.city}, {meta.documentDate}
              </p>
              <p>{preface.signerRole}</p>
              <div className="my-3 flex h-16 items-center">
                {meta.showSignatureInPreface && primarySigner?.signatureDataUrl ? (
                  <img
                    src={primarySigner.signatureDataUrl}
                    alt={preface.signerName}
                    className="max-h-14 object-contain"
                  />
                ) : null}
              </div>
              <p className="font-bold">{preface.signerName}</p>
            </div>
          </PageShell>

          {/* PAGE iv: DAFTAR ISI */}
          <PageShell id="pv-toc" pageLabel="iv">
            <h2 className="mb-6 text-center text-[13pt] font-bold uppercase text-slate-900">
              DAFTAR ISI
            </h2>
            <div className="space-y-1.5 text-[10pt] text-slate-900">
              {[
                { label: 'LEMBAR PENGESAHAN', pg: 'ii', indent: false },
                { label: 'KATA PENGANTAR', pg: 'iii', indent: false },
                { label: 'DAFTAR TABEL & LAMPIRAN', pg: 'v', indent: false },
                { label: 'BAB I PENDAHULUAN', pg: '1', indent: false },
                { label: 'A. Latar Belakang', pg: '1', indent: true },
                { label: 'B. Tujuan', pg: '3', indent: true },
                { label: 'C. Manfaat', pg: '3', indent: true },
                { label: 'BAB II ANALISIS KONDISI LINGKUNGAN', pg: '4', indent: false },
                { label: 'A. Analisis Lingkungan Internal', pg: '4', indent: true },
                { label: 'B. Analisis Lingkungan Eksternal', pg: '4', indent: true },
                { label: 'C. Strategi Peningkatan Kinerja', pg: '5', indent: true },
                { label: 'BAB III GRAND STRATEGY', pg: '6', indent: false },
                { label: 'A. Peta Strategi', pg: '6', indent: true },
                { label: 'B. Sasaran Strategis dan Indikator Kinerja Utama', pg: '6', indent: true },
                { label: 'BAB IV RENCANA KEUANGAN', pg: 'auto', indent: false },
                { label: 'A. Pagu Anggaran Berdasarkan Unit', pg: 'auto', indent: true },
                { label: 'B. Sebaran Anggaran Berdasarkan Kategori Anggaran', pg: 'auto', indent: true },
                { label: 'C. Kesesuaian RAB Usulan Unit dengan PPAS', pg: 'auto', indent: true },
                { label: 'D. Sumber Pendapatan Departemen', pg: 'auto', indent: true },
                { label: 'BAB V ANALISIS RISIKO', pg: 'auto', indent: false },
                { label: 'BAB VI PENUTUP', pg: 'auto', indent: false },
                { label: 'LAMPIRAN', pg: 'auto', indent: false },
                { label: 'A. Matriks Cascading Sasaran Strategis dan IKU', pg: 'auto', indent: true },
                { label: `B. Rincian Pagu Anggaran (PPAS) ${meta.fiscalYear} per Unit`, pg: 'auto', indent: true },
                { label: `C. Rekapitulasi RAB Usulan Unit ${meta.fiscalYear}`, pg: 'auto', indent: true },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className={`flex items-baseline gap-1 ${item.indent ? 'pl-6' : 'font-semibold'}`}
                >
                  <span className="shrink-0">{item.label}</span>
                  <span className="flex-1 border-b border-dotted border-slate-400" />
                  <span className="shrink-0 font-mono text-[9pt] text-slate-600 tabular-nums">
                    {item.pg}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-8 font-sans text-[8pt] text-slate-500">
              Catatan: Nomor halaman tepat untuk setiap bab dihitung otomatis secara presisi saat mengekspor ke PDF.
            </p>
          </PageShell>

          {/* PAGE v: DAFTAR TABEL & LAMPIRAN */}
          <PageShell id="pv-lot" pageLabel="v">
            <h2 className="mb-5 text-center text-[13pt] font-bold uppercase text-slate-900">
              DAFTAR TABEL
            </h2>
            <ul className="space-y-1.5 text-[10pt] text-slate-900">
              <li>Tabel 1 Ruang Lingkup Unit {meta.departmentName}</li>
              <li>Tabel 2 Capaian IKU {meta.previousYear} {bab1.prevIkuUnitLabel}</li>
              <li>Tabel 3 Rekap Capaian Pendapatan {bab1.prevIkuUnitLabel} {meta.previousYear}</li>
              <li>Tabel 4 Realisasi Serapan Anggaran {meta.previousYear} {bab1.prevIkuUnitLabel}</li>
              <li>Tabel 5 Matriks Analisis dan Strategi Berdasarkan Faktor Internal dan Eksternal</li>
              <li>Tabel 6 Peta Strategi {meta.departmentName} {meta.fiscalYear}</li>
              <li>Tabel 7 Pagu Anggaran (PPAS) {meta.fiscalYear} per Unit</li>
              <li>Tabel 8 Sebaran Anggaran Berdasarkan Kategori Anggaran</li>
              <li>Tabel 9 Perbandingan PPAS dan RAB Usulan {meta.fiscalYear}</li>
              <li>Tabel 10 {bab4.detailComparisonTitle}</li>
              <li>Tabel 11 Sumber Pendapatan {meta.departmentName} {meta.fiscalYear}</li>
              <li>Tabel 12 Analisis Risiko {meta.departmentName} {meta.fiscalYear}</li>
            </ul>

            <h2 className="mt-10 mb-5 text-center text-[13pt] font-bold uppercase text-slate-900">
              DAFTAR LAMPIRAN
            </h2>
            <ul className="space-y-1.5 text-[10pt] text-slate-900">
              <li>A. Matriks Cascading Sasaran Strategis dan IKU</li>
              <li>B. Rincian Pagu Anggaran (PPAS) {meta.fiscalYear} per Unit</li>
              <li>C. Rekapitulasi RAB Usulan Unit {meta.fiscalYear}</li>
            </ul>
          </PageShell>

          {/* BAB I */}
          <PageShell id="pv-bab1" pageLabel="1">
            <div className="mb-5 text-center">
              <h2 className="text-[13pt] font-bold uppercase">BAB I</h2>
              <h3 className="text-[13pt] font-bold uppercase">PENDAHULUAN</h3>
            </div>
            <h4 className="mb-2 text-[11pt] font-bold">A. Latar Belakang</h4>
            <div className="space-y-2.5 text-justify text-[10pt] leading-[1.55]">
              {bab1.latarBelakangParagraphs.map((p, idx) => (
                <p key={idx} className="indent-7">
                  {p}
                </p>
              ))}
            </div>

            <p className="mt-5 mb-2 text-center text-[9.5pt] font-bold">
              Tabel 1 Ruang Lingkup Unit {meta.departmentName}
            </p>
            <table className="doc-table">
              <thead>
                <tr>
                  <th className="w-8">No</th>
                  <th className="w-36">Unit</th>
                  <th>Fungsi Utama</th>
                  <th className="w-40">IKU Fokus {meta.fiscalYear}</th>
                </tr>
              </thead>
              <tbody>
                {bab1.units.map((u, i) => (
                  <tr key={u.id}>
                    <td className="text-center tabular-nums">{i + 1}</td>
                    <td>{u.name}</td>
                    <td>{u.mainFunction}</td>
                    <td>{u.ikuFocus}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h5 className="mt-6 mb-1.5 text-[10pt] font-bold">
              1. Capaian Indikator Kinerja Utama (IKU) Tahun Sebelumnya
            </h5>
            <p className="mb-2 text-justify text-[9.5pt]">{bab1.prevIkuIntro}</p>
            <p className="mb-1.5 text-center text-[9.5pt] font-bold">
              Tabel 2 Capaian IKU {meta.previousYear} {bab1.prevIkuUnitLabel}
            </p>
            <table className="doc-table mb-4">
              <thead>
                <tr>
                  <th className="w-8">No</th>
                  <th>Indikator Kinerja Utama</th>
                  <th className="w-28">Target {meta.previousYear}</th>
                  <th className="w-32">Realisasi {meta.previousYear}</th>
                  <th className="w-20">Capaian</th>
                </tr>
              </thead>
              <tbody>
                {bab1.prevIkuRows.map((r, i) => (
                  <tr key={r.id}>
                    <td className="text-center tabular-nums">{i + 1}</td>
                    <td>{r.indicator}</td>
                    <td className="text-center">{r.target}</td>
                    <td className="text-center">{r.realization}</td>
                    <td className="text-center tabular-nums">{r.achievement}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="mb-1.5 text-center text-[9.5pt] font-bold">
              Tabel 3 Rekap Capaian Pendapatan {bab1.prevIkuUnitLabel} {meta.previousYear}
            </p>
            <table className="doc-table mb-4">
              <thead>
                <tr>
                  <th className="w-8">No</th>
                  <th>Uraian</th>
                  <th className="w-28">Target (Rp)</th>
                  <th className="w-28">Pendapatan (Rp)</th>
                  <th className="w-20">Capaian</th>
                </tr>
              </thead>
              <tbody>
                {bab1.prevRevenueRows.map((r, i) => (
                  <tr key={r.id}>
                    <td className="text-center tabular-nums">{i + 1}</td>
                    <td>{r.description}</td>
                    <td className="text-right tabular-nums">{formatNumber(r.target)}</td>
                    <td className="text-right tabular-nums">{formatNumber(r.realization)}</td>
                    <td className="text-right tabular-nums">
                      {r.target ? formatPercent((r.realization / r.target) * 100) : '0%'}
                    </td>
                  </tr>
                ))}
                <tr className="doc-total-row">
                  <td colSpan={2} className="text-center">Jumlah</td>
                  <td className="text-right tabular-nums">{formatNumber(revTargetSum)}</td>
                  <td className="text-right tabular-nums">{formatNumber(revRealSum)}</td>
                  <td className="text-right tabular-nums">
                    {revTargetSum ? formatPercent((revRealSum / revTargetSum) * 100) : '0%'}
                  </td>
                </tr>
              </tbody>
            </table>

            <h5 className="mt-5 mb-1.5 text-[10pt] font-bold">
              2. Capaian Realisasi Keuangan Tahun Sebelumnya
            </h5>
            <p className="mb-2 text-justify text-[9.5pt]">{bab1.prevBudgetIntro}</p>
            <p className="mb-1.5 text-center text-[9.5pt] font-bold">
              Tabel 4 Realisasi Serapan Anggaran {meta.previousYear} {bab1.prevIkuUnitLabel}
            </p>
            <table className="doc-table mb-4">
              <thead>
                <tr>
                  <th className="w-8">No</th>
                  <th>Indikator Kinerja Utama</th>
                  <th className="w-28">Alokasi (Rp)</th>
                  <th className="w-28">Realisasi (Rp)</th>
                  <th className="w-20">Serapan</th>
                </tr>
              </thead>
              <tbody>
                {bab1.prevBudgetRows.map((r, i) => (
                  <tr key={r.id}>
                    <td className="text-center tabular-nums">{i + 1}</td>
                    <td>{r.indicator}</td>
                    <td className="text-right tabular-nums">{formatNumber(r.allocation)}</td>
                    <td className="text-right tabular-nums">{formatNumber(r.realization)}</td>
                    <td className="text-right tabular-nums">
                      {r.allocation ? formatPercent((r.realization / r.allocation) * 100) : '0%'}
                    </td>
                  </tr>
                ))}
                <tr className="doc-total-row">
                  <td colSpan={2} className="text-center">Jumlah</td>
                  <td className="text-right tabular-nums">{formatNumber(budAllocSum)}</td>
                  <td className="text-right tabular-nums">{formatNumber(budRealSum)}</td>
                  <td className="text-right tabular-nums">
                    {budAllocSum ? formatPercent((budRealSum / budAllocSum) * 100) : '0%'}
                  </td>
                </tr>
              </tbody>
            </table>

            <h5 className="mt-5 mb-1.5 text-[10pt] font-bold">
              3. Deskripsi yang Ingin Dicapai pada Tahun {meta.fiscalYear}
            </h5>
            <ul className="list-disc space-y-1 pl-6 text-justify text-[9.5pt]">
              {bab1.targetAchievements.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>

            <h4 className="mt-5 mb-1.5 text-[11pt] font-bold">B. Tujuan</h4>
            <ol className="list-decimal space-y-1 pl-6 text-justify text-[9.5pt]">
              {bab1.objectives.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ol>

            <h4 className="mt-5 mb-1.5 text-[11pt] font-bold">C. Manfaat</h4>
            <p className="indent-7 text-justify text-[9.5pt]">{bab1.benefits}</p>
            {renderSlotInfographics('bab1')}
          </PageShell>

          {/* BAB II */}
          <PageShell id="pv-bab2" pageLabel="2">
            <div className="mb-5 text-center">
              <h2 className="text-[13pt] font-bold uppercase">BAB II</h2>
              <h3 className="text-[13pt] font-bold uppercase">ANALISIS KONDISI LINGKUNGAN</h3>
            </div>
            <p className="indent-7 text-justify text-[10pt] mb-4">{bab2.intro}</p>

            <h4 className="mb-1.5 text-[10.5pt] font-bold">A. Analisis Lingkungan Internal</h4>
            <p className="font-bold text-[9.5pt] mb-1">1. Faktor Kekuatan (Strength)</p>
            <ol className="list-[lower-alpha] pl-8 text-[9.5pt] space-y-0.5 mb-3">
              {bab2.strengths.map((s) => (
                <li key={s.id}>{s.text} ({s.tag})</li>
              ))}
            </ol>
            <p className="font-bold text-[9.5pt] mb-1">2. Faktor Kelemahan (Weakness)</p>
            <ol className="list-[lower-alpha] pl-8 text-[9.5pt] space-y-0.5 mb-4">
              {bab2.weaknesses.map((w) => (
                <li key={w.id}>{w.text} ({w.tag})</li>
              ))}
            </ol>

            <h4 className="mb-1.5 text-[10.5pt] font-bold">B. Analisis Lingkungan Eksternal</h4>
            <p className="font-bold text-[9.5pt] mb-1">1. Faktor Peluang (Opportunities)</p>
            <ol className="list-[lower-alpha] pl-8 text-[9.5pt] space-y-0.5 mb-3">
              {bab2.opportunities.map((o) => (
                <li key={o.id}>{o.text}</li>
              ))}
            </ol>
            <p className="font-bold text-[9.5pt] mb-1">2. Faktor Ancaman/Tantangan (Threats)</p>
            <ol className="list-[lower-alpha] pl-8 text-[9.5pt] space-y-0.5 mb-5">
              {bab2.threats.map((t) => (
                <li key={t.id}>{t.text}</li>
              ))}
            </ol>

            <h4 className="mb-2 text-[10.5pt] font-bold">
              C. Strategi Peningkatan Kinerja Berdasarkan Analisis Lingkungan Internal dan Eksternal
            </h4>
            <p className="mb-2 text-center text-[9.5pt] font-bold">
              Tabel 5 Matriks Analisis dan Strategi (SWOT)
            </p>
            <table className="doc-table text-[8.5pt]">
              <thead>
                <tr>
                  <th className="w-[28%]">FAKTOR</th>
                  <th className="w-[36%]">KEKUATAN (S)</th>
                  <th className="w-[36%]">KELEMAHAN (W)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="bg-[#EDF2F7] font-semibold">Internal</td>
                  <td>
                    <ol className="list-decimal pl-4 space-y-0.5">
                      {bab2.strengths.map((s) => <li key={s.id}>{s.text}</li>)}
                    </ol>
                  </td>
                  <td>
                    <ol className="list-decimal pl-4 space-y-0.5">
                      {bab2.weaknesses.map((w) => <li key={w.id}>{w.text}</li>)}
                    </ol>
                  </td>
                </tr>
                <tr>
                  <td>
                    <p className="font-bold mb-1">PELUANG (O)</p>
                    <ol className="list-decimal pl-4 space-y-0.5">
                      {bab2.opportunities.map((o) => <li key={o.id}>{o.text}</li>)}
                    </ol>
                  </td>
                  <td>
                    <p className="font-bold mb-1">STRATEGI (SO)</p>
                    <ol className="list-decimal pl-4 space-y-0.5">
                      {bab2.strategySO.map((s, i) => <li key={i}>{s}</li>)}
                    </ol>
                  </td>
                  <td>
                    <p className="font-bold mb-1">STRATEGI (WO)</p>
                    <ol className="list-decimal pl-4 space-y-0.5">
                      {bab2.strategyWO.map((s, i) => <li key={i}>{s}</li>)}
                    </ol>
                  </td>
                </tr>
                <tr>
                  <td>
                    <p className="font-bold mb-1">ANCAMAN (T)</p>
                    <ol className="list-decimal pl-4 space-y-0.5">
                      {bab2.threats.map((t) => <li key={t.id}>{t.text}</li>)}
                    </ol>
                  </td>
                  <td>
                    <p className="font-bold mb-1">STRATEGI (ST)</p>
                    <ol className="list-decimal pl-4 space-y-0.5">
                      {bab2.strategyST.map((s, i) => <li key={i}>{s}</li>)}
                    </ol>
                  </td>
                  <td>
                    <p className="font-bold mb-1">STRATEGI (WT)</p>
                    <ol className="list-decimal pl-4 space-y-0.5">
                      {bab2.strategyWT.map((s, i) => <li key={i}>{s}</li>)}
                    </ol>
                  </td>
                </tr>
              </tbody>
            </table>
            {renderSlotInfographics('bab2')}
          </PageShell>

          {/* BAB III */}
          <PageShell id="pv-bab3" pageLabel="3">
            <div className="mb-5 text-center">
              <h2 className="text-[13pt] font-bold uppercase">BAB III</h2>
              <h3 className="text-[13pt] font-bold uppercase">GRAND STRATEGY</h3>
            </div>
            <h4 className="mb-1.5 text-[10.5pt] font-bold">A. Peta Strategi</h4>
            <p className="indent-7 text-justify text-[9.5pt] mb-3">{bab3.strategyMapIntro}</p>
            <p className="mb-1.5 text-center text-[9.5pt] font-bold">
              Tabel 6 Peta Strategi {meta.departmentName} {meta.fiscalYear}
            </p>
            <table className="doc-table mb-6">
              <thead>
                <tr>
                  <th className="w-36">Perspektif</th>
                  <th>Sasaran Strategis Unit (SSU)</th>
                  <th className="w-52">IKU Utama</th>
                </tr>
              </thead>
              <tbody>
                {bab3.strategyMap.map((row) => (
                  <tr key={row.id}>
                    <td className="font-bold">{row.perspective}</td>
                    <td>
                      {row.ssuList.map((s, i) => (
                        <div key={i}>{s}</div>
                      ))}
                    </td>
                    <td>{row.ikuSummary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {renderSlotInfographics('bab3')}

            <h4 className="mb-1.5 text-[10.5pt] font-bold">
              B. Sasaran Strategis dan Indikator Kinerja Utama
            </h4>
            <p className="indent-7 text-justify text-[9.5pt] mb-4">{bab3.grandStrategyIntro}</p>

            <div className="space-y-5">
              {bab3.strategicGoals.map((goal) => (
                <div key={goal.id}>
                  <h5 className="mb-2 text-[10pt] font-bold text-slate-900">
                    {goal.number}. Sasaran Strategis {goal.number} (Perspektif {goal.perspective}): {goal.title}
                  </h5>
                  <div className="space-y-3">
                    {goal.ikus.map((iku) => (
                      <table key={iku.id} className="doc-table text-[8.5pt]">
                        <tbody>
                          <tr className="doc-group-row">
                            <td colSpan={3}>
                              IKU {iku.number}: {iku.name} ({iku.code})
                            </td>
                          </tr>
                          <tr>
                            <td className="w-32 font-bold">Deskripsi IKU</td>
                            <td className="w-3 text-center">:</td>
                            <td className="text-justify">{iku.description}</td>
                          </tr>
                          <tr>
                            <td className="font-bold">Target {meta.fiscalYear}</td>
                            <td className="text-center">:</td>
                            <td>{iku.target}</td>
                          </tr>
                          <tr>
                            <td className="font-bold">PIC IKU</td>
                            <td className="text-center">:</td>
                            <td>{iku.pic}</td>
                          </tr>
                          <tr className="bg-[#EDF2F7]">
                            <td colSpan={3} className="font-bold">Strategi Pencapaian IKU</td>
                          </tr>
                          <tr>
                            <td colSpan={3} className="space-y-1">
                              <p className="font-bold">1) Perencanaan</p>
                              <ul className="list-disc pl-5">
                                {iku.planning.map((x, i) => <li key={i}>{x}</li>)}
                              </ul>
                              <p className="font-bold pt-1">2) Pelaksanaan</p>
                              <ul className="list-disc pl-5">
                                {iku.execution.map((x, i) => <li key={i}>{x}</li>)}
                              </ul>
                              <p className="font-bold pt-1">3) Evaluasi</p>
                              <ul className="list-disc pl-5">
                                {iku.evaluation.map((x, i) => <li key={i}>{x}</li>)}
                              </ul>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </PageShell>

          {/* BAB IV */}
          <PageShell id="pv-bab4" pageLabel="4">
            <div className="mb-5 text-center">
              <h2 className="text-[13pt] font-bold uppercase">BAB IV</h2>
              <h3 className="text-[13pt] font-bold uppercase">RENCANA KEUANGAN</h3>
            </div>
            <h4 className="mb-1.5 text-[10.5pt] font-bold">A. Pagu Anggaran Berdasarkan Unit</h4>
            <p className="indent-7 text-justify text-[9.5pt] mb-3">{bab4.introText}</p>
            <p className="mb-1.5 text-center text-[9.5pt] font-bold">
              Tabel 7 Pagu Anggaran (PPAS) {meta.fiscalYear} per Unit
            </p>
            <table className="doc-table mb-2">
              <thead>
                <tr>
                  <th className="w-8">No</th>
                  <th>Unit</th>
                  <th className="w-32">PPAS {meta.fiscalYear} (Rp)</th>
                  <th className="w-24">Porsi Dept.</th>
                  <th className="w-24">Porsi Yayasan</th>
                </tr>
              </thead>
              <tbody>
                {bab4.unitBudgets.map((u, i) => (
                  <tr key={u.id}>
                    <td className="text-center tabular-nums">{i + 1}</td>
                    <td>{u.unitName}</td>
                    <td className="text-right tabular-nums">{formatNumber(u.ppasAmount)}</td>
                    <td className="text-right tabular-nums">
                      {totalPpas > 0 ? formatPercent((u.ppasAmount / totalPpas) * 100) : '0%'}
                    </td>
                    <td className="text-right tabular-nums">
                      {meta.totalFoundationBudget > 0
                        ? formatPercent((u.ppasAmount / meta.totalFoundationBudget) * 100)
                        : '0%'}
                    </td>
                  </tr>
                ))}
                <tr className="doc-total-row">
                  <td colSpan={2} className="text-center">Jumlah</td>
                  <td className="text-right tabular-nums">{formatNumber(totalPpas)}</td>
                  <td className="text-right tabular-nums">100%</td>
                  <td className="text-right tabular-nums">
                    {meta.totalFoundationBudget > 0
                      ? formatPercent((totalPpas / meta.totalFoundationBudget) * 100)
                      : '0%'}
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="text-[9pt] text-justify mb-5">{bab4.unitBudgetsNote}</p>

            <h4 className="mb-1.5 text-[10.5pt] font-bold">
              B. Sebaran Anggaran Berdasarkan Kategori Anggaran
            </h4>
            <p className="mb-1.5 text-center text-[9.5pt] font-bold">
              Tabel 8 Sebaran Anggaran Berdasarkan Kategori Anggaran
            </p>
            <table className="doc-table mb-2">
              <thead>
                <tr>
                  <th className="w-8">No</th>
                  <th>Kategori Anggaran</th>
                  <th className="w-36">Jumlah (Rp)</th>
                  <th className="w-24">Porsi</th>
                </tr>
              </thead>
              <tbody>
                {bab4.categories.map((c, i) => (
                  <tr key={c.id}>
                    <td className="text-center tabular-nums">{i + 1}</td>
                    <td>{c.category}</td>
                    <td className="text-right tabular-nums">{formatNumber(c.amount)}</td>
                    <td className="text-right tabular-nums">
                      {totalCat > 0 ? formatPercent((c.amount / totalCat) * 100) : '0%'}
                    </td>
                  </tr>
                ))}
                <tr className="doc-total-row">
                  <td colSpan={2} className="text-center">Jumlah</td>
                  <td className="text-right tabular-nums">{formatNumber(totalCat)}</td>
                  <td className="text-right tabular-nums">100%</td>
                </tr>
              </tbody>
            </table>
            <p className="text-[9pt] text-justify mb-5">{bab4.categoriesNote}</p>

            <h4 className="mb-1.5 text-[10.5pt] font-bold">
              C. Kesesuaian RAB Usulan Unit dengan PPAS
            </h4>
            <p className="mb-1.5 text-center text-[9.5pt] font-bold">
              Tabel 9 Perbandingan PPAS dan RAB Usulan {meta.fiscalYear}
            </p>
            <table className="doc-table mb-4">
              <thead>
                <tr>
                  <th>Unit</th>
                  <th className="w-28">PPAS (Rp)</th>
                  <th className="w-28">RAB Usulan (Rp)</th>
                  <th className="w-28">Selisih (Rp)</th>
                  <th>Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {bab4.rabComparisons.map((r) => {
                  const diff = r.ppasAmount - r.rabAmount;
                  return (
                    <tr key={r.id}>
                      <td>{r.unitName}</td>
                      <td className="text-right tabular-nums">{formatNumber(r.ppasAmount)}</td>
                      <td className="text-right tabular-nums">{formatNumber(r.rabAmount)}</td>
                      <td className={`text-right tabular-nums ${diff < 0 ? 'font-bold text-red-700' : ''}`}>
                        {formatNumber(diff)}
                      </td>
                      <td>{r.note}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <p className="mb-1.5 text-center text-[9.5pt] font-bold">
              Tabel 10 {bab4.detailComparisonTitle}
            </p>
            <table className="doc-table mb-2">
              <thead>
                <tr>
                  <th>Pos Anggaran</th>
                  <th className="w-32">PPAS (Rp)</th>
                  <th className="w-32">RAB Usulan (Rp)</th>
                  <th className="w-32">Selisih (Rp)</th>
                </tr>
              </thead>
              <tbody>
                {bab4.detailComparisons.map((d) => {
                  const diff = d.ppasAmount - d.rabAmount;
                  return (
                    <tr key={d.id}>
                      <td>{d.posName}</td>
                      <td className="text-right tabular-nums">{formatNumber(d.ppasAmount)}</td>
                      <td className="text-right tabular-nums">{formatNumber(d.rabAmount)}</td>
                      <td className={`text-right tabular-nums ${diff < 0 ? 'text-red-700' : ''}`}>
                        {formatNumber(diff)}
                      </td>
                    </tr>
                  );
                })}
                <tr className="doc-total-row">
                  <td>Jumlah</td>
                  <td className="text-right tabular-nums">{formatNumber(detailPpasSum)}</td>
                  <td className="text-right tabular-nums">{formatNumber(detailRabSum)}</td>
                  <td className="text-right tabular-nums">{formatNumber(detailPpasSum - detailRabSum)}</td>
                </tr>
              </tbody>
            </table>
            <p className="text-[9pt] text-justify mb-5">{bab4.detailComparisonNote}</p>

            <h4 className="mb-1.5 text-[10.5pt] font-bold">D. Sumber Pendapatan Departemen</h4>
            <p className="mb-1.5 text-center text-[9.5pt] font-bold">
              Tabel 11 Sumber Pendapatan {meta.departmentName} {meta.fiscalYear}
            </p>
            <table className="doc-table">
              <thead>
                <tr>
                  <th className="w-8">No</th>
                  <th className="w-32">Unit</th>
                  <th>Sumber Pendapatan</th>
                  <th>Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {bab4.revenueSources.map((s, i) => (
                  <tr key={s.id}>
                    <td className="text-center tabular-nums">{i + 1}</td>
                    <td>{s.unitName}</td>
                    <td>{s.source}</td>
                    <td>{s.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {renderSlotInfographics('bab4')}
          </PageShell>

          {/* BAB V */}
          <PageShell id="pv-bab5" pageLabel="5">
            <div className="mb-5 text-center">
              <h2 className="text-[13pt] font-bold uppercase">BAB V</h2>
              <h3 className="text-[13pt] font-bold uppercase">ANALISIS RISIKO</h3>
            </div>
            <p className="indent-7 text-justify text-[10pt] mb-4">{bab5.intro}</p>
            <p className="mb-1.5 text-center text-[9.5pt] font-bold">
              Tabel 12 Analisis Risiko {meta.departmentName} {meta.fiscalYear}
            </p>
            <table className="doc-table text-[8.2pt]">
              <thead>
                <tr>
                  <th className="w-7">No</th>
                  <th>Risiko</th>
                  <th>Penyebab</th>
                  <th>Dampak</th>
                  <th className="w-16">Tingkat</th>
                  <th>Mitigasi</th>
                  <th className="w-20">PIC</th>
                </tr>
              </thead>
              <tbody>
                {bab5.risks.map((r, i) => (
                  <tr key={r.id}>
                    <td className="text-center tabular-nums">{i + 1}</td>
                    <td>{r.risk}</td>
                    <td>{r.cause}</td>
                    <td>{r.impact}</td>
                    <td
                      className={`text-center font-semibold ${
                        r.level === 'Tinggi'
                          ? 'text-red-700'
                          : r.level === 'Sedang'
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                      }`}
                    >
                      {r.level}
                    </td>
                    <td>{r.mitigation}</td>
                    <td>{r.pic}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {renderSlotInfographics('bab5')}
          </PageShell>

          {/* BAB VI */}
          <PageShell id="pv-bab6" pageLabel="6">
            <div className="mb-5 text-center">
              <h2 className="text-[13pt] font-bold uppercase">BAB VI</h2>
              <h3 className="text-[13pt] font-bold uppercase">PENUTUP</h3>
            </div>
            <div className="space-y-3 text-justify text-[10.5pt] leading-[1.6]">
              {bab6.paragraphs.map((p, i) => (
                <p key={i} className="indent-8">
                  {p}
                </p>
              ))}
            </div>
            <div className="mt-12 ml-auto w-64 text-left text-[10.5pt]">
              <p>
                {meta.city}, {meta.documentDate}
              </p>
              <p>{bab6.signerRole}</p>
              <div className="my-3 flex h-16 items-center">
                {meta.showSignatureInClosing && primarySigner?.signatureDataUrl ? (
                  <img
                    src={primarySigner.signatureDataUrl}
                    alt={bab6.signerName}
                    className="max-h-14 object-contain"
                  />
                ) : null}
              </div>
              <p className="font-bold">{bab6.signerName}</p>
            </div>
          </PageShell>

          {/* LAMPIRAN A */}
          <PageShell id="pv-lamp-a" pageLabel="7">
            <div className="mb-4 text-center">
              <h2 className="text-[13pt] font-bold uppercase">LAMPIRAN</h2>
            </div>
            <h3 className="mb-2 text-[10.5pt] font-bold">
              A. Matriks Cascading Sasaran Strategis dan IKU
            </h3>
            <table className="doc-table text-[8.2pt]">
              <thead>
                <tr>
                  <th className="w-20">Kode</th>
                  <th>Sasaran Unit / IKU</th>
                  <th className="w-32">PIC Unit</th>
                  <th className="w-24">Target {meta.previousYear}</th>
                  <th className="w-24">Target {meta.fiscalYear}</th>
                </tr>
              </thead>
              <tbody>
                {lampiran.cascadingGroups.map((grp) => (
                  <React.Fragment key={grp.id}>
                    <tr className="doc-group-row">
                      <td colSpan={5} className="text-center">
                        {grp.header}
                      </td>
                    </tr>
                    {grp.items.map((item) => (
                      <tr key={item.id}>
                        <td className="font-mono">{item.code}</td>
                        <td>{item.name}</td>
                        <td>{item.pic}</td>
                        <td className="text-center">{item.targetPrev}</td>
                        <td className="text-center">{item.targetCurrent}</td>
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-[8pt] italic text-slate-600">{lampiran.cascadingSourceNote}</p>
          </PageShell>

          {/* LAMPIRAN B */}
          <PageShell id="pv-lamp-b" pageLabel="8">
            <h3 className="mb-1 text-[10.5pt] font-bold">
              B. Rincian Pagu Anggaran (PPAS) {meta.fiscalYear} per Unit
            </h3>
            <p className="mb-2 text-[8.5pt] italic text-slate-600">{lampiran.ppasSourceNote}</p>
            <table className="doc-table text-[8.2pt]">
              <thead>
                <tr>
                  <th className="w-10">No</th>
                  <th>Anggaran Program Unit/Departemen</th>
                  <th className="w-28">Rincian (Rp)</th>
                  <th className="w-28">Jumlah (Rp)</th>
                </tr>
              </thead>
              <tbody>
                {lampiran.ppasUnitGroups.map((grp) => {
                  const unitTotal = sumPpasGroup(grp.items);
                  return (
                    <React.Fragment key={grp.id}>
                      <tr className="doc-group-row">
                        <td className="text-center">{grp.code}</td>
                        <td>{grp.unitName}</td>
                        <td />
                        <td className="text-right tabular-nums">{formatNumber(unitTotal)}</td>
                      </tr>
                      {grp.items.map((item, idx) => (
                        <tr key={item.id}>
                          <td className="text-center text-slate-500">
                            {item.isSubHeader ? '' : `${grp.code}.${idx + 1}`}
                          </td>
                          <td className={item.isSubHeader ? 'font-bold italic bg-slate-50' : ''}>
                            {item.label}
                          </td>
                          <td className="text-right tabular-nums">
                            {item.isSubHeader ? '' : formatNumber(item.amount)}
                          </td>
                          <td />
                        </tr>
                      ))}
                    </React.Fragment>
                  );
                })}
                <tr className="doc-total-row">
                  <td colSpan={3} className="text-center">JUMLAH</td>
                  <td className="text-right tabular-nums">{formatRupiah(lampiranBGrandTotal)}</td>
                </tr>
              </tbody>
            </table>
          </PageShell>

          {/* LAMPIRAN C */}
          <PageShell id="pv-lamp-c" pageLabel="9">
            <h3 className="mb-1 text-[10.5pt] font-bold">
              C. Rekapitulasi RAB Usulan Unit {meta.fiscalYear}
            </h3>
            <p className="mb-3 text-[9pt] text-slate-700">{lampiran.rabRecapIntro}</p>
            <div className="space-y-4">
              {lampiran.rabRecapUnits.map((unit, uIdx) => {
                const total = unit.items.reduce((s, x) => s + (x.amount || 0), 0);
                return (
                  <div key={unit.id}>
                    <p className="mb-1 text-[9.5pt] font-bold">
                      {uIdx + 1}. {unit.unitName}
                    </p>
                    <table className="doc-table text-[8.5pt]">
                      <thead>
                        <tr>
                          <th className="w-8">No</th>
                          <th>Pos/Kelompok Anggaran</th>
                          <th className="w-36">Jumlah (Rp)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {unit.items.map((item, i) => (
                          <tr key={item.id}>
                            <td className="text-center tabular-nums">{i + 1}</td>
                            <td>{item.posName}</td>
                            <td className="text-right tabular-nums">{formatNumber(item.amount)}</td>
                          </tr>
                        ))}
                        <tr className="doc-total-row">
                          <td colSpan={2} className="text-center">Total</td>
                          <td className="text-right tabular-nums">{formatNumber(total)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                );
              })}
            </div>
          </PageShell>
        </div>
      </div>
    </div>
  );
};
