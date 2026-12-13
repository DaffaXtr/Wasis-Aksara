/**
 * level2Data: Isi Level 2 "Ndandani Prasasti Kuno" — Candi Brahu (Brief Prototipe REVISI).
 * 10 ukara saka brief. Saben ukara rumpang: aksara sadurunge & sawise papan kosong, kunci, lan
 * pengecoh (beda sandhangan/pasangan). Papan kosong tansah ana ing wates tembung sing wujude ora
 * owah amarga aksara ing sacedhake (aksara sadurunge mungkasi swara utawa sandhangan panyigeg),
 * saengga ukara bisa dirender wutuh. Pasangan ing antarane tembung ana ing njero kunci.
 */
export const level2Data = {
  command: {
    title: 'Ndandani Prasasti Kuno',
    text: 'Prasasti ing kothak iki wis rusak, saperangan aksarane ilang. Seretan aksara sing trep menyang papan sing kosong supaya prasasti bisa diwaca maneh!'
  },
  sentences: [
    {
      latin: ['Candi Brahu ana ing ', '.'],
      latinAnswer: 'Trowulan',
      before: 'ꦕꦤ꧀ꦢꦶꦧꦿꦲꦸꦲꦤꦲꦶꦁ',
      after: '꧉',
      answer: 'ꦠꦿꦺꦴꦮꦸꦭꦤ꧀',
      distractors: ['ꦠꦺꦴꦮꦸꦭꦤ꧀', 'ꦠꦿꦮꦸꦭꦤ꧀', 'ꦠꦿꦺꦴꦮꦸꦭꦤ']
    },
    {
      latin: ['Candi Brahu ', ' saka bata.'],
      latinAnswer: 'digawe',
      before: 'ꦕꦤ꧀ꦢꦶꦧꦿꦲꦸ',
      after: 'ꦱꦏꦧꦠ꧉',
      answer: 'ꦢꦶꦒꦮꦺ',
      distractors: ['ꦢꦶꦒꦮꦼ', 'ꦢꦒꦮꦺ', 'ꦢꦶꦒꦮꦶ']
    },
    {
      latin: ['Bata ing ', ' katon abang.'],
      latinAnswer: 'candi',
      before: 'ꦧꦠꦲꦶꦁ',
      after: 'ꦏꦠꦺꦴꦤ꧀ꦲꦧꦁ꧉',
      answer: 'ꦕꦤ꧀ꦢꦶ',
      distractors: ['ꦕꦤꦢꦶ', 'ꦕꦤ꧀ꦢꦸ', 'ꦕꦁꦢꦶ']
    },
    {
      latin: ['Candi Brahu dadi ', '.'],
      latinAnswer: 'papan wisata',
      before: 'ꦕꦤ꧀ꦢꦶꦧꦿꦲꦸꦢꦢꦶ',
      after: '꧉',
      answer: 'ꦥꦥꦤ꧀ꦮꦶꦱꦠ',
      distractors: ['ꦥꦥꦤꦮꦶꦱꦠ', 'ꦥꦥꦤ꧀ꦮꦸꦱꦠ', 'ꦥꦥꦤ꧀ꦮꦶꦱꦠꦶ']
    },
    {
      latin: ['Akeh wong teka ', ' Candi Brahu.'],
      latinAnswer: 'menyang',
      before: 'ꦲꦏꦺꦃꦮꦺꦴꦁꦠꦼꦏ',
      after: 'ꦕꦤ꧀ꦢꦶꦧꦿꦲꦸ꧉',
      answer: 'ꦩꦼꦚꦁ',
      distractors: ['ꦩꦺꦚꦁ', 'ꦩꦼꦤꦪꦁ', 'ꦩꦼꦚꦃ']
    },
    {
      latin: ['', ' sinau sejarah ing Candi Brahu.'],
      latinAnswer: 'Siswa',
      before: '',
      after: 'ꦱꦶꦤꦲꦸꦱꦼꦗꦫꦃꦲꦶꦁꦕꦤ꧀ꦢꦶꦧꦿꦲꦸ꧉',
      answer: 'ꦱꦶꦱ꧀ꦮ',
      distractors: ['ꦱꦶꦱꦮ', 'ꦱꦸꦱ꧀ꦮ', 'ꦱꦶꦱ꧀ꦮꦶ']
    },
    {
      latin: ['Candi Brahu kalebu ', '.'],
      latinAnswer: 'situs sejarah',
      before: 'ꦕꦤ꧀ꦢꦶꦧꦿꦲꦸꦏꦭꦼꦧꦸ',
      after: '꧉',
      answer: 'ꦱꦶꦠꦸꦱ꧀ꦱꦼꦗꦫꦃ',
      distractors: ['ꦱꦶꦠꦸꦱꦱꦼꦗꦫꦃ', 'ꦱꦶꦠꦸꦱ꧀ꦱꦺꦗꦫꦃ', 'ꦱꦶꦠꦸꦱ꧀ꦱꦼꦗꦫ']
    },
    {
      latin: ['', ' kudu njaga karesikan candi.'],
      latinAnswer: 'Pengunjung',
      before: '',
      after: 'ꦏꦸꦢꦸꦚ꧀ꦗꦒꦏꦫꦼꦱꦶꦏꦤ꧀ꦕꦤ꧀ꦢꦶ꧉',
      answer: 'ꦥꦼꦔꦸꦚ꧀ꦗꦸꦁ',
      distractors: ['ꦥꦼꦔꦸꦤ꧀ꦗꦸꦁ', 'ꦥꦺꦔꦸꦚ꧀ꦗꦸꦁ', 'ꦥꦼꦔꦸꦚ꧀ꦗꦸꦤ꧀']
    },
    {
      latin: ['Kita ora kena ', ' candi.'],
      latinAnswer: 'ngrusak bata',
      before: 'ꦏꦶꦠꦲꦺꦴꦫꦏꦼꦤ',
      after: 'ꦕꦤ꧀ꦢꦶ꧉',
      answer: 'ꦔꦿꦸꦱꦏ꧀ꦧꦠ',
      distractors: ['ꦔꦿꦸꦱꦏꦧꦠ', 'ꦔꦫꦸꦱꦏ꧀ꦧꦠ', 'ꦔꦿꦸꦱꦏ꧀ꦧꦠꦸ']
    },
    {
      latin: ['Candi Brahu minangka ', '.'],
      latinAnswer: 'warisan budaya',
      before: 'ꦕꦤ꧀ꦢꦶꦧꦿꦲꦸꦩꦶꦤꦁꦏ',
      after: '꧉',
      answer: 'ꦮꦫꦶꦱꦤ꧀ꦧꦸꦢꦪ',
      distractors: ['ꦮꦫꦶꦱꦤꦧꦸꦢꦪ', 'ꦮꦫꦶꦱꦤ꧀ꦧꦸꦝꦪ', 'ꦮꦫꦶꦱꦤ꧀ꦧꦸꦢꦶꦪ']
    }
  ],
  scoring: { correct: 100 }
};
