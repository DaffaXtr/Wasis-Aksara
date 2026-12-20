/**
 * candiData: Gambar & sejarah candi (Brief Prototipe REVISI, bagian "Gambar lan Sejarah Candi").
 * Ditampilkan pada popup sebelum level dimulai.
 * model3d: model .glb yang dimuat <model-viewer> saat pemain menekan "Deleng 3D" (bisa diputar & AR).
 *          scan (opsional): embed Sketchfab hasil pindai asli, dibuka dari tautan di bawah viewer (butuh internet).
 * background: latar layar level.
 */
export const candiData = {
  tikus: {
    name: 'Candi Tikus',
    location: 'Dhukuh Dinuk, Desa Temon, Trowulan, Mojokerto',
    image: '/assets/images/candi-tikus.webp',
    background: '/assets/images/Bg_CandiTikusNew.webp',
    model3d: {
      // Dibuat ulang dengan: node tools/build_candi_tikus.mjs
      src: '/assets/models/candi-tikus.glb',
      scan: {
        embedUrl: 'https://sketchfab.com/models/98beaa2f618945cea6e470e89c214dbd/embed',
        credit: 'Model scan: "Candi Tikus Low Resolution" dening Om Husnul (Sketchfab)'
      }
    },
    history: [
      'Candi Tikus minangka salah sawijining candi kang misuwur ing Trowulan, Mojokerto, mapan ing Dhukuh Dinuk, Desa Temon. Candi iki ditemokake maneh ing taun 1914 sawise kakubur lemah. Banjur dipugar kanthi jangkep ing taun 1984–1985.',
      'Jeneng Tikus dijupuk saka sebutan masyarakat amarga papan panggonane biyen dipercaya minangka susuh tikus. Candi iki diprakirakake dibangun ing abad kaping 13–14, nanging durung ana cathetan kang nerangake sapa lan kapan candi iki dibangun.',
      'Wujude candi nduweni kolam utawa patirtan, mula fungsine isih dadi rembugan para ahli. Ana kang nganggep minangka papan adus kulawarga raja, papan penampungan lan panyalur banyu, uga papan pangibadahan.',
      'Ciri khas Candi Tikus yaiku anane menara utama kang diubengi wolung menara cilik, sarta 17 pancuran banyu awujud kembang teratai lan makara. Bangunan iki uga nggunakake rong ukuran bata abang, yaiku bata gedhe lan bata cilik, dene pancurane digawe saka bata lan watu andesit.'
    ]
  },
  brahu: {
    name: 'Candi Brahu',
    location: 'Dhusun Muteran, Desa Kejagan, Trowulan, Mojokerto',
    image: '/assets/images/candi-brahu.webp',
    background: '/assets/images/bg-candi-brahu.webp',
    // Dibuat ulang dengan: node tools/build_candi_trowulan.mjs
    model3d: { src: '/assets/models/candi-brahu.glb' },
    history: [
      'Candi Brahu dumunung ing Dhusun Muteran, Desa Kejagan, Kecamatan Trowulan, Kabupaten Mojokerto. Candi iki wiwit kacathet ing taun 1815 dening Wardenaar nalika nindakake panliten tinggalan arkeologi ing Mojokerto.',
      'Candi Brahu diprakirakake minangka candi paling tuwa ing Trowulan. Jenenge dipercaya asal saka tembung Waharu utawa Warahu kang kasebut ing Prasasti Alasantan taun 939 Masehi nalika jaman Raja Mpu Sindok.',
      'Candi Brahu diprakirakake nduweni latar agama Buddha. Bab iki katon saka wujud bangunan lan rerenggan payone kang mirip stupa. Bangunan candi awujud persegi kang dumadi saka sikil, awak, lan payon. Lawang mlebu menyang selasar ana ing sisih kulon kanthi undhak-undhakan.',
      'Miturut crita kang sumebar, Candi Brahu biyen digunakake minangka papan kremasi utawa pangobongan layon para raja Majapahit. Nanging, asil panliten durung nemokake tilas awu utawa sisa kremasi ing njero bilik candi.'
    ]
  },
  bajang_ratu: {
    name: 'Candi Bajang Ratu',
    location: 'Dhusun Kraton, Desa Temon, Trowulan, Mojokerto',
    image: '/assets/images/candi-bajang-ratu.webp',
    background: '/assets/images/bg-candi-bajang-ratu.webp',
    model3d: { src: '/assets/models/candi-bajang-ratu.glb' },
    history: [
      'Candi Bajang Ratu dumunung ing Dhusun Kraton, Desa Temon, Kecamatan Trowulan, Kabupaten Mojokerto, Jawa Timur. Candi iki minangka gapura suci kang nduweni corak agama Hindu lan dipercaya dibangun kanggo ngurmati sedahe Raja Jayanegara, raja kapindho ing Karajan Majapahit.',
      'Raja Jayanegara jumeneng nata wiwit taun 1309 nganti 1328 Masehi. Miturut Kitab Pararaton, sedahe Jayanegara kasebut diarani bali menyang alam Wisnu. Gapura Bajang Ratu dipercaya dibangun dening Tribhuwana Wijayatunggadewi minangka pangurmatan marang Jayanegara, kang sabanjure dianakake upacara Sradha kanggo ngurmati arwahe.',
      'Jeneng Bajang Ratu dumadi saka tembung bajang kang tegese cilik lan ratu kang tegese raja. Jeneng kasebut digayutake karo Jayanegara kang munggah tahta nalika umur 15 taun. Wujude bangunan kang kaya candi iki dipercaya minangka gapura mlebu menyang papan suci.'
    ]
  },
  wringin_lawang: {
    name: 'Candi Wringin Lawang',
    location: 'Desa Jatipasar, Trowulan, Mojokerto',
    image: '/assets/images/candi-wringin-lawang.webp',
    background: '/assets/images/bg-candi-wringin-lawang.webp',
    model3d: { src: '/assets/models/candi-wringin-lawang.glb' },
    history: [
      'Candi Wringin Lawang dumunung ing Desa Jatipasar, Kecamatan Trowulan, Kabupaten Mojokerto. Candi iki minangka salah sawijining tinggalan arkeologi saka Karajan Majapahit kang diprakirakake dibangun ing abad kaping 14.',
      'Candi Wringin Lawang awujud gapura bentar, yaiku gapura kang dumadi saka rong bangunan kapisah tanpa payon. Bangunan iki digawe saka bata abang lan nggambarake gaya arsitektur Hindu-Buddha. Candi iki diprakirakake minangka lawang mlebu menyang kompleks kraton Majapahit.',
      'Saliyane nduweni nilai sejarah lan arsitektur, Candi Wringin Lawang uga raket karo mitos kang dipercaya dening masyarakat. Ana kapercayan yen gapura iki dijaga dening roh alus lan wit ringin ing sakiwa tengene dianggep minangka papan panggonane makhluk alus.',
      'Masyarakat uga percaya yen ana pasangan kekasih kang ngalami crita tragis ing papan kasebut. Maneka warna mitos kasebut dadi bagean saka crita rakyat lan narik kawigaten para wisatawan.'
    ]
  }
};

