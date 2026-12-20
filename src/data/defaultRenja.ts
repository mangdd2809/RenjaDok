import { RenjaDocument } from '../types/renja';
import { uid } from '../utils/format';

export const DEFAULT_RENJA_DOCUMENT: RenjaDocument = {
  id: 'renja-krt-2027',
  savedAt: '2027-01-01T08:00:00.000Z',
  meta: {
    title: 'RENCANA KERJA DAN ANGGARAN',
    departmentName: 'DEPARTEMEN KERUMAHTANGGAAN',
    fiscalYear: 2027,
    previousYear: 2026,
    organizationName: 'YAYASAN AS-SYIFA AL-KHOERIYYAH',
    organizationAddress:
      'Jalan Raya Subang Bandung KM.12 Desa Tambakmekar Kec. Jalancagak, Kab. Subang',
    city: 'Subang',
    documentDate: '1 Januari 2027',
    renstraPeriod: '2026–2030',
    milestoneLabel: 'Perbaikan Internal',
    skPpasNumber: '115/SK/as-syifa/XI/2026',
    totalFoundationBudget: 163140000000,
    logoDataUrl: null,
    useDefaultLogo: true,
    showDigitalStamp: true,
    showSignatureInPreface: true,
    showSignatureInClosing: true,
    subUnitsSummary:
      'Sarana Prasarana · Rumah Tangga · Keamanan · K3 · PU, Pertanian, Peternakan · Transportasi',
    signers: [
      {
        id: 'signer-1',
        label: 'Disusun oleh,',
        role: 'Direktur Kerumahtanggaan',
        name: 'Dicky Sandy Kadam, S.Sy.',
        nip: '201107880512194',
        signatureDataUrl: null,
        signatureMethod: 'draw',
        signedAt: null,
        hashShort: null,
        qrDataUrl: null,
      },
      {
        id: 'signer-2',
        label: 'Mengetahui,',
        role: 'Ketua Yayasan As-Syifa Al-Khoeriyyah',
        name: 'Dr. KH. Lalu Agus Pujiartha, MA',
        nip: '200906780822054',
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
    paragraphs: [
      'Puji syukur kehadirat Allah SWT atas rahmat dan karunia-Nya sehingga Dokumen Rencana Kerja dan Anggaran (Renja) Departemen Kerumahtanggaan Yayasan As-Syifa Al-Khoeriyyah Tahun 2027 dapat diselesaikan tepat waktu.',
      'Renja ini menjadi pedoman Departemen Kerumahtanggaan beserta enam unit di bawahnya, yaitu Sarana Prasarana, Rumah Tangga, Keamanan, K3, PU Pertanian dan Peternakan (PUPP), serta Transportasi, dalam melaksanakan program dan mengukur capaian kinerja tahun 2027. Renja juga menjadi sarana akuntabilitas dan transparansi kinerja departemen kepada lembaga.',
      'Penyusunan Renja berpedoman pada Rencana Strategis Yayasan 2026–2030, Matriks Cascading Sasaran Strategis dan Indikator Kinerja Utama, kontrak kinerja unit tahun 2027, Keputusan Pengurus Nomor 115/SK/as-syifa/XI/2026 tentang Prioritas dan Plafon Anggaran Sementara (PPAS) Tahun Anggaran 2027, serta evaluasi kinerja tahun 2026.',
      'Terima kasih kami sampaikan kepada seluruh manager unit dan tim yang terlibat dalam penyusunan Renja ini. Semoga program yang telah disusun dapat dilaksanakan secara optimal dan dapat dipertanggungjawabkan.',
    ],
    closingGreeting: 'والسلام عليكم ورحمة الله وبركاته',
    signerRole: 'Direktur Kerumahtanggaan',
    signerName: 'Dicky Sandy Kadam, S.Sy.',
  },
  bab1: {
    latarBelakangParagraphs: [
      'Rencana Strategis Yayasan As-Syifa Al-Khoeriyyah 2026–2030 menetapkan Sasaran Strategis I.2 “Terwujudnya Tata Kelola Kerumahtanggaan Yayasan yang Optimal”. Tata kelola yang optimal diharapkan menekan biaya operasional yang tidak perlu, memperpanjang usia aset, serta meningkatkan kenyamanan dan produktivitas seluruh sivitas Yayasan. Sasaran ini diturunkan ke dalam dua sasaran unit, yaitu Manajemen Aset Lembaga (SUI.B.1) dan Peningkatan Layanan Daya Dukung Lembaga (SUI.B.2).',
      'Tahun 2027 dalam peta jalan Renstra merupakan fase Perbaikan Internal, dengan fokus peningkatan kualitas SDM, penguatan koordinasi antarunit, dan integrasi sistem digital. Fase ini menjadi fondasi sebelum Yayasan memasuki fase ekspansi dan inovasi pada 2028–2029.',
      'Departemen Kerumahtanggaan merupakan unit pendukung (supporting system) yang melayani seluruh kampus As-Syifa di Jalancagak, Wanareja, Sagalaherang, Kumpay dan As-Syifa 4. Cakupan layanannya meliputi 258 rumah dinas, 22 unit asrama, 16 unit kantor, 12 masjid, 4 dapur umum, 10 pos security, 7 unit genset dan sekitar 11 sumur artesis. Pada 2025 penyelesaian work order mencapai 99%, namun Renstra mencatat bahwa pengelolaan aset dan layanan pendukung perlu ditransformasi dari fungsi administratif menjadi fungsi strategis melalui digitalisasi manajemen aset, penguatan preventive maintenance, dan peningkatan standar layanan.',
      'Kendala utama yang dihadapi departemen adalah keterbatasan pagu dibandingkan kebutuhan riil akibat kenaikan harga komoditi dapur, BBM dan bahan kebersihan; tingginya beban utilitas listrik dan air; kondisi kesehatan dan kompetensi SDM operator; kerusakan sarana dan mesin; serta belum seragamnya kepatuhan terhadap SOP lintas unit.',
    ],
    units: [
      {
        id: 'u-1',
        name: 'Sarana Prasarana (Maintenance)',
        mainFunction:
          'Perbaikan dan perawatan prasarana, layanan WO/Hotline, utilitas listrik-air, genset, tata ruang',
        ikuFocus: 'Database aset teraudit; kecepatan WO; RTRW',
      },
      {
        id: 'u-2',
        name: 'Rumah Tangga',
        mainFunction:
          'Layanan dapur/makan murid dan santri di 4 kampus, laundry murid, produksi tahu, bakso dan nugget',
        ikuFocus: 'Standar nilai gizi; zero complain laundry; pendapatan',
      },
      {
        id: 'u-3',
        name: 'Keamanan',
        mainFunction:
          'Pengamanan lingkungan, turjawali, ketertiban tempat umum, pencegahan kehilangan',
        ikuFocus: 'Penurunan kehilangan; kepatuhan; rasio security',
      },
      {
        id: 'u-4',
        name: 'K3',
        mainFunction:
          'Kebersihan lingkungan, pengelolaan sampah, perawatan taman dan fogging',
        ikuFocus: 'Lingkungan bersih dan indah; zero complain',
      },
      {
        id: 'u-5',
        name: 'PU, Pertanian, Peternakan (PUPP)',
        mainFunction:
          'Perawatan lahan dan pohon, pertanian, peternakan, pascapanen',
        ikuFocus: 'Database aset pohon; produktivitas aset; pascapanen',
      },
      {
        id: 'u-6',
        name: 'Transportasi',
        mainFunction:
          'Pengelolaan armada: pajak, perawatan dan layanan kendaraan ke unit',
        ikuFocus: 'Produktivitas aset; pendapatan',
      },
    ],
    prevIkuIntro:
      'Capaian IKU tahun 2026 yang telah terdokumentasi berasal dari Unit Rumah Tangga (periode Desember 2026), sebagaimana disajikan pada tabel berikut.',
    prevIkuUnitLabel: 'Unit Rumah Tangga',
    prevIkuRows: [
      {
        id: 'pi-1',
        indicator: 'Jumlah Pendapatan Rumah Tangga',
        target: 'Rp160.000.000',
        realization: 'Rp469.216.028',
        achievement: '293,26%',
      },
      {
        id: 'pi-2',
        indicator: 'Terpenuhinya Standar Nilai Kecukupan Gizi bagi Murid',
        target: '100%',
        realization: '100%',
        achievement: '100%',
      },
      {
        id: 'pi-3',
        indicator: 'Zero Complain Laundry: a. Kebersihan, b. Kehilangan',
        target: 'a. 1%; b. 1%',
        realization: 'a. 100% tertangani; b. 100% tertangani',
        achievement: '–',
      },
      {
        id: 'pi-4',
        indicator: 'Jumlah Pedoman Kerja yang Terdigitalisasi (BP, SOP, IK, SML)',
        target: '80%',
        realization: '8 SOP',
        achievement: '100%',
      },
      {
        id: 'pi-5',
        indicator:
          'Hubungan Harmonis, Koordinatif dan Komunikatif (bonding, rapat koordinasi, operasional)',
        target: 'Engagement 4,25/5; efektivitas rapat 93; operasional maks. 30% RAB',
        realization:
          'Bonding 4,9; rapat koordinasi 4x per pekan; operasional 0,48% dari RAB',
        achievement: '100%',
      },
    ],
    prevRevenueIntro:
      'Pendapatan Unit Rumah Tangga 2026 terlampaui terutama oleh produksi pabrik bakso, sementara lahan dapur masih merugi. Rinciannya sebagai berikut.',
    prevRevenueRows: [
      { id: 'pr-1', description: 'Catering & UCO', target: 60000000, realization: 95928200 },
      { id: 'pr-2', description: 'Pabrik Tahu', target: 50000000, realization: 84937376 },
      { id: 'pr-3', description: 'Lahan Dapur', target: 10000000, realization: -2964000 },
      { id: 'pr-4', description: 'Pabrik Bakso', target: 40000000, realization: 291314452 },
    ],
    prevIkuFootnote:
      'Standar nilai kecukupan gizi murid terpenuhi 100% berdasarkan Permenkes No. 28 Tahun 2019 sesuai perhitungan ahli gizi Klinik As-Syifa Medika, didukung tambahan susu, buah, jus dan jajanan murid. Pedoman kerja yang terdigitalisasi pada 2026 meliputi 8 SOP: pengantaran air minum, pengecekan makanan sebelum penyajian, pengajuan pembungkusan makan, penerimaan barang dari supplier, penanganan komplain dapur, penanganan komplain laundry, pengkodean baju, dan SOP laundry As-Syifa 4. Pada Unit Sarana Prasarana, penyelesaian work order tahun 2025 tercatat 99% (Renstra 2026–2030).',
    prevBudgetIntro:
      'Realisasi serapan anggaran tahun 2026 yang telah terdokumentasi adalah milik Unit Rumah Tangga, dengan total alokasi Rp26.847.446.500 dan realisasi Rp26.401.121.212 (98,34%).',
    prevBudgetRows: [
      {
        id: 'pb-1',
        indicator: 'Jumlah Pendapatan Rumah Tangga',
        allocation: 101742000,
        realization: 138017000,
      },
      {
        id: 'pb-2',
        indicator: 'Terpenuhinya Standar Nilai Kecukupan Gizi bagi Murid',
        allocation: 24377429500,
        realization: 24343336590,
      },
      {
        id: 'pb-3',
        indicator: 'Zero Complain: a. Kebersihan, b. Kehilangan',
        allocation: 2209925000,
        realization: 1766806027,
      },
      {
        id: 'pb-4',
        indicator: 'Hubungan Harmonis, Koordinatif dan Komunikatif',
        allocation: 157300000,
        realization: 151961595,
      },
      {
        id: 'pb-5',
        indicator: 'Jumlah Pedoman Kerja yang Terdigitalisasi',
        allocation: 1050000,
        realization: 1000000,
      },
    ],
    prevBudgetNote:
      'Serapan IKU pendapatan melampaui alokasi karena meningkatnya biaya produksi tahu, lahan dapur dan bakso seiring naiknya volume produksi. Sebaliknya, serapan anggaran laundry (zero complain) baru 79,95%.',
    targetAchievements: [
      'Database aset Sarana Prasarana teraudit 100% dan 60% pohon terdata secara digital, sebagai dasar manajemen aset berbasis data.',
      'Layanan prasarana bergeser dari perbaikan reaktif ke preventive maintenance terjadwal, dengan 100% WO selesai sesuai kategori dan tersusunnya draf RTRW Jalancagak.',
      'Layanan makan murid dan santri memenuhi 100% standar gizi, keluhan laundry ≤ 1%, dan indeks lingkungan bersih dan indah 4,75 dari 5.',
      'Kasus kehilangan menurun signifikan dengan dukungan Smart Security System, kepatuhan aturan tempat umum 100%, dan rasio profil ideal security 1 : 3.',
      'Produksi pascapanen meningkat 8% dan skema pendapatan serta bagi hasil unit (Rumah Tangga, PUPP, Transportasi) lebih tertata.',
      'Anggaran dikelola sesuai PPAS 2027 dengan Nilai Kinerja Anggaran 86 dan Indeks Service Excellence 85.',
    ],
    objectives: [
      'Menjadi acuan Departemen Kerumahtanggaan dan unit di bawahnya dalam menjalankan program agar jelas, terarah dan selaras dengan Renstra 2026–2030.',
      'Menjabarkan Sasaran Strategis I.2 dan IKU departemen ke dalam program, target dan anggaran tahun 2027.',
      'Menjadi alat evaluasi capaian kinerja dan pengendalian anggaran sesuai PPAS 2027.',
      'Meningkatkan mutu layanan daya dukung lembaga: prasarana, makan dan laundry murid, keamanan, kebersihan, pertanian dan armada.',
    ],
    benefits:
      'Renja ini memberikan gambaran menyeluruh mengenai input–proses–output program kerumahtanggaan tahun 2027, memudahkan koordinasi antarunit, serta menjadi dasar akuntabilitas kinerja dan anggaran departemen kepada Pengurus Yayasan.',
  },
  bab2: {
    intro:
      'Bab ini menyajikan analisis situasi internal (kekuatan dan kelemahan) dan eksternal (peluang dan ancaman) Departemen Kerumahtanggaan. Faktor-faktor diidentifikasi menggunakan lima alat manajemen: man, material, money, methods dan system.',
    strengths: [
      { id: 's-1', text: 'SDM berintegritas dan berpengalaman di enam unit layanan', tag: 'Man' },
      { id: 's-2', text: 'Cakupan aset dan fasilitas yang luas di lima lokasi', tag: 'Material' },
      { id: 's-3', text: 'Penyelesaian WO 99% pada 2025', tag: 'Method' },
      {
        id: 's-4',
        text: 'Produksi internal dapur (tahu, bakso, nugget) dan lahan pertanian menekan biaya serta menghasilkan pendapatan',
        tag: 'Money',
      },
      {
        id: 's-5',
        text: 'Layanan berbasis SIM Kerumahtanggaan dan mulai diterapkannya Smart Security',
        tag: 'System',
      },
      {
        id: 's-6',
        text: 'SOP layanan dapur dan laundry telah terdigitalisasi',
        tag: 'Method',
      },
    ],
    weaknesses: [
      {
        id: 'w-1',
        text: 'Kondisi kesehatan dan kompetensi SDM operator belum optimal',
        tag: 'Man',
      },
      {
        id: 'w-2',
        text: 'Rasio profil ideal security belum tercapai dan definisinya belum seragam',
        tag: 'Man',
      },
      {
        id: 'w-3',
        text: 'Pagu lebih kecil dari kebutuhan riil, misalnya kebutuhan ideal K3 Rp851,8 juta vs pagu Rp339,1 juta',
        tag: 'Money',
      },
      {
        id: 'w-4',
        text: 'Beban utilitas listrik dan air tinggi, Rp2,66 miliar dalam PPAS 2027',
        tag: 'Money',
      },
      {
        id: 'w-5',
        text: 'Database aset belum teraudit dan belum terdigitalisasi menyeluruh',
        tag: 'System',
      },
      { id: 'w-6', text: 'Kerusakan sarana, mesin dan armada', tag: 'Material' },
    ],
    opportunities: [
      {
        id: 'o-1',
        text: 'Kebijakan Yayasan: milestone 2027 Perbaikan Internal dan integrasi sistem digital',
        tag: 'Eksternal',
      },
      {
        id: 'o-2',
        text: 'Perkembangan teknologi (HT PoC, aplikasi aset, sistem pelaporan berbasis bot)',
        tag: 'Eksternal',
      },
      {
        id: 'o-3',
        text: 'Kebutuhan layanan meningkat seiring bertambahnya murid dan santri',
        tag: 'Eksternal',
      },
      {
        id: 'o-4',
        text: 'Sinergi dengan Klinik As-Syifa Medika, TNI/Polri dan konsultan pertanian',
        tag: 'Eksternal',
      },
      {
        id: 'o-5',
        text: 'Target kemandirian dana non-pendidikan (30%) membuka ruang pendapatan unit',
        tag: 'Eksternal',
      },
      {
        id: 'o-6',
        text: 'Meningkatnya kesadaran publik terhadap lingkungan bersih dan hijau',
        tag: 'Eksternal',
      },
    ],
    threats: [
      {
        id: 't-1',
        text: 'Kenaikan harga komoditi, BBM, bahan kimia dan tarif listrik',
        tag: 'Eksternal',
      },
      { id: 't-2', text: 'Bencana alam dan cuaca ekstrem', tag: 'Eksternal' },
      { id: 't-3', text: 'Risiko kehilangan dan gangguan keamanan', tag: 'Eksternal' },
      {
        id: 't-4',
        text: 'Regulasi keselamatan kerja, kesehatan dan lingkungan semakin ketat',
        tag: 'Eksternal',
      },
      { id: 't-5', text: 'Instruksi insidental di luar rencana', tag: 'Eksternal' },
      { id: 't-6', text: 'Ketersediaan bahan baku di supplier', tag: 'Eksternal' },
    ],
    strategySO: [
      'Standardisasi mutu layanan (SML) seluruh unit',
      'Digitalisasi database aset dan aset pohon',
      'Pengembangan Smart Security System',
      'Optimalisasi produksi internal dan pascapanen untuk pendapatan',
      'Integrasi data layanan ke SIM Kerumahtanggaan',
    ],
    strategyWO: [
      'Pelatihan kompetensi SDM operator dan satpam',
      'Medical check-up operator dapur, laundry dan pabrik',
      'Penetapan profil ideal security bersama Human Capital',
      'Preventive maintenance terjadwal untuk sarana dan mesin',
      'Kemitraan dengan ahli gizi dan konsultan pertanian',
    ],
    strategyST: [
      'Efisiensi energi dan pengendalian biaya utilitas',
      'Variasi bahan dan menu untuk menghadapi kenaikan harga',
      'Turjawali dan sinergi dengan Babinsa/Bhabinkamtibmas',
      'Mitigasi bencana dan kesiapan genset',
      'Kontrak pemasok yang lebih terjamin',
    ],
    strategyWT: [
      'Rasionalisasi RAB sesuai pagu berbasis prioritas',
      'Usulan penyesuaian pagu bertahap dengan standar biaya',
      'Penguatan SOP lintas unit melalui arahan pimpinan',
      'Internalisasi nilai dan budaya 5R',
      'Service excellence dan penanganan keluhan cepat',
    ],
  },
  bab3: {
    strategyMapIntro:
      'Sasaran strategis Departemen Kerumahtanggaan tahun 2027 diturunkan dari Matriks Cascading Sasaran Strategis dan IKU Yayasan 2026–2030 (sheet KRT) dan kontrak kinerja unit. Sasaran tersebut dikelompokkan ke dalam empat perspektif Balanced Scorecard sebagaimana tabel berikut.',
    strategyMap: [
      {
        id: 'sm-1',
        perspective: 'Customer',
        ssuList: ['SUC.A.1 Peningkatan Indeks Kepuasan Layanan'],
        ikuSummary: 'Indeks Service Excellence 85',
      },
      {
        id: 'sm-2',
        perspective: 'Financial',
        ssuList: [
          'SUF.A.1 Peningkatan Pendapatan Lembaga',
          'SUF.A.2 Tercapainya Efisiensi dan Efektivitas Keuangan',
        ],
        ikuSummary: 'Jumlah pendapatan unit 100%; Nilai Kinerja Anggaran 86',
      },
      {
        id: 'sm-3',
        perspective: 'Internal Business Process',
        ssuList: [
          'SUI.A.2 Terwujudnya Tata Kelola Administrasi Lembaga',
          'SUI.B.1 Manajemen Aset Lembaga',
          'SUI.B.2 Peningkatan Layanan Daya Dukung Lembaga',
        ],
        ikuSummary:
          'Regulasi terdigitasi 100%; kepatuhan tempat umum 100%; 4 IKU manajemen aset; 7 IKU layanan daya dukung',
      },
      {
        id: 'sm-4',
        perspective: 'Learning and Growth',
        ssuList: [
          'SUL.A.1 Perencanaan Suksesi dan Pengembangan Talenta',
          'SUL.A.2 Pengembangan Kompetensi Berkelanjutan',
          'SUL.A.3 Peningkatan Kesejahteraan dan Keseimbangan Kehidupan Kerja',
        ],
        ikuSummary:
          'Rasio security 1 : 3; kompetensi kepemimpinan 4,35; engagement 4,35; 5R 4,75',
      },
    ],
    grandStrategyIntro:
      'Capaian sasaran strategis diukur dengan indikator kinerja yang ditetapkan dalam kontrak kinerja unit tahun 2027. Terdapat 6 (enam) kelompok sasaran strategis dan 20 IKU departemen, yang didistribusikan kepada masing-masing unit sebagai PIC.',
    strategicGoals: [
      {
        id: 'sg-1',
        number: 1,
        perspective: 'Customer',
        title: 'Terwujudnya Peningkatan Citra Positif Lembaga',
        ikus: [
          {
            id: 'iku-1',
            number: 1,
            code: 'IUC.A1.1',
            name: 'Indeks Service Excellence',
            description:
              'Ukuran kepuasan pelanggan internal dan eksternal terhadap layanan kerumahtanggaan (dapur, laundry, keamanan, kebersihan, prasarana, armada) dengan skala 0–100. Layanan kerumahtanggaan termasuk komponen Indeks Kepuasan Layanan Eksternal Yayasan.',
            target: '85',
            pic: 'Seluruh unit (Sarpras, RT, Keamanan, K3, PUPP, Transportasi)',
            planning: [
              'Menetapkan Standar Mutu Layanan (SML) tiap unit',
              'Menyusun instrumen survei kepuasan layanan bersama TKO',
            ],
            execution: [
              'Menjalankan layanan sesuai SML dan SOP',
              'Menangani keluhan pelanggan secara cepat melalui hotline/WO',
            ],
            evaluation: [
              'Survei kepuasan per semester',
              'Tindak lanjut hasil survei dalam rapat koordinasi departemen',
            ],
          },
        ],
      },
      {
        id: 'sg-2',
        number: 2,
        perspective: 'Financial',
        title: 'Terwujudnya Pendanaan Yayasan yang Kokoh dan Mandiri',
        ikus: [
          {
            id: 'iku-2',
            number: 2,
            code: 'IUF.A1.1',
            name: 'Jumlah Pendapatan Lembaga/Unit',
            description:
              'Ukuran kontribusi unit kerumahtanggaan yang berpotensi menghasilkan pendapatan, antara lain produksi pabrik tahu dan bakso serta lahan dapur (Rumah Tangga), hasil pertanian dan peternakan (PUPP), layanan kendaraan (Transportasi), dan optimasi aset (Sarpras). Mendukung rasio kemandirian dana non-pendidikan Yayasan (30%).',
            target: '100% dari target pendapatan yang ditetapkan Yayasan',
            pic: 'Rumah Tangga, PUPP, Sarpras, Transportasi',
            planning: [
              'Memetakan sumber pendapatan tiap unit',
              'Menyusun skema bagi hasil bersama Bendahara Yayasan',
            ],
            execution: [
              'Menjalankan produksi dan layanan berbayar sesuai skema',
              'Mencatat pendapatan secara tertib dan transparan',
            ],
            evaluation: [
              'Rekap pendapatan bulanan',
              'Evaluasi skema bagi hasil Transportasi dan PUPP',
            ],
          },
          {
            id: 'iku-3',
            number: 3,
            code: 'IUF.A2.5',
            name: 'Nilai Kinerja Anggaran',
            description:
              'Ukuran efisiensi dan efektivitas penggunaan anggaran terhadap pagu (PPAS) dan capaian output program. Menjadi dasar pengendalian belanja, terutama pada pos utilitas listrik-air, makan murid, dan perawatan armada.',
            target: '86',
            pic: 'Seluruh unit',
            planning: [
              'Menyusun RAB sesuai pagu PPAS SK 115/2026',
              'Menetapkan jadwal serapan per semester',
            ],
            execution: [
              'Pengendalian belanja berbasis prioritas',
              'Efisiensi energi dan bahan habis pakai',
            ],
            evaluation: [
              'Monitoring serapan bulanan',
              'Laporan pertanggungjawaban semester dan tahunan',
            ],
          },
        ],
      },
      {
        id: 'sg-3',
        number: 3,
        perspective: 'Internal Business Process',
        title: 'Terwujudnya Tata Kelola Administrasi Lembaga',
        ikus: [
          {
            id: 'iku-4',
            number: 4,
            code: 'IUI.A2.1',
            name: 'Jumlah Regulasi dan Arsip yang Terdigitasi',
            description:
              'Tersedianya pedoman kerja yang terdigitalisasi: a) Pedoman/Grand Design, b) Bisnis Proses (BP), c) Standar Operasional Prosedur (SOP), d) Instruksi Kerja (IK), e) Standar Mutu Layanan (SML). Penilaian menekankan kualitas dan implementasi, bukan sekadar jumlah dokumen.',
            target: '100%',
            pic: 'Seluruh unit',
            planning: [
              'Inventarisasi kebutuhan dan revisi SOP/IK/SML tiap unit',
              'Melengkapi IK dan SML unit Keamanan',
            ],
            execution: [
              'Verifikasi dan validasi dokumen bersama Dept. TKO',
              'Sosialisasi dan implementasi pedoman kepada SDM',
            ],
            evaluation: [
              'Audit kepatuhan pelaksanaan SOP',
              'Laporan ketercapaian digitalisasi pedoman',
            ],
          },
          {
            id: 'iku-5',
            number: 5,
            code: 'IUI.A2.8',
            name: 'Rasio Kepatuhan Peraturan di Tempat Umum',
            description:
              'Ukuran kepatuhan seluruh sivitas dan tamu terhadap peraturan keamanan dan ketertiban di area umum lembaga, termasuk keselarasan SOP kegiatan unit lain dengan SOP Keamanan.',
            target: '100%',
            pic: 'Keamanan',
            planning: [
              'Mengusulkan arahan pimpinan agar seluruh unit mematuhi aturan tempat umum',
              'Menyusun sistem pemantauan kepatuhan',
            ],
            execution: [
              'Mewajibkan SOP kegiatan di luar lingkungan lembaga selaras dengan SOP Keamanan',
              'Patroli dan penertiban terjadwal',
            ],
            evaluation: [
              'Rekap pelanggaran per bulan',
              'Evaluasi bersama unit terkait',
            ],
          },
        ],
      },
      {
        id: 'sg-4',
        number: 4,
        perspective: 'Internal Business Process',
        title: 'Terwujudnya Tata Kelola Kerumahtanggaan Yayasan yang Optimal – Manajemen Aset Lembaga (SUI.B.1)',
        ikus: [
          {
            id: 'iku-6',
            number: 6,
            code: 'IUI.B1.1',
            name: 'Database Aset Teraudit',
            description:
              'Pendataan aset secara menyeluruh (jumlah, status kepemilikan, nilai, dan potensi pemanfaatan) yang akurasinya dapat dipertanggungjawabkan melalui audit internal (SPI) maupun eksternal (asset appraisal), sehingga memudahkan inventarisasi, kontrol nilai dan umur aset, serta pengamanannya.',
            target: '100%',
            pic: 'Sarana Prasarana (bersama Sekretariat dan Keuangan wilayah)',
            planning: [
              'Menyusun format database aset digital',
              'Menjadwalkan pencatatan per kampus',
            ],
            execution: [
              'Pencatatan, verifikasi dan pelabelan aset',
              'Pemetaan digital aset per lokasi',
            ],
            evaluation: [
              'Audit SPI atas database aset',
              'Pemutakhiran data setiap semester',
            ],
          },
          {
            id: 'iku-7',
            number: 7,
            code: 'IUI.B1.3',
            name: 'Database Digital Aset Pohon',
            description:
              'Sistem informasi untuk inventarisasi, pemantauan dan manajemen pohon sebagai aset lembaga, guna memudahkan keputusan pemeliharaan, kesehatan pohon dan mitigasi risiko yang ditimbulkannya.',
            target: '60% (matriks Yayasan 2026: 50%)',
            pic: 'PUPP',
            planning: [
              'Menetapkan atribut data: lokasi, jumlah, jenis dan kondisi pohon',
              'Membagi area pendataan per kampus',
            ],
            execution: [
              'Inventarisasi lapangan dan input data digital',
              'Penandaan pohon berisiko',
            ],
            evaluation: [
              'Validasi data',
              'Laporan progres pendataan triwulanan',
            ],
          },
          {
            id: 'iku-8',
            number: 8,
            code: 'IUI.B1.4',
            name: 'Produktivitas Aset (Pemanfaatan/Optimasi Aset)',
            description:
              'Ukuran pengembangan, pemanfaatan dan pengamanan aset lembaga, dibuktikan dengan perencanaan pemanfaatan terpadu, implementasi sesuai rencana, serta laporan tahunan pemanfaatan aset (sarana, lahan pertanian dan armada).',
            target: '100%',
            pic: 'Sarana Prasarana, PUPP, Transportasi',
            planning: [
              'Inventarisasi aset terpakai dari total aset (lahan, sarana, kendaraan)',
              'Rencana pemanfaatan aset terpadu',
            ],
            execution: [
              'Optimasi pemanfaatan sarana lembaga',
              'Pembayaran pajak, perawatan dan layanan kendaraan ke tiap unit',
            ],
            evaluation: [
              'Laporan tahunan pemanfaatan aset',
              'Evaluasi utilisasi armada',
            ],
          },
          {
            id: 'iku-9',
            number: 9,
            code: 'IUI.B1.5',
            name: 'Penurunan Kehilangan yang Signifikan',
            description:
              'Upaya lembaga memberikan rasa aman dan nyaman bagi stakeholder dan shareholder, ditandai dengan menurunnya kasus kehilangan aset maupun barang pribadi di lingkungan lembaga.',
            target: '100%',
            pic: 'Keamanan',
            planning: [
              'Pemetaan titik rawan kehilangan',
              'Penjadwalan turjawali (pengaturan, penjagaan, pengawalan, patroli)',
            ],
            execution: [
              'Patroli rutin dan piket jaga malam',
              'Smart Security System (HT PoC dan bot pelaporan)',
              'Koordinasi dengan Babinsa dan Bhabinkamtibmas',
            ],
            evaluation: [
              'Rekap kasus kehilangan bulanan',
              'Evaluasi pola kejadian dan tindak lanjut',
            ],
          },
        ],
      },
      {
        id: 'sg-5',
        number: 5,
        perspective: 'Internal Business Process',
        title: 'Terwujudnya Tata Kelola Kerumahtanggaan Yayasan yang Optimal – Peningkatan Layanan Daya Dukung Lembaga (SUI.B.2)',
        ikus: [
          {
            id: 'iku-10',
            number: 10,
            code: 'IUI.B2.1',
            name: 'Tingkat Kecepatan Penyelesaian WO/Hotline',
            description:
              'Mengukur efisiensi tim pendukung dalam merespons, memproses dan menutup permintaan atau keluhan (work order) dengan kategori ringan, sedang dan berat. Pada 2025 penyelesaian WO mencapai 99%.',
            target: '100%',
            pic: 'Sarana Prasarana',
            planning: [
              'Klasifikasi WO ringan, sedang, berat dengan standar waktu',
              'Jadwal preventive maintenance prasarana dan genset',
            ],
            execution: [
              'Perbaikan dan perawatan prasarana per wilayah',
              'Perawatan genset terjadwal',
            ],
            evaluation: [
              'Rekap WO bulanan',
              'Evaluasi waktu penyelesaian per kategori',
            ],
          },
          {
            id: 'iku-11',
            number: 11,
            code: 'IUI.B2.2',
            name: 'Tata Ruang, Landscape, Sarana dan Prasarana sesuai RT RW As-Syifa',
            description:
              'Kerangka perencanaan spasial untuk mengatur penggunaan lahan, infrastruktur dan pengembangan fasilitas di lingkungan kampus/asrama agar kondusif, aman dan terintegrasi.',
            target: '100% (draf RTRW)',
            pic: 'Sarana Prasarana',
            planning: [
              'Pemetaan kondisi eksisting kampus Jalancagak',
              'Penyusunan draf RTRW',
            ],
            execution: [
              'Penataan landscape, sarana dan prasarana sesuai draf',
              'Koordinasi dengan pimpinan dan unit pengguna',
            ],
            evaluation: [
              'Review draf RTRW',
              'Pengesahan oleh Pengurus',
            ],
          },
          {
            id: 'iku-12',
            number: 12,
            code: 'IUI.B2.3',
            name: 'Terpenuhinya Standar Nilai Gizi',
            description:
              'Komitmen memastikan setiap layanan makanan bagi murid dan santri memenuhi Angka Kecukupan Gizi (Permenkes No. 28 Tahun 2019) sesuai rekomendasi ahli gizi Klinik As-Syifa Medika, dengan memperhatikan usia, jenis kelamin dan aktivitas fisik.',
            target: '100%',
            pic: 'Rumah Tangga',
            planning: [
              'Penyusunan pedoman AKG dan siklus menu',
              'Penyusunan kebutuhan komoditi dan sarana dapur',
            ],
            execution: [
              'Koordinasi dengan ahli gizi dalam penentuan menu',
              'Pemesanan komoditi dan pengolahan sesuai SOP',
              'Suplai tahu, bakso dan nugget dari produksi internal',
            ],
            evaluation: [
              'Monitoring menu dan nilai gizi',
              'Evaluasi proses memasak dan makan murid',
            ],
          },
          {
            id: 'iku-13',
            number: 13,
            code: 'IUI.B2.4',
            name: 'Lingkungan Bersih dan Indah',
            description:
              'Mewujudkan lingkungan yang higienis (bersih dan sehat) sekaligus estetik (indah) sebagai manifestasi tata kelola yang baik, meliputi layanan kebersihan, pengelolaan sampah dan taman.',
            target: '4,75 dari 5 (matriks Yayasan 2026: 4,5)',
            pic: 'K3',
            planning: [
              'Jadwal kebersihan, pengangkutan sampah dan perawatan taman per kampus',
              'Penilaian 5R tiap unit',
            ],
            execution: [
              'Pengangkutan sampah dan residu ke TPA',
              'Pemeliharaan taman dan fogging',
            ],
            evaluation: [
              'Audit kebersihan berkala',
              'Survei persepsi lingkungan',
            ],
          },
          {
            id: 'iku-14',
            number: 14,
            code: 'IUI.B2.5',
            name: 'Zero Complain Laundry: a) Kebersihan, b) Kehilangan',
            description:
              'Penanganan keluhan pelanggan laundry dengan kualitas layanan terbaik untuk menekan jumlah keluhan, terutama aspek kebersihan pakaian dan kasus kehilangan.',
            target: 'a. ≤ 1% keluhan; b. ≤ 1% keluhan',
            pic: 'Rumah Tangga',
            planning: [
              'Perbaikan kualitas layanan berdasarkan catatan kinerja 2026',
              'Pengkodean pakaian murid',
            ],
            execution: [
              'Penanganan komplain cepat dan solutif',
              'Perapihan administrasi laundry',
            ],
            evaluation: [
              'Monitoring komplain per kampus',
              'Laporan berkala layanan laundry',
            ],
          },
          {
            id: 'iku-15',
            number: 15,
            code: 'IUI.B2.6',
            name: 'Peningkatan Produksi Pascapanen',
            description:
              'Upaya dan inovasi untuk memaksimalkan kuantitas, meningkatkan kualitas dan memperpanjang umur simpan hasil pertanian, perkebunan dan peternakan setelah panen.',
            target: '8% dari tahun sebelumnya (revisi; target awal 10%); tambahan produksi tanaman 5 ton',
            pic: 'PUPP',
            planning: [
              'Rencana tanam dan pemupukan per lahan',
              'Menghadirkan konsultan pertanian dan pascapanen',
            ],
            execution: [
              'Penanaman dan perawatan lahan Jalancagak dan Wanareja',
              'Pelatihan dan pameran pertanian',
            ],
            evaluation: [
              'Rekap hasil panen dan penjualan',
              'Evaluasi produktivitas lahan',
            ],
          },
          {
            id: 'iku-16',
            number: 16,
            code: 'IUI.B2.7',
            name: 'Zero Complain Layanan',
            description:
              'Upaya memberikan pelayanan terbaik dengan meminimalkan keluhan atas layanan keamanan dan kebersihan.',
            target: '≤ 1% keluhan',
            pic: 'Keamanan, K3',
            planning: [
              'Kanal pengaduan dan standar respons',
              'Pembagian penanggung jawab per kampus',
            ],
            execution: [
              'Penanganan keluhan sesuai SML',
              'Koordinasi lintas unit',
            ],
            evaluation: [
              'Rekap keluhan bulanan',
              'Tindak lanjut akar masalah',
            ],
          },
        ],
      },
      {
        id: 'sg-6',
        number: 6,
        perspective: 'Learning and Growth',
        title: 'Terwujudnya SDM Kompeten, Berakhlak Mulia dan Sejahtera',
        ikus: [
          {
            id: 'iku-17',
            number: 17,
            code: 'IUL.A1.6',
            name: 'Rasio Profil Ideal Security berbanding Jumlah SDM Security',
            description:
              'Perbandingan antara SDM security yang memenuhi profil ideal dengan jumlah total SDM security. Definisi operasional rasio perlu ditetapkan bersama Human Capital.',
            target: '1 : 3 (kontrak kinerja unit; matriks Yayasan 1 : 4)',
            pic: 'Keamanan',
            planning: [
              'Menetapkan profil ideal dan definisi rasio bersama Human Capital',
              'Pemetaan kompetensi 66 personel',
            ],
            execution: [
              'Pelatihan kerohanian dan karakter satpam',
              'Pembinaan berjenjang Kanit–Danru–Anggota',
            ],
            evaluation: [
              'Penilaian profil personel',
              'Rekomendasi kebutuhan SDM',
            ],
          },
          {
            id: 'iku-18',
            number: 18,
            code: 'IUL.A2.2',
            name: 'Indeks Kompetensi Kepemimpinan',
            description:
              'Ukuran kompetensi kepemimpinan manager hingga pengurus dalam mengelola unit kerja.',
            target: '4,35 skala 5',
            pic: 'Seluruh manager unit',
            planning: [
              'Identifikasi kebutuhan pengembangan kepemimpinan',
              'Rencana pembinaan',
            ],
            execution: [
              'Mengikuti program Pusdiklat',
              'Coaching oleh Direktur',
            ],
            evaluation: [
              'Asesmen kepemimpinan tahunan',
              'Tindak lanjut hasil asesmen',
            ],
          },
          {
            id: 'iku-19',
            number: 19,
            code: 'IUL.A3.3',
            name: 'Indeks Engagement Pegawai',
            description:
              'Tingkat keterikatan pegawai terhadap pekerjaan dan lembaga, dibangun melalui kebersamaan, komunikasi dan apresiasi.',
            target: '4,35 skala 5',
            pic: 'Seluruh unit',
            planning: [
              'Kalender kegiatan kebersamaan',
              'Rapat koordinasi berjenjang',
            ],
            execution: [
              'Bonding tim, munggahan dan buka bersama',
              'Iftor jamaah keluarga pengamanan',
            ],
            evaluation: [
              'Survei engagement',
              'Evaluasi kegiatan',
            ],
          },
          {
            id: 'iku-20',
            number: 20,
            code: 'IUL.A3.4',
            name: 'Indeks Implementasi 5R',
            description:
              'Penerapan Ringkas, Rapi, Resik, Rawat dan Rajin di area kerja seluruh unit.',
            target: '4,75 skala 5',
            pic: 'Seluruh unit (penilai: K3)',
            planning: [
              'Standar 5R area kerja',
              'Jadwal penilaian',
            ],
            execution: [
              'Kamis Bersih dan penataan area kerja',
              'Penilaian 5R tiap unit di semua kampus',
            ],
            evaluation: [
              'Laporan kebersihan area kerja',
              'Apresiasi unit terbaik',
            ],
          },
        ],
      },
    ],
  },
  bab4: {
    introText:
      'Berdasarkan Keputusan Pengurus Yayasan Nomor 115/SK/as-syifa/XI/2026 tentang Prioritas dan Plafon Anggaran Sementara (PPAS) Tahun Anggaran 2027, pagu Direktorat/Departemen Kerumahtanggaan ditetapkan sebesar Rp35.743.993.250 atau 21,91% dari total anggaran Yayasan, dengan sebaran per unit sebagai berikut.',
    unitBudgets: [
      { id: 'ub-1', unitName: 'Keamanan', ppasAmount: 155250000 },
      { id: 'ub-2', unitName: 'PU, Pertanian, Peternakan (PUPP)', ppasAmount: 700000000 },
      { id: 'ub-3', unitName: 'Sarana Prasarana', ppasAmount: 6043335000 },
      { id: 'ub-4', unitName: 'K3', ppasAmount: 339100000 },
      { id: 'ub-5', unitName: 'Transportasi', ppasAmount: 570185000 },
      { id: 'ub-6a', unitName: 'Rumah Tangga – Dapur', ppasAmount: 25712623250 },
      { id: 'ub-6b', unitName: 'Rumah Tangga – Laundry', ppasAmount: 2223500000 },
    ],
    unitBudgetsNote:
      'Rumah Tangga menyerap 78,16% pagu departemen karena mencakup makan murid dan santri serta laundry murid di empat kampus. Rincian pagu per pos untuk setiap unit disajikan pada Lampiran B.',
    categories: [
      { id: 'cat-1', category: 'Makan murid & santri', amount: 24774280000 },
      { id: 'cat-2', category: 'Laundry murid', amount: 2077200000 },
      { id: 'cat-3', category: 'Utilitas (listrik, air, telepon)', amount: 2658850000 },
      { id: 'cat-4', category: 'Prasarana', amount: 2345000000 },
      { id: 'cat-5', category: 'Sarana', amount: 1774290000 },
      { id: 'cat-6', category: 'Program/kegiatan unit', amount: 1097300000 },
      { id: 'cat-7', category: 'Perawatan, pajak & KIR kendaraan', amount: 530000000 },
      { id: 'cat-8', category: 'Operasional', amount: 434650000 },
      { id: 'cat-9', category: 'Transportasi', amount: 16000000 },
      { id: 'cat-10', category: 'IT', amount: 22640000 },
      { id: 'cat-11', category: 'ATK', amount: 13783250 },
    ],
    categoriesNote:
      'Biaya makan murid dan santri mendominasi (69,31%), disusul utilitas listrik-air (7,44%), prasarana (6,56%) dan laundry murid (5,81%). Karena itu, pengendalian harga komoditi dapur dan efisiensi energi menjadi kunci pencapaian Nilai Kinerja Anggaran.',
    rabComparisons: [
      {
        id: 'rc-1',
        unitName: 'Keamanan',
        ppasAmount: 155250000,
        rabAmount: 264185000,
        note: 'RAB melampaui pagu; perlu rasionalisasi',
      },
      {
        id: 'rc-2',
        unitName: 'PUPP',
        ppasAmount: 700000000,
        rabAmount: 700000000,
        note: 'Sesuai pagu',
      },
      {
        id: 'rc-3',
        unitName: 'Sarana Prasarana',
        ppasAmount: 6043335000,
        rabAmount: 6043334267,
        note: 'Total sesuai; komposisi pos bergeser',
      },
      {
        id: 'rc-4',
        unitName: 'K3',
        ppasAmount: 339100000,
        rabAmount: 339096700,
        note: 'Sesuai pagu; kebutuhan ideal Rp851,8 juta',
      },
    ],
    detailComparisonTitle: 'Perbandingan Pos Anggaran Sarana Prasarana',
    detailComparisonNote:
      'Pada Sarana Prasarana, total RAB sama dengan pagu, tetapi alokasi antarpos berbeda dari PPAS sehingga perlu disesuaikan atau dimintakan persetujuan pergeseran.',
    detailComparisons: [
      { id: 'dc-1', posName: 'Program/Kegiatan', ppasAmount: 200000000, rabAmount: 1181809762 },
      { id: 'dc-2', posName: 'Operasional', ppasAmount: 165000000, rabAmount: 132669000 },
      { id: 'dc-3', posName: 'Listrik', ppasAmount: 2544000000, rabAmount: 2757878505 },
      { id: 'dc-4', posName: 'Pajak Air Tanah', ppasAmount: 114000000, rabAmount: 135000000 },
      { id: 'dc-5', posName: 'Telepon', ppasAmount: 850000, rabAmount: 1121000 },
      { id: 'dc-6', posName: 'ATK', ppasAmount: 4985000, rabAmount: 5456000 },
      { id: 'dc-7', posName: 'Transportasi', ppasAmount: 4500000, rabAmount: 1000000 },
      { id: 'dc-8', posName: 'Sarana', ppasAmount: 1000000000, rabAmount: 401755000 },
      { id: 'dc-9', posName: 'Prasarana', ppasAmount: 2000000000, rabAmount: 1418470000 },
      { id: 'dc-10', posName: 'IT', ppasAmount: 10000000, rabAmount: 8175000 },
    ],
    revenueSources: [
      {
        id: 'rs-1',
        unitName: 'Rumah Tangga',
        source: 'Pabrik tahu, pabrik bakso, pabrik nugget (baru 2027), lahan pertanian dapur, UCO',
        note: 'Realisasi 2026 Rp469,2 juta (293,26%); catering eksternal ditiadakan agar dapur fokus pada murid dan santri',
      },
      {
        id: 'rs-2',
        unitName: 'PUPP',
        source: 'Hasil pertanian dan peternakan',
        note: 'Anggaran terpisah dan bagi hasil ke Yayasan',
      },
      {
        id: 'rs-3',
        unitName: 'Transportasi',
        source: 'Layanan kendaraan',
        note: 'Alur pembayaran perlu direviu; bagi hasil untuk perawatan dan operasional',
      },
      {
        id: 'rs-4',
        unitName: 'Sarana Prasarana',
        source: 'Optimasi pemanfaatan aset',
        note: 'Bagian dari IKU produktivitas aset',
      },
    ],
  },
  bab5: {
    intro:
      'Analisis risiko mengidentifikasi kejadian yang dapat menghambat pencapaian IKU 2027, beserta penyebab, dampak, tingkat risiko dan rencana mitigasinya.',
    risks: [
      {
        id: 'rk-1',
        risk: 'Biaya makan melampaui pagu',
        cause: 'Kenaikan harga komoditi; bertambahnya porsi murid, santri dan khidmat',
        impact: 'Defisit anggaran dapur; standar gizi terancam',
        level: 'Tinggi',
        mitigation: 'Kontrak harga dengan supplier; variasi bahan setara; suplai internal tahu, bakso, nugget',
        pic: 'Rumah Tangga',
      },
      {
        id: 'rk-2',
        risk: 'Biaya utilitas listrik-air membengkak',
        cause: 'Tarif naik; pemakaian tidak terkendali',
        impact: 'RAB listrik melampaui PPAS Rp213,9 juta',
        level: 'Tinggi',
        mitigation: 'Submeter per unit; jam operasional peralatan; kampanye hemat energi',
        pic: 'Sarana Prasarana',
      },
      {
        id: 'rk-3',
        risk: 'Kerusakan prasarana, genset dan mesin',
        cause: 'Perawatan reaktif; usia aset',
        impact: 'Layanan terganggu; WO menumpuk',
        level: 'Sedang',
        mitigation: 'Jadwal preventive maintenance; stok suku cadang kritis',
        pic: 'Sarana Prasarana',
      },
      {
        id: 'rk-4',
        risk: 'Kehilangan dan gangguan keamanan',
        cause: 'Kepatuhan rendah; SOP unit belum selaras; rasio security belum ideal',
        impact: 'Kerugian aset; turunnya rasa aman',
        level: 'Sedang',
        mitigation: 'Turjawali; Smart Security; SOP lintas unit; sinergi TNI/Polri',
        pic: 'Keamanan',
      },
      {
        id: 'rk-5',
        risk: 'RAB Keamanan melebihi pagu',
        cause: 'Usulan program dan sarana di atas PPAS',
        impact: 'Program tidak dapat dibiayai',
        level: 'Tinggi',
        mitigation: 'Rasionalisasi RAB sesuai prioritas sebelum pengesahan',
        pic: 'Keamanan, Direktur',
      },
      {
        id: 'rk-6',
        risk: 'Pagu K3 tidak mencukupi',
        cause: 'Kenaikan BBM dan bahan kebersihan',
        impact: 'Target lingkungan 4,75/5 tidak tercapai',
        level: 'Sedang',
        mitigation: 'Prioritas area layanan; usulan penyesuaian pagu bertahap',
        pic: 'K3',
      },
      {
        id: 'rk-7',
        risk: 'SDM operator sakit atau kurang kompeten',
        cause: 'Beban kerja; belum ada medical check-up',
        impact: 'Produktivitas dan mutu layanan turun',
        level: 'Sedang',
        mitigation: 'Medical check-up; pelatihan memasak dan laundry',
        pic: 'Rumah Tangga',
      },
      {
        id: 'rk-8',
        risk: 'Gagal panen dan bencana alam',
        cause: 'Cuaca ekstrem; hama',
        impact: 'Target pascapanen tidak tercapai',
        level: 'Sedang',
        mitigation: 'Konsultasi pertanian; diversifikasi tanaman; asuransi/cadangan',
        pic: 'PUPP',
      },
      {
        id: 'rk-9',
        risk: 'Armada tidak laik jalan',
        cause: 'Keterlambatan perawatan dan pajak',
        impact: 'Layanan kendaraan ke unit terhambat',
        level: 'Rendah',
        mitigation: 'Jadwal servis dan pajak/KIR; pemantauan kondisi armada',
        pic: 'Transportasi',
      },
    ],
  },
  bab6: {
    paragraphs: [
      'Rencana Kerja dan Anggaran Departemen Kerumahtanggaan tahun 2027 merupakan dokumen perencanaan layanan kerumahtanggaan yang menjabarkan Sasaran Strategis I.2 Renstra 2026–2030 ke dalam IKU, program, anggaran dan mitigasi risiko bagi enam unit di bawahnya.',
      'Keberhasilan pelaksanaan Renja ini tercermin pada kualitas dan profesionalisme pengelolaan aset dan layanan daya dukung, yang mencakup perencanaan, pelaksanaan, pengendalian, pengawasan dan koordinasi antarunit yang semakin baik, sesuai semangat milestone 2027 Perbaikan Internal.',
      'Dengan demikian, layanan kerumahtanggaan diharapkan dapat dirasakan manfaatnya oleh seluruh pelanggan internal maupun eksternal, serta mendukung lembaga dalam meningkatkan citra positif dan kemandirian Yayasan As-Syifa Al-Khoeriyyah.',
    ],
    signerRole: 'Direktur Kerumahtanggaan',
    signerName: 'Dicky Sandy Kadam, S.Sy.',
  },
  lampiran: {
    cascadingGroups: [
      {
        id: 'cg-1',
        header: 'PERSPEKTIF CUSTOMER – SUC.A.1 Peningkatan Indeks Kepuasan Layanan',
        items: [
          { id: 'ci-1', code: 'IUC.A1.1', name: 'Indeks Service Excellence', pic: 'Seluruh unit', targetPrev: '83 (Yayasan)', targetCurrent: '85' },
        ],
      },
      {
        id: 'cg-2',
        header: 'PERSPEKTIF FINANCIAL – SUF.A.1 / SUF.A.2',
        items: [
          { id: 'ci-2', code: 'IUF.A1.1', name: 'Jumlah Pendapatan Lembaga/Unit', pic: 'RT, PUPP, Sarpras, Transportasi', targetPrev: '100%', targetCurrent: '100%' },
          { id: 'ci-3', code: 'IUF.A2.5', name: 'Nilai Kinerja Anggaran', pic: 'Seluruh unit', targetPrev: '90%', targetCurrent: '86' },
        ],
      },
      {
        id: 'cg-3',
        header: 'PERSPEKTIF INTERNAL BUSINESS PROCESS – SUI.A.2 Tata Kelola Administrasi',
        items: [
          { id: 'ci-4', code: 'IUI.A2.1', name: 'Jumlah Regulasi dan Arsip yang Terdigitasi', pic: 'Seluruh unit', targetPrev: '100%', targetCurrent: '100%' },
          { id: 'ci-5', code: 'IUI.A2.8', name: 'Rasio Kepatuhan Peraturan di Tempat Umum', pic: 'Keamanan', targetPrev: '100%', targetCurrent: '100%' },
        ],
      },
      {
        id: 'cg-4',
        header: 'SUI.B.1 Manajemen Aset Lembaga',
        isSubgroup: true,
        items: [
          { id: 'ci-6', code: 'IUI.B1.1', name: 'Database Aset Teraudit', pic: 'Sarpras', targetPrev: '100%', targetCurrent: '100%' },
          { id: 'ci-7', code: 'IUI.B1.3', name: 'Database Digital Aset Pohon', pic: 'PUPP', targetPrev: '50%', targetCurrent: '60%' },
          { id: 'ci-8', code: 'IUI.B1.4', name: 'Produktivitas Aset', pic: 'Sarpras, PUPP, Transportasi', targetPrev: '100%', targetCurrent: '100%' },
          { id: 'ci-9', code: 'IUI.B1.5', name: 'Penurunan Kehilangan yang Signifikan', pic: 'Keamanan', targetPrev: '100%', targetCurrent: '100%' },
        ],
      },
      {
        id: 'cg-5',
        header: 'SUI.B.2 Peningkatan Layanan Daya Dukung Lembaga',
        isSubgroup: true,
        items: [
          { id: 'ci-10', code: 'IUI.B2.1', name: 'Tingkat Kecepatan Penyelesaian WO/Hotline', pic: 'Sarpras', targetPrev: '100%', targetCurrent: '100%' },
          { id: 'ci-11', code: 'IUI.B2.2', name: 'Tata Ruang, Landscape, Sarpras sesuai RTRW', pic: 'Sarpras', targetPrev: '100%', targetCurrent: '100% (draf)' },
          { id: 'ci-12', code: 'IUI.B2.3', name: 'Terpenuhinya Standar Nilai Gizi', pic: 'Rumah Tangga', targetPrev: '100%', targetCurrent: '100%' },
          { id: 'ci-13', code: 'IUI.B2.4', name: 'Lingkungan Bersih dan Indah', pic: 'K3', targetPrev: '4,5 dari 5', targetCurrent: '4,75 dari 5' },
          { id: 'ci-14', code: 'IUI.B2.5', name: 'Zero Complain Laundry (kebersihan, kehilangan)', pic: 'Rumah Tangga', targetPrev: '1%; 1%', targetCurrent: '1%; 1%' },
          { id: 'ci-15', code: 'IUI.B2.6', name: 'Peningkatan Produksi Pascapanen', pic: 'PUPP', targetPrev: '5% dari penjualan sebelumnya', targetCurrent: '8% dari tahun sebelumnya' },
          { id: 'ci-16', code: 'IUI.B2.7', name: 'Zero Complain', pic: 'Keamanan, K3', targetPrev: '1%', targetCurrent: '1%' },
        ],
      },
      {
        id: 'cg-6',
        header: 'PERSPEKTIF LEARNING AND GROWTH',
        items: [
          { id: 'ci-17', code: 'IUL.A1.6', name: 'Rasio Profil Ideal Security : Jumlah SDM Security', pic: 'Keamanan', targetPrev: '1 : 4', targetCurrent: '1 : 3' },
          { id: 'ci-18', code: 'IUL.A2.2', name: 'Indeks Kompetensi Kepemimpinan', pic: 'Seluruh manager', targetPrev: '4 skala 5', targetCurrent: '4,35 skala 5' },
          { id: 'ci-19', code: 'IUL.A3.3', name: 'Indeks Engagement Pegawai', pic: 'Seluruh unit', targetPrev: '5 skala 5', targetCurrent: '4,35 skala 5' },
          { id: 'ci-20', code: 'IUL.A3.4', name: 'Indeks Implementasi 5R', pic: 'Seluruh unit', targetPrev: '5 skala 5', targetCurrent: '4,75 skala 5' },
        ],
      },
    ],
    cascadingSourceNote:
      'Sumber: Matriks Cascading SS-IKU 2026–2030 sheet KRT dan SS IKU ALL; kontrak/perjanjian kinerja unit tahun 2027. Target PUPP 2027 merupakan hasil revisi (target awal 10% dari penjualan sebelumnya).',
    ppasSourceNote: 'Sumber: Lampiran Keputusan Pengurus Yayasan Nomor 115/SK/as-syifa/XI/2026.',
    ppasUnitGroups: [
      {
        id: 'ppas-1',
        code: '1',
        unitName: 'KEAMANAN',
        items: [
          { id: 'p1-1', label: 'Anggaran Program/Kegiatan', amount: 113250000 },
          { id: 'p1-2', label: 'Anggaran Operasional', amount: 19100000 },
          { id: 'p1-3', label: 'Anggaran ATK', amount: 900000 },
          { id: 'p1-4', label: 'Anggaran Transportasi', amount: 1000000 },
          { id: 'p1-5', label: 'Anggaran Sarana', amount: 20000000 },
          { id: 'p1-6', label: 'Anggaran IT', amount: 1000000 },
        ],
      },
      {
        id: 'ppas-2',
        code: '2',
        unitName: 'PU, PERTANIAN, PETERNAKAN (PUPP)',
        items: [
          { id: 'p2-1', label: 'Anggaran Program/Kegiatan', amount: 630000000 },
          { id: 'p2-2', label: 'Anggaran Operasional', amount: 32000000 },
          { id: 'p2-3', label: 'Anggaran ATK', amount: 1500000 },
          { id: 'p2-4', label: 'Anggaran Sarana', amount: 30000000 },
          { id: 'p2-5', label: 'Anggaran Prasarana', amount: 5000000 },
          { id: 'p2-6', label: 'Anggaran IT', amount: 1500000 },
        ],
      },
      {
        id: 'ppas-3',
        code: '3',
        unitName: 'SARANA PRASARANA',
        items: [
          { id: 'p3-1', label: 'Anggaran Program/Kegiatan', amount: 200000000 },
          { id: 'p3-2', label: 'Anggaran Operasional', amount: 165000000 },
          { id: 'p3-3', label: 'Anggaran Iuran Listrik Lembaga', amount: 2544000000 },
          { id: 'p3-4', label: 'Anggaran Pajak Air Tanah', amount: 114000000 },
          { id: 'p3-5', label: 'Anggaran Biaya Telpon Lembaga', amount: 850000 },
          { id: 'p3-6', label: 'Anggaran ATK', amount: 4985000 },
          { id: 'p3-7', label: 'Anggaran Transportasi', amount: 4500000 },
          { id: 'p3-8', label: 'Anggaran Sarana', amount: 1000000000 },
          { id: 'p3-9', label: 'Anggaran Prasarana', amount: 2000000000 },
          { id: 'p3-10', label: 'Anggaran IT', amount: 10000000 },
        ],
      },
      {
        id: 'ppas-4',
        code: '4',
        unitName: 'K3',
        items: [
          { id: 'p4-1', label: 'Anggaran Program/Kegiatan', amount: 137450000 },
          { id: 'p4-2', label: 'Anggaran Operasional', amount: 76550000 },
          { id: 'p4-3', label: 'Anggaran ATK', amount: 2400000 },
          { id: 'p4-4', label: 'Anggaran Transportasi', amount: 5000000 },
          { id: 'p4-5', label: 'Anggaran Sarana', amount: 76560000 },
          { id: 'p4-6', label: 'Anggaran Prasarana', amount: 40000000 },
          { id: 'p4-7', label: 'Anggaran IT', amount: 1140000 },
        ],
      },
      {
        id: 'ppas-5',
        code: '5',
        unitName: 'TRANSPORTASI',
        items: [
          { id: 'p5-1', label: 'Anggaran Program/Kegiatan', amount: 16600000 },
          { id: 'p5-2', label: 'Anggaran Operasional', amount: 18000000 },
          { id: 'p5-3', label: 'Anggaran Perawatan Kendaraan', amount: 350000000 },
          { id: 'p5-4', label: 'Anggaran Pajak Kendaraan & KIR', amount: 180000000 },
          { id: 'p5-5', label: 'Anggaran ATK', amount: 655000 },
          { id: 'p5-6', label: 'Anggaran Transportasi', amount: 1000000 },
          { id: 'p5-7', label: 'Anggaran Sarana', amount: 3430000 },
          { id: 'p5-8', label: 'Anggaran IT', amount: 500000 },
        ],
      },
      {
        id: 'ppas-6',
        code: '6',
        unitName: 'UNIT RUMAH TANGGA',
        items: [
          { id: 'p6-h0', label: '6.1 DAPUR', amount: 0, isSubHeader: true },
          { id: 'p6-h1', label: '6.1.1 Dapur Kampus Jalancagak', amount: 0, isSubHeader: true },
          { id: 'p6-1', label: 'Makan Murid & Santri LTIQ', amount: 9598600000 },
          { id: 'p6-2', label: 'Makan Non Murid + Santri (Khidmah, Satpam, Pertanian)', amount: 553500000 },
          { id: 'p6-3', label: 'Operasional Direktorat', amount: 12000000 },
          { id: 'p6-4', label: 'Operasional Unit Dapur', amount: 60000000 },
          { id: 'p6-5', label: 'ATK', amount: 1000000 },
          { id: 'p6-6', label: 'Transportasi', amount: 2500000 },
          { id: 'p6-7', label: 'Sarana Dapur', amount: 200000000 },
          { id: 'p6-8', label: 'Prasarana Dapur', amount: 100000000 },
          { id: 'p6-9', label: 'IT', amount: 6000000 },
          { id: 'p6-h2', label: '6.1.2 Dapur Kampus Wanareja', amount: 0, isSubHeader: true },
          { id: 'p6-10', label: 'Makan Murid & Santri LTIQ', amount: 6296030000 },
          { id: 'p6-11', label: 'Makan Non Murid + Santri (Khidmah, Satpam, Pertanian)', amount: 281250000 },
          { id: 'p6-12', label: 'Operasional Unit Dapur', amount: 10000000 },
          { id: 'p6-13', label: 'ATK', amount: 350000 },
          { id: 'p6-14', label: 'Sarana Dapur', amount: 152150000 },
          { id: 'p6-15', label: 'Prasarana Dapur', amount: 100000000 },
          { id: 'p6-16', label: 'IT', amount: 500000 },
          { id: 'p6-h3', label: '6.1.3 Dapur Kampus Sagalaherang', amount: 0, isSubHeader: true },
          { id: 'p6-17', label: 'Makan Murid', amount: 3483500000 },
          { id: 'p6-18', label: 'Makan Non Murid + Santri (Khidmah, Satpam, Pekerja Lapangan)', amount: 315450000 },
          { id: 'p6-19', label: 'Operasional Unit Dapur', amount: 10000000 },
          { id: 'p6-20', label: 'ATK', amount: 350000 },
          { id: 'p6-21', label: 'Sarana Dapur', amount: 152150000 },
          { id: 'p6-22', label: 'Prasarana Dapur', amount: 50000000 },
          { id: 'p6-23', label: 'IT', amount: 500000 },
          { id: 'p6-h4', label: '6.1.4 Dapur Kampus Jalancagak 2', amount: 0, isSubHeader: true },
          { id: 'p6-24', label: 'Makan Murid', amount: 3805400000 },
          { id: 'p6-25', label: 'Makan Non Murid (Khidmah dan Mahasiswa)', amount: 440550000 },
          { id: 'p6-26', label: 'Operasional Unit Dapur', amount: 10000000 },
          { id: 'p6-27', label: 'ATK', amount: 343250 },
          { id: 'p6-28', label: 'Sarana Dapur', amount: 50000000 },
          { id: 'p6-29', label: 'Prasarana Dapur', amount: 20000000 },
          { id: 'p6-30', label: 'IT', amount: 500000 },
          { id: 'p6-h5', label: '6.2 LAUNDRY', amount: 0, isSubHeader: true },
          { id: 'p6-h6', label: '6.2.1 Laundry Kampus Jalancagak', amount: 0, isSubHeader: true },
          { id: 'p6-31', label: 'Laundry Murid', amount: 482940000 },
          { id: 'p6-32', label: 'Operasional', amount: 10000000 },
          { id: 'p6-33', label: 'ATK', amount: 700000 },
          { id: 'p6-34', label: 'Transportasi', amount: 2000000 },
          { id: 'p6-35', label: 'Sarana Laundry', amount: 50000000 },
          { id: 'p6-36', label: 'Prasarana Laundry', amount: 10000000 },
          { id: 'p6-37', label: 'IT', amount: 1000000 },
          { id: 'p6-h7', label: '6.2.2 Laundry Kampus Wanareja', amount: 0, isSubHeader: true },
          { id: 'p6-38', label: 'Laundry Murid', amount: 1129680000 },
          { id: 'p6-h8', label: '6.2.3 Laundry Kampus Sagalaherang', amount: 0, isSubHeader: true },
          { id: 'p6-39', label: 'Laundry Murid', amount: 235980000 },
          { id: 'p6-40', label: 'Operasional', amount: 7000000 },
          { id: 'p6-41', label: 'ATK', amount: 300000 },
          { id: 'p6-42', label: 'Sarana Laundry', amount: 20000000 },
          { id: 'p6-43', label: 'Prasarana Laundry', amount: 10000000 },
          { id: 'p6-h9', label: '6.2.4 Laundry Kampus Jalancagak 2', amount: 0, isSubHeader: true },
          { id: 'p6-44', label: 'Laundry Murid', amount: 228600000 },
          { id: 'p6-45', label: 'Operasional', amount: 5000000 },
          { id: 'p6-46', label: 'ATK', amount: 300000 },
          { id: 'p6-47', label: 'Sarana Laundry', amount: 20000000 },
          { id: 'p6-48', label: 'Prasarana Laundry', amount: 10000000 },
        ],
      },
    ],
    rabRecapIntro:
      'Ringkasan RAB usulan yang telah disusun unit. RAB Rumah Tangga dan Transportasi mengikuti rincian PPAS pada Lampiran B.',
    rabRecapUnits: [
      {
        id: 'rr-1',
        unitName: 'Sarana Prasarana',
        items: [
          { id: 'rr1-1', posName: 'Program/Kegiatan', amount: 1181809762 },
          { id: 'rr1-2', posName: 'Operasional', amount: 132669000 },
          { id: 'rr1-3', posName: 'Listrik', amount: 2757878505 },
          { id: 'rr1-4', posName: 'Pajak Air', amount: 135000000 },
          { id: 'rr1-5', posName: 'Telepon', amount: 1121000 },
          { id: 'rr1-6', posName: 'ATK', amount: 5456000 },
          { id: 'rr1-7', posName: 'Transportasi', amount: 1000000 },
          { id: 'rr1-8', posName: 'Sarana', amount: 401755000 },
          { id: 'rr1-9', posName: 'Prasarana', amount: 1418470000 },
          { id: 'rr1-10', posName: 'IT', amount: 8175000 },
        ],
      },
      {
        id: 'rr-2',
        unitName: 'PU, Pertanian, Peternakan',
        items: [
          { id: 'rr2-1', posName: 'Program/Kegiatan (pertanian, peternakan, PU, pascapanen, engagement)', amount: 630000000 },
          { id: 'rr2-2', posName: 'Operasional', amount: 32000000 },
          { id: 'rr2-3', posName: 'Sarana', amount: 30000000 },
          { id: 'rr2-4', posName: 'Prasarana', amount: 5000000 },
          { id: 'rr2-5', posName: 'ATK', amount: 1500000 },
          { id: 'rr2-6', posName: 'IT', amount: 1500000 },
        ],
      },
      {
        id: 'rr-3',
        unitName: 'Keamanan',
        items: [
          { id: 'rr3-1', posName: 'Program & Kegiatan (operasional transport, komunikasi, piket, stakeholder TNI/Polri, dana taktis)', amount: 158720000 },
          { id: 'rr3-2', posName: 'Learning & Growth', amount: 36200000 },
          { id: 'rr3-3', posName: 'Smart Security System', amount: 16600000 },
          { id: 'rr3-4', posName: 'Sarana', amount: 35965000 },
          { id: 'rr3-5', posName: 'IT', amount: 15000000 },
          { id: 'rr3-6', posName: 'ATK', amount: 1700000 },
        ],
      },
      {
        id: 'rr-4',
        unitName: 'K3',
        items: [
          { id: 'rr4-1', posName: 'Program/Kegiatan', amount: 159250000 },
          { id: 'rr4-2', posName: 'Operasional', amount: 75550000 },
          { id: 'rr4-3', posName: 'ATK', amount: 349000 },
          { id: 'rr4-4', posName: 'Transportasi', amount: 2650000 },
          { id: 'rr4-5', posName: 'Sarana', amount: 100487700 },
          { id: 'rr4-6', posName: 'Prasarana', amount: 0 },
          { id: 'rr4-7', posName: 'IT', amount: 810000 },
        ],
      },
    ],
  },
};

export interface BlankRenjaParams {
  departmentName: string;
  organizationName: string;
  organizationAddress: string;
  city: string;
  fiscalYear: number;
  skPpasNumber: string;
  subUnits: string[];
  preparerName: string;
  preparerRole: string;
  approverName: string;
  approverRole: string;
}

export function createBlankRenja(params: BlankRenjaParams): RenjaDocument {
  const prevYear = params.fiscalYear - 1;
  const deptUpper = params.departmentName.toUpperCase();
  const orgUpper = params.organizationName.toUpperCase();
  const subUnitList = params.subUnits.length > 0 ? params.subUnits : ['Unit Operasional 1', 'Unit Operasional 2'];

  return {
    id: uid('renja'),
    savedAt: new Date().toISOString(),
    meta: {
      title: 'RENCANA KERJA DAN ANGGARAN',
      departmentName: deptUpper,
      fiscalYear: params.fiscalYear,
      previousYear: prevYear,
      organizationName: orgUpper,
      organizationAddress: params.organizationAddress || 'Alamat lengkap instansi/yayasan',
      city: params.city || 'Subang',
      documentDate: `1 Januari ${params.fiscalYear}`,
      renstraPeriod: `${prevYear}–${params.fiscalYear + 3}`,
      milestoneLabel: 'Perbaikan Internal',
      skPpasNumber: params.skPpasNumber || `001/SK/${prevYear}`,
      totalFoundationBudget: 10000000000,
      logoDataUrl: null,
      useDefaultLogo: true,
      showDigitalStamp: true,
      showSignatureInPreface: true,
      showSignatureInClosing: true,
      subUnitsSummary: subUnitList.join(' · '),
      signers: [
        {
          id: uid('signer'),
          label: 'Disusun oleh,',
          role: params.preparerRole || `Kepala ${params.departmentName}`,
          name: params.preparerName || 'Nama Penyusun',
          nip: '-',
          signatureDataUrl: null,
          signatureMethod: 'draw',
          signedAt: null,
          hashShort: null,
          qrDataUrl: null,
        },
        {
          id: uid('signer'),
          label: 'Mengetahui,',
          role: params.approverRole || `Pimpinan ${params.organizationName}`,
          name: params.approverName || 'Nama Pimpinan',
          nip: '-',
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
      paragraphs: [
        `Puji syukur kehadirat Allah SWT atas rahmat dan karunia-Nya sehingga Dokumen Rencana Kerja dan Anggaran (Renja) ${params.departmentName} ${params.organizationName} Tahun ${params.fiscalYear} dapat diselesaikan tepat waktu.`,
        `Renja ini menjadi pedoman ${params.departmentName} beserta unit di bawahnya dalam melaksanakan program dan mengukur capaian kinerja tahun ${params.fiscalYear}.`,
        `Penyusunan Renja berpedoman pada Rencana Strategis ${prevYear}–${params.fiscalYear + 3}, Matriks Cascading Sasaran Strategis dan Indikator Kinerja Utama, serta Keputusan Pengurus Nomor ${params.skPpasNumber || '-'} tentang Prioritas dan Plafon Anggaran Sementara (PPAS) Tahun Anggaran ${params.fiscalYear}.`,
      ],
      closingGreeting: 'والسلام عليكم ورحمة الله وبركاته',
      signerRole: params.preparerRole || `Kepala ${params.departmentName}`,
      signerName: params.preparerName || 'Nama Penyusun',
    },
    bab1: {
      latarBelakangParagraphs: [
        `${params.departmentName} berperan sebagai bagian strategis dalam mendukung pencapaian visi dan misi ${params.organizationName} pada periode Renstra ${prevYear}–${params.fiscalYear + 3}.`,
        `Pada tahun ${params.fiscalYear}, fokus utama diarahkan pada peningkatan mutu layanan, efisiensi anggaran, serta digitalisasi tata kelola operasional di seluruh unit kerja.`,
      ],
      units: subUnitList.map((u, idx) => ({
        id: uid('unit'),
        name: u,
        mainFunction: `Pelaksanaan operasional dan layanan utama ${u}`,
        ikuFocus: `Peningkatan mutu layanan dan efisiensi unit ${idx + 1}`,
      })),
      prevIkuIntro: `Berikut ringkasan capaian IKU ${prevYear} pada ${params.departmentName}.`,
      prevIkuUnitLabel: params.departmentName,
      prevIkuRows: [
        {
          id: uid('pi'),
          indicator: 'Indeks Kepuasan Layanan',
          target: '85',
          realization: '86',
          achievement: '101,18%',
        },
      ],
      prevRevenueIntro: `Rekapitulasi pendapatan unit tahun ${prevYear}.`,
      prevRevenueRows: [
        { id: uid('pr'), description: 'Program Layanan Utama', target: 100000000, realization: 105000000 },
      ],
      prevIkuFootnote: 'Data capaian disusun berdasarkan laporan evaluasi akhir tahun sebelumnya.',
      prevBudgetIntro: `Realisasi serapan anggaran tahun ${prevYear}.`,
      prevBudgetRows: [
        { id: uid('pb'), indicator: 'Operasional & Program Kerja', allocation: 500000000, realization: 475000000 },
      ],
      prevBudgetNote: 'Evaluasi serapan anggaran menjadi dasar penyusunan pagu tahun berjalan.',
      targetAchievements: [
        `Peningkatan Indeks Service Excellence dan tata kelola terdokumentasi 100%.`,
        `Pengelolaan anggaran sesuai PPAS ${params.fiscalYear} secara transparan dan akuntabel.`,
      ],
      objectives: [
        `Menjadi acuan ${params.departmentName} dalam menjalankan program tahun ${params.fiscalYear}.`,
        `Menjabarkan sasaran strategis dan IKU ke dalam program kerja, target, dan anggaran.`,
        `Menjadi alat evaluasi capaian kinerja dan pengendalian anggaran.`,
      ],
      benefits: `Renja ini memberikan gambaran menyeluruh mengenai input–proses–output program ${params.departmentName} tahun ${params.fiscalYear} serta menjadi dasar akuntabilitas kinerja kepada pimpinan.`,
    },
    bab2: {
      intro: `Bab ini menyajikan analisis situasi internal (kekuatan dan kelemahan) dan eksternal (peluang dan ancaman) ${params.departmentName} menggunakan pendekatan 5M (Man, Material, Money, Methods, System).`,
      strengths: [
        { id: uid('s'), text: 'SDM berpengalaman dan berkomitmen pada mutu layanan', tag: 'Man' },
        { id: uid('s'), text: 'Prosedur operasional standar telah tersedia', tag: 'Method' },
      ],
      weaknesses: [
        { id: uid('w'), text: 'Digitalisasi arsip dan pelaporan belum menyeluruh', tag: 'System' },
      ],
      opportunities: [
        { id: uid('o'), text: 'Dukungan transformasi digital dari pimpinan', tag: 'Eksternal' },
      ],
      threats: [
        { id: uid('t'), text: 'Kenaikan harga bahan operasional dan kebutuhan tak terduga', tag: 'Eksternal' },
      ],
      strategySO: ['Optimalisasi digitalisasi layanan berbasis kekuatan SDM'],
      strategyWO: ['Pelatihan kompetensi dan pemutakhiran sistem kerja'],
      strategyST: ['Pengendalian biaya operasional dan kontrak pemasok'],
      strategyWT: ['Rasionalisasi RAB berbasis prioritas'],
    },
    bab3: {
      strategyMapIntro: `Sasaran strategis ${params.departmentName} tahun ${params.fiscalYear} dikelompokkan ke dalam empat perspektif Balanced Scorecard.`,
      strategyMap: [
        {
          id: uid('sm'),
          perspective: 'Customer',
          ssuList: ['Peningkatan Indeks Kepuasan Layanan'],
          ikuSummary: 'Indeks Service Excellence 85',
        },
        {
          id: uid('sm'),
          perspective: 'Financial',
          ssuList: ['Efisiensi dan Efektivitas Keuangan'],
          ikuSummary: 'Nilai Kinerja Anggaran 86',
        },
        {
          id: uid('sm'),
          perspective: 'Internal Business Process',
          ssuList: ['Penguatan Tata Kelola dan Layanan Unit'],
          ikuSummary: 'Digitalisasi SOP 100%',
        },
        {
          id: uid('sm'),
          perspective: 'Learning and Growth',
          ssuList: ['Pengembangan Kompetensi SDM'],
          ikuSummary: 'Indeks Engagement 4,35',
        },
      ],
      grandStrategyIntro: `Berikut penjabaran sasaran strategis dan Indikator Kinerja Utama (IKU) tahun ${params.fiscalYear}.`,
      strategicGoals: [
        {
          id: uid('sg'),
          number: 1,
          perspective: 'Customer',
          title: 'Terwujudnya Layanan Prima dan Kepuasan Pemangku Kepentingan',
          ikus: [
            {
              id: uid('iku'),
              number: 1,
              code: 'IUC.A1.1',
              name: 'Indeks Service Excellence',
              description: `Ukuran kepuasan pelanggan internal dan eksternal terhadap layanan ${params.departmentName}.`,
              target: '85',
              pic: 'Seluruh unit',
              planning: ['Menetapkan Standar Mutu Layanan (SML)'],
              execution: ['Menjalankan layanan sesuai SOP'],
              evaluation: ['Survei kepuasan per semester'],
            },
          ],
        },
      ],
    },
    bab4: {
      introText: `Berdasarkan Keputusan Pengurus Nomor ${params.skPpasNumber || '-'} tentang PPAS Tahun Anggaran ${params.fiscalYear}, berikut sebaran pagu anggaran per unit.`,
      unitBudgets: subUnitList.map((u) => ({
        id: uid('ub'),
        unitName: u,
        ppasAmount: 250000000,
      })),
      unitBudgetsNote: 'Rincian pagu per pos disajikan pada Lampiran B.',
      categories: [
        { id: uid('cat'), category: 'Program/kegiatan unit', amount: subUnitList.length * 150000000 },
        { id: uid('cat'), category: 'Operasional', amount: subUnitList.length * 75000000 },
        { id: uid('cat'), category: 'Sarana & ATK', amount: subUnitList.length * 25000000 },
      ],
      categoriesNote: 'Pengendalian belanja berbasis prioritas menjadi kunci pencapaian Nilai Kinerja Anggaran.',
      rabComparisons: subUnitList.map((u) => ({
        id: uid('rc'),
        unitName: u,
        ppasAmount: 250000000,
        rabAmount: 250000000,
        note: 'Sesuai pagu',
      })),
      detailComparisonTitle: `Perbandingan Pos Anggaran ${subUnitList[0]}`,
      detailComparisonNote: 'Rincian perbandingan alokasi per pos antara PPAS dan RAB Usulan.',
      detailComparisons: [
        { id: uid('dc'), posName: 'Program/Kegiatan', ppasAmount: 150000000, rabAmount: 150000000 },
        { id: uid('dc'), posName: 'Operasional', ppasAmount: 75000000, rabAmount: 75000000 },
        { id: uid('dc'), posName: 'Sarana & ATK', ppasAmount: 25000000, rabAmount: 25000000 },
      ],
      revenueSources: [
        {
          id: uid('rs'),
          unitName: subUnitList[0],
          source: 'Optimalisasi layanan dan aset unit',
          note: 'Mendukung kemandirian operasional',
        },
      ],
    },
    bab5: {
      intro: `Analisis risiko mengidentifikasi kejadian yang dapat menghambat pencapaian IKU ${params.fiscalYear} beserta rencana mitigasinya.`,
      risks: [
        {
          id: uid('rk'),
          risk: 'Kenaikan biaya operasional di luar proyeksi',
          cause: 'Inflasi harga pasar dan kebutuhan mendadak',
          impact: 'Defisit anggaran unit',
          level: 'Sedang',
          mitigation: 'Rasionalisasi belanja dan kontrak harga pemasok',
          pic: subUnitList[0],
        },
      ],
    },
    bab6: {
      paragraphs: [
        `Rencana Kerja dan Anggaran ${params.departmentName} tahun ${params.fiscalYear} menjadi pedoman operasional dan pengendalian anggaran bagi seluruh unit di bawahnya.`,
        `Semoga program kerja yang telah disusun dapat terlaksana dengan optimal dan memberikan manfaat terbaik bagi ${params.organizationName}.`,
      ],
      signerRole: params.preparerRole || `Kepala ${params.departmentName}`,
      signerName: params.preparerName || 'Nama Penyusun',
    },
    lampiran: {
      cascadingGroups: [
        {
          id: uid('cg'),
          header: 'PERSPEKTIF CUSTOMER – Peningkatan Indeks Kepuasan Layanan',
          items: [
            {
              id: uid('ci'),
              code: 'IUC.A1.1',
              name: 'Indeks Service Excellence',
              pic: 'Seluruh unit',
              targetPrev: '83',
              targetCurrent: '85',
            },
          ],
        },
      ],
      cascadingSourceNote: `Sumber: Matriks Cascading SS-IKU ${prevYear}–${params.fiscalYear + 3}.`,
      ppasSourceNote: `Sumber: Lampiran Keputusan Pengurus Nomor ${params.skPpasNumber || '-'}.`,
      ppasUnitGroups: subUnitList.map((u, idx) => ({
        id: uid('ppas'),
        code: String(idx + 1),
        unitName: u.toUpperCase(),
        items: [
          { id: uid('pi'), label: 'Anggaran Program/Kegiatan', amount: 150000000 },
          { id: uid('pi'), label: 'Anggaran Operasional', amount: 75000000 },
          { id: uid('pi'), label: 'Anggaran Sarana & ATK', amount: 25000000 },
        ],
      })),
      rabRecapIntro: `Ringkasan RAB usulan ${params.departmentName} tahun ${params.fiscalYear}.`,
      rabRecapUnits: subUnitList.map((u) => ({
        id: uid('rr'),
        unitName: u,
        items: [
          { id: uid('rri'), posName: 'Program/Kegiatan', amount: 150000000 },
          { id: uid('rri'), posName: 'Operasional', amount: 75000000 },
          { id: uid('rri'), posName: 'Sarana & ATK', amount: 25000000 },
        ],
      })),
    },
  };
}
