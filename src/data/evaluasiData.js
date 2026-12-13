/**
 * evaluasiData: Soal Evaluasi ing menu utama (Brief Prototipe REVISI: "Berisi soal berkaitan
 * dengan aksara Jawa dan game tersebut").
 * DRAF: soal disusun saka materi lan sejarah candi ing brief; prelu dicek pengembang materi.
 * `aksara: true` tegese pilihan ditulis nganggo aksara Jawa. `answer` = indeks pilihan sing bener.
 */
export const evaluasiData = {
  passingScore: 70,
  questions: [
    {
      question: 'Aksara Jawa sing trep kanggo tembung "candi" yaiku …',
      options: ['ꦕꦤ꧀ꦢꦶ', 'ꦕꦤꦢꦶ', 'ꦕꦁꦢꦶ', 'ꦕꦤ꧀ꦢꦸ'],
      aksara: true,
      answer: 0,
      explanation: 'Aksara "n" sing mati disambung pasangan da sing ditulis ing ngisore aksara na.'
    },
    {
      question: 'Pasangan sing ditulis ing sapinggire aksara (ora ing ngisor) yaiku pasangan …',
      options: ['ha, sa, pa', 'na, da, wa', 'ra, ya, ga', 'ka, ta, la'],
      answer: 0,
      explanation: 'Pasangan ha, sa, lan pa ditulis ing sapinggire aksara.'
    },
    {
      question: 'Tembung "pengunjung" ditulis nganggo aksara Jawa …',
      options: ['ꦥꦼꦔꦸꦚ꧀ꦗꦸꦁ', 'ꦥꦼꦔꦸꦤ꧀ꦗꦸꦁ', 'ꦥꦺꦔꦸꦚ꧀ꦗꦸꦁ', 'ꦥꦼꦔꦸꦤꦗꦸꦁ'],
      aksara: true,
      answer: 0,
      explanation: 'Huruf "n" sing diterusake "j" ing siji tembung diowahi dadi "ny" (ꦚ꧀ꦗ).'
    },
    {
      question: 'Sigeg "r" ing tembung "patirtan" ditulis nganggo sandhangan …',
      options: ['layar', 'cecak', 'wignyan', 'pangkon'],
      answer: 0,
      explanation: 'Sigeg "r" = layar (ꦂ), sigeg "ng" = cecak (ꦁ), sigeg "h" = wignyan (ꦃ).'
    },
    {
      question: 'Yen ana pasangan tumpuk, aksara konsonan sing ngarep kudu …',
      options: ['dipangku', 'diwenehi cecak', 'ditulis murda', 'dibusak'],
      answer: 0,
      explanation: 'Ora oleh ana pasangan tumpuk; aksara konsonan ngarep kudu dipangku.'
    },
    {
      question: 'Aksara Jawa "ꦮꦫꦶꦱꦤ꧀ꦧꦸꦢꦪ" diwaca …',
      options: ['warisan budaya', 'warisa budaya', 'warisan bidaya', 'wirasan budaya'],
      answer: 0,
      explanation: 'ꦮꦫꦶꦱꦤ꧀ꦧꦸꦢꦪ: aksara "n" mati disambung pasangan ba.'
    },
    {
      question: 'Candi Tikus ditemokake maneh ing taun …',
      options: ['1914', '1815', '1984', '1309'],
      answer: 0,
      explanation: 'Candi Tikus ditemokake maneh taun 1914 sawise kakubur lemah, banjur dipugar taun 1984–1985.'
    },
    {
      question: 'Candi Brahu diprakirakake nduweni latar agama …',
      options: ['Buddha', 'Hindu', 'Islam', 'Kristen'],
      answer: 0,
      explanation: 'Wujud bangunan lan rerenggan payone Candi Brahu mirip stupa.'
    },
    {
      question: 'Jeneng "Bajang Ratu" tegese …',
      options: ['raja cilik', 'ratu ayu', 'gapura gedhe', 'candi suci'],
      answer: 0,
      explanation: 'Bajang tegese cilik, ratu tegese raja: Jayanegara munggah tahta nalika umur 15 taun.'
    },
    {
      question: 'Candi Wringin Lawang awujud …',
      options: ['gapura bentar', 'patirtan', 'stupa', 'gapura paduraksa'],
      answer: 0,
      explanation: 'Gapura bentar yaiku gapura kang dumadi saka rong bangunan kapisah tanpa payon.'
    }
  ]
};
