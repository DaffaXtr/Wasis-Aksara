/**
 * level4Data: Isi Level 4 "Komik Mini Aksara" — Candi Wringin Lawang (Brief Prototipe REVISI).
 * Siswa milih 1 saka 3 tema. Saben tema ana 3 panel; saben panel ana gelembung pacelathon kosong
 * sing kudu diisi nganggo aksara Jawa. Wangsulan bebas (kreatif), mula sing dipriksa yaiku
 * panulisan sing trep (aksara dhisik, sandhangan sawise) lan dawane, dudu tembung sing persis.
 * `example` dituduhake ing papan skor minangka conto wangsulan.
 *
 * scene: latar panel — 'home' (omah), 'candi' (foto Wringin Lawang), 'class' (kelas).
 * cast: paraga ing panel (emoji sauntara, bisa diganti gambar).
 */
export const level4Data = {
  prompt: 'Ing Gapura Wringin Lawang, Baskara nemokake lembaran prasasti kang isine crita ora rampung. Kanggo mbukak gerbang pungkasan, dheweke kudu ngrampungake crita kasebut kanthi nggawe komik nggunakake aksara Jawa.',
  // Minimal suku kata aksara ing saben gelembung
  minClusters: 3,
  themes: [
    {
      id: 'dolan',
      title: 'Dolan Menyang Wringin Lawang',
      icon: '🚗',
      cover: '/assets/images/komik/dolan-1.webp',
      summary: 'Ngrancang dolan karo kulawarga, takon sejarah marang pemandu, banjur crita ing ngarep kelas.',
      panels: [
        {
          caption: 'Siswa ngrancang dolan menyang Candi Wringin Lawang bareng kulawargane.',
          scene: 'home',
          image: '/assets/images/komik/dolan-1.webp',
          cast: ['🧒', '👨‍👩‍👧'],
          bubbles: [
            { speaker: 'Siswa', prompt: 'Ajaken kulawargamu dolan menyang candi.', example: { latin: 'Ayo dolan menyang candi!', aksara: 'ꦲꦪꦺꦴꦢꦺꦴꦭꦤ꧀ꦩꦼꦚꦁꦕꦤ꧀ꦢꦶ꧉' } }
          ]
        },
        {
          caption: 'Tekan candi, siswa ngamati bangunan lan takon sejarahe marang pemandu. Pemandu banjur mangsuli.',
          scene: 'candi',
          image: '/assets/images/komik/dolan-2.webp',
          cast: ['🧒', '👨‍🦳'],
          bubbles: [
            { speaker: 'Siswa', prompt: 'Takona sejarah candi marang pemandu.', example: { latin: 'Candi iki dibangun kapan?', aksara: 'ꦕꦤ꧀ꦢꦶꦲꦶꦏꦶꦢꦶꦧꦔꦸꦤ꧀ꦏꦥꦤ꧀' } },
            { speaker: 'Pemandu', prompt: 'Wangsulana pitakone siswa.', example: { latin: 'Iki tinggalan Majapahit.', aksara: 'ꦲꦶꦏꦶꦠꦶꦁꦒꦭꦤ꧀ꦩꦗꦥꦲꦶꦠ꧀꧉' } }
          ]
        },
        {
          caption: 'Esuke ing sekolah, siswa nyritakake pengalamane ing ngarep kelas.',
          scene: 'class',
          image: '/assets/images/komik/dolan-3.webp',
          cast: ['🧒', '👩‍🏫'],
          bubbles: [
            { speaker: 'Siswa', prompt: 'Critakna pengalamanmu ing ngarep kelas.', example: { latin: 'Aku wingi dolan menyang Wringin Lawang.', aksara: 'ꦲꦏꦸꦮꦶꦔꦶꦢꦺꦴꦭꦤ꧀ꦩꦼꦚꦁꦮꦿꦶꦔꦶꦤ꧀ꦭꦮꦁ꧉' } }
          ]
        }
      ]
    },
    {
      id: 'nguri',
      title: 'Nguri-Uri Budaya',
      icon: '🛡️',
      cover: '/assets/images/komik/nguri-1.webp',
      summary: 'Study tour bareng kanca, weruh kanca ngrusak candi, banjur ngelingake supaya njaga peninggalan sejarah.',
      panels: [
        {
          caption: 'Siswa study tour menyang Wringin Lawang bareng kanca-kancane.',
          scene: 'candi',
          image: '/assets/images/komik/nguri-1.webp',
          cast: ['🧒', '👫'],
          bubbles: [
            { speaker: 'Siswa', prompt: 'Ajaken kanca-kancamu sinau ing candi.', example: { latin: 'Ayo sinau ing Wringin Lawang!', aksara: 'ꦲꦪꦺꦴꦱꦶꦤꦲꦸꦲꦶꦁꦮꦿꦶꦔꦶꦤ꧀ꦭꦮꦁ꧉' } }
          ]
        },
        {
          caption: 'Siswa weruh kancane liyane tumindak ngrusak bangunan candi.',
          scene: 'candi',
          image: '/assets/images/komik/nguri-2.webp',
          cast: ['😈', '🧒'],
          bubbles: [
            { speaker: 'Kanca', prompt: 'Tulisen apa sing diucapake kanca sing arep ngrusak candi.', example: { latin: 'Aku arep nulis ing bata.', aksara: 'ꦲꦏꦸꦲꦫꦼꦥ꧀ꦤꦸꦭꦶꦱ꧀ꦲꦶꦁꦧꦠ꧉' } }
          ]
        },
        {
          caption: 'Siswa nyenyuda tumindake kancane lan ngelingake supaya tansah njaga lan ngrumat peninggalan sejarah.',
          scene: 'candi',
          image: '/assets/images/komik/nguri-3.webp',
          cast: ['🧒', '😔'],
          bubbles: [
            { speaker: 'Siswa', prompt: 'Elingna kancamu supaya ora ngrusak candi.', example: { latin: 'Aja ngrusak candi, ayo dijaga!', aksara: 'ꦲꦗꦔꦿꦸꦱꦏ꧀ꦕꦤ꧀ꦢꦶ꧈ꦲꦪꦺꦴꦢꦶꦗꦒ꧉' } }
          ]
        }
      ]
    },
    {
      id: 'sinau',
      title: 'Sinau Sejarah',
      icon: '📚',
      cover: '/assets/images/komik/sinau-1.webp',
      summary: 'Takon marang pemandu apa gunane sinau sejarah, banjur ngajak kanca-kanca nepungi peninggalan sejarah.',
      panels: [
        {
          caption: 'Siswa ana ing lingkungan candi, banjur takon marang pemandu kenapa kita perlu sinau sejarah candi.',
          scene: 'candi',
          image: '/assets/images/komik/sinau-1.webp',
          cast: ['🧒', '👨‍🦳'],
          bubbles: [
            { speaker: 'Siswa', prompt: 'Takona marang pemandu kenapa kudu sinau sejarah.', example: { latin: 'Kenapa kita kudu sinau sejarah?', aksara: 'ꦏꦼꦤꦥꦏꦶꦠꦏꦸꦢꦸꦱꦶꦤꦲꦸꦱꦼꦗꦫꦃ' } }
          ]
        },
        {
          caption: 'Pemandu nerangake wangsulane.',
          scene: 'candi',
          image: '/assets/images/komik/sinau-2.webp',
          cast: ['👨‍🦳', '🧒'],
          bubbles: [
            { speaker: 'Pemandu', prompt: 'Terangna gunane sinau sejarah.', example: { latin: 'Sejarah iku guru kang becik.', aksara: 'ꦱꦼꦗꦫꦃꦲꦶꦏꦸꦒꦸꦫꦸꦏꦁꦧꦼꦕꦶꦏ꧀꧉' } }
          ]
        },
        {
          caption: 'Siswa ngerti pentinge sinau sejarah, lan ngajak kanca-kancane nepungi peninggalan sejarah.',
          scene: 'candi',
          image: '/assets/images/komik/sinau-3.webp',
          cast: ['🧒', '👫'],
          bubbles: [
            { speaker: 'Siswa', prompt: 'Ajaken kanca-kancamu nepungi peninggalan sejarah.', example: { latin: 'Ayo kanca, padha sinau sejarah!', aksara: 'ꦲꦪꦺꦴꦏꦚ꧀ꦕ꧈ꦥꦝꦱꦶꦤꦲꦸꦱꦼꦗꦫꦃ꧉' } }
          ]
        }
      ]
    }
  ],
  scoring: { perBubble: 100 }
};
