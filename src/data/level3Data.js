/**
 * level3Data: Isi Level 3 "Nemokke Ukara" — Gapura Bajang Ratu (Brief Prototipe REVISI).
 * 10 ukara saka brief. Saben ukara dipecah dadi tembung sing bisa diklik (`chunks`, aksara bener + Latin).
 * Wates potongan dipilih ing papan sing ora butuh pasangan antar-potongan (tembung sing disambung
 * pasangan dadi siji potongan), saengga ukara tetep dirender wutuh. Siji potongan (`wrongIndex`)
 * ditampilake nganggo `wrong`; `reason` katon ing papan skor.
 */

// Pangkon yang tampil (tidak membentuk pasangan) = pangkon + ZWNJ
const ZWNJ = String.fromCharCode(0x200c);

export const level3Data = {
  command: {
    title: 'Nemokke Ukara',
    text: 'Ing gulungan iki ana 10 ukara babagan Gapura Bajang Ratu. Saben ukara ana siji tembung sing panulisane salah. Klik tembung sing salah, banjur tulisen sing bener nganggo keyboard aksara!'
  },
  sentences: [
    {
      chunks: [['ꦒꦥꦸꦫ', 'Gapura'], ['ꦧꦗꦁ', 'Bajang'], ['ꦫꦠꦸ', 'Ratu'], ['ꦲꦤ', 'ana'], ['ꦲꦶꦁ', 'ing'], ['ꦠꦿꦺꦴꦮꦸꦭꦤ꧀', 'Trowulan']],
      wrongIndex: 5,
      wrong: 'ꦠꦺꦴꦮꦸꦭꦤ꧀',
      reason: '"Tro" ditulis nganggo cakra (ꦿ) amarga ana "r" sawise aksara konsonan.'
    },
    {
      chunks: [['ꦧꦗꦁ', 'Bajang'], ['ꦫꦠꦸ', 'Ratu'], ['ꦩꦶꦤꦁꦏ', 'minangka'], ['ꦱꦶꦠꦸꦱ꧀ꦥꦼꦤꦶꦁꦒꦭꦤ꧀ꦱꦼꦗꦫꦃ', 'situs peninggalan sejarah']],
      wrongIndex: 2,
      wrong: 'ꦩꦶꦤꦔ꧀ꦏ',
      reason: 'Sigeg "ng" ditulis nganggo cecak (ꦁ), ora nganggo pasangan.'
    },
    {
      chunks: [['ꦒꦥꦸꦫ', 'Gapura'], ['ꦲꦶꦏꦶ', 'iki'], ['ꦢꦶꦒꦮꦺ', 'digawe'], ['ꦱꦏ', 'saka'], ['ꦧꦠ', 'bata'], ['ꦲꦧꦁ', 'abang']],
      wrongIndex: 2,
      wrong: 'ꦢꦶꦒꦮꦼ',
      reason: '"digawe" nganggo taling (ꦺ), dudu pepet (ꦼ).'
    },
    {
      chunks: [['ꦮꦔꦸꦤꦤ꧀ꦧꦗꦁ', 'Wangunan Bajang'], ['ꦫꦠꦸ', 'Ratu'], ['ꦏꦠꦺꦴꦤ꧀ꦝꦸꦮꦸꦂ', 'katon dhuwur'], ['ꦭꦤ꧀ꦩꦼꦒꦃ', 'lan megah']],
      wrongIndex: 2,
      wrong: 'ꦏꦠꦺꦴꦤꦝꦸꦮꦸꦂ',
      reason: 'Aksara "n" sing mati ing tengah ukara kudu disambung pasangan dha.'
    },
    {
      chunks: [['ꦲꦶꦁ', 'Ing'], ['ꦒꦥꦸꦫ', 'gapura'], ['ꦲꦤ', 'ana'], ['ꦲꦸꦏꦶꦫꦤ꧀ꦏꦁ', 'ukiran kang'], ['ꦲꦼꦤ꧀ꦢꦃ', 'endah']],
      wrongIndex: 4,
      wrong: 'ꦲꦼꦤꦢꦃ',
      reason: 'Pasangan da ditulis ing ngisore aksara na lan digabung karo sikile.'
    },
    {
      chunks: [['ꦲꦏꦺꦃ', 'Akeh'], ['ꦮꦶꦱꦠꦮꦤ꧀ꦠꦼꦏ', 'wisatawan teka'], ['ꦩꦼꦚꦁ', 'menyang'], ['ꦧꦗꦁ', 'Bajang'], ['ꦫꦠꦸ', 'Ratu']],
      wrongIndex: 0,
      wrong: `ꦲꦏꦺꦲ꧀${ZWNJ}`,
      reason: 'Sigeg "h" ditulis nganggo wignyan (ꦃ), ora dipangku.'
    },
    {
      chunks: [['ꦱꦶꦱ꧀ꦮ', 'Siswa'], ['ꦚꦶꦤꦲꦺꦴꦤꦶ', 'nyinaoni'], ['ꦱꦼꦗꦫꦃ', 'sejarah'], ['ꦩꦗꦥꦲꦶꦠ꧀', 'Majapahit']],
      wrongIndex: 0,
      wrong: 'ꦱꦶꦱꦮ',
      reason: 'Aksara "s" sing mati kudu disambung pasangan wa.'
    },
    {
      chunks: [['ꦒꦥꦸꦫ', 'Gapura'], ['ꦧꦗꦁ', 'Bajang'], ['ꦫꦠꦸ', 'Ratu'], ['ꦏꦸꦢꦸ', 'kudu'], ['ꦢꦶꦗꦒ', 'dijaga']],
      wrongIndex: 3,
      wrong: 'ꦏꦸꦝꦸ',
      reason: '"kudu" ditulis nganggo aksara da (ꦢ), dudu dha (ꦝ).'
    },
    {
      chunks: [['ꦏꦶꦠ', 'Kita'], ['ꦏꦸꦢꦸ', 'kudu'], ['ꦔꦸꦫꦶꦲꦸꦫꦶ', 'nguri-uri'], ['ꦮꦫꦶꦱꦤ꧀ꦧꦸꦢꦪ', 'warisan budaya']],
      wrongIndex: 3,
      wrong: `ꦮꦫꦶꦱꦤ꧀${ZWNJ}ꦧꦸꦢꦪ`,
      reason: 'Aksara mati ing tengah ukara ditulis nganggo pasangan, ora dipangku.'
    },
    {
      chunks: [['ꦧꦗꦁ', 'Bajang'], ['ꦫꦠꦸ', 'Ratu'], ['ꦢꦢꦶ', 'dadi'], ['ꦱꦭꦃ', 'salah'], ['ꦱꦶꦗꦶ', 'siji'], ['ꦱꦶꦠꦸꦱ꧀ꦲꦶꦁ', 'situs ing'], ['ꦠꦿꦺꦴꦮꦸꦭꦤ꧀', 'Trowulan']],
      wrongIndex: 5,
      wrong: 'ꦱꦶꦠꦸꦱꦲꦶꦁ',
      reason: 'Aksara "s" sing mati disambung pasangan ha, ditulis ing sapinggire aksara.'
    }
  ],
  scoring: { correct: 100 }
};