/**
 * levelData: Konfigurasi level permainan sesuai Brief Prototipe REVISI.
 * reward: item yang didapat pemain setelah menyelesaikan level.
 * guide: ucapan karakter pemandu (sapaan, sejarah ringkas, misi) yang tampil setelah popup sejarah/AR.
 * map: posisi pada map-4candi.webp dalam persen — temple: titik tengah bangunan [x, y],
 *      plate: kotak papan nama bawaan gambar [x0, y0, x1, y1] yang ditutup papan nama DOM.
 */
export const levelData = [
  {
    level: 1,
    sceneKey: 'Level1Scene',
    candi: 'tikus',
    title: 'Misteri Cathetan Patirtan',
    description: 'Nyilem ing patirtan, usap lumut ing watu, banjur tulis 10 tembung Latin dadi aksara Jawa.',
    reward: { id: 'kunci', name: 'Kunci', icon: '🔑', image: '/assets/images/item-kunci.webp' },
    guide: [
      'Sugeng rawuh ing Candi Tikus, Baskara! Aku Ki Pandhu, pemandu sing bakal ngancani lakumu ing Trowulan.',
      'Candi Tikus iki patirtan peninggalan Majapahit. Menara utamane diubengi wolung menara cilik, lan ana 17 pancuran banyu awujud kembang teratai lan makara.',
      'Misimu: nyilema menyang dhasar blumbang, usapen lumut ing watu kuna, banjur tulisen 10 tembung sing ana ing kono nganggo aksara Jawa. Yen kasil, kowe oleh Kunci!'
    ],
    map: { temple: [19.7, 63.5], plate: [11.96, 71.41, 27.87, 76.3] }
  },
  {
    level: 2,
    sceneKey: 'Level2Scene',
    candi: 'brahu',
    title: 'Ndandani Prasasti Kuno',
    description: 'Tilikana relung Candi Brahu, bukak peti watu prasasti, banjur jangkepi 10 ukara rumpang nganggo pecahan watu aksara.',
    reward: { id: 'kaca_pembesar', name: 'Kaca Pembesar', icon: '🔍', image: '/assets/images/item-kaca-pembesar.webp' },
    guide: [
      'Kowe wis tekan Candi Brahu, Baskara. Candi bata abang iki diprakirakake candi paling tuwa ing Trowulan, lan payone mirip stupa.',
      'Jenenge dipercaya asal saka tembung Waharu utawa Warahu ing Prasasti Alasantan taun 939 Masehi, jaman Raja Mpu Sindok.',
      'Delengen relung ing tengah awak Candi Brahu kae! Ing kono sinimpen peti watu isi prasasti sing wis rusak. Jangkepana 10 ukara rumpang nganggo pecahan watu aksara supaya prasasti pulih, lan kowe bakal antuk pusaka Kaca Pembesar!'
    ],
    map: { temple: [36.2, 39.5], plate: [30.74, 47.82, 41.51, 52.39] }
  },
  {
    level: 3,
    sceneKey: 'Level3Scene',
    candi: 'bajang_ratu',
    title: 'Nemokke Ukara',
    description: 'Tilikana lawang Gapura Bajang Ratu, bukak lontar pusaka, banjur benerna 10 ukara sing kliru nganggo keyboard aksara.',
    reward: { id: 'gulungan_kertas', name: 'Gulungan Kertas', icon: '📜', image: '/assets/images/item-gulungan-kertas.webp' },
    guide: [
      'Iki Gapura Bajang Ratu, Baskara. Gapura paduraksa suci iki dibangun kanggo ngurmati Raja Jayanegara, raja kapindho Majapahit.',
      'Bajang tegese cilik, ratu tegese raja, amarga Jayanegara munggah tahta nalika umur 15 taun. Ukiran ing gapura iki endah banget!',
      'Tilikana lawang tengah gapura suci kae! Ing kono sinimpen naskah lontar sing sapérangan tembunge kliru panulisane. Gunakna ketelitianmu lan Kaca Pembesar kanggo nemokake tembung sing salah, banjur benerna nganggo keyboard aksara!'
    ],
    map: { temple: [61.6, 21.5], plate: [55.56, 29.97, 67.46, 34.75] }
  },
  {
    level: 4,
    sceneKey: 'Level4Scene',
    candi: 'wringin_lawang',
    title: 'Komik Mini Aksara',
    description: 'Tilikana celah Gapura Wringin Lawang, pilih tema crita, banjur isenana gelembung komik nganggo aksara Jawa.',
    reward: { id: 'mahkota', name: 'Mahkota', icon: '👑', image: '/assets/images/item-mahkota.webp' },
    guide: [
      'Saiki kowe ana ing Candi Wringin Lawang, gapura bentar bata abang sing dumadi saka rong bangunan kapisah tanpa payon.',
      'Gapura iki diprakirakake lawang mlebu menyang kompleks kraton Majapahit, lan wit ringin ing sacedhake ngemu akeh crita rakyat.',
      'Iki tantangan pungkasan, Baskara! Tilikana celah tengah gapura sing sumunar kae. Gunakna Gulungan Kertas pusakamu kanggo ngrampungake komik mini aksara Jawa supaya gerbang kraton kabukak lan kowe antuk Mahkota!'
    ],
    map: { temple: [81.3, 40.4], plate: [74.64, 49.42, 87.92, 54.2] }
  }
];

export const TOTAL_LEVELS = levelData.length;

export const getLevel = (level) => levelData.find((item) => item.level === level);
export const getCandi = (level) => candiData[getLevel(level)?.candi];
