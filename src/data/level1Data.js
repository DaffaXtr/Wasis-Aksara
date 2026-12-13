/**
 * level1Data: Isi Level 1 "Misteri Cathetan Patirtan" (Brief Prototipe REVISI).
 * 10 tembung saka brief; aksara kunci digawe miturut kaidah panulisan aksara Jawa.
 */
export const level1Data = {
  // Tulisan pada watu yang terbuka setelah lumut diusap
  stone: {
    title: 'Cathetan Patirtan',
    instruction: 'Tulisen tembung-tembung iki nganggo aksara Jawa ing papan tulis!'
  },
  words: [
    { latin: 'patirtan', aksara: 'ꦥꦠꦶꦂꦠꦤ꧀' },
    { latin: 'sumber', aksara: 'ꦱꦸꦩ꧀ꦧꦼꦂ' },
    { latin: 'candi', aksara: 'ꦕꦤ꧀ꦢꦶ' },
    { latin: 'banyu', aksara: 'ꦧꦚꦸ' },
    { latin: 'watu', aksara: 'ꦮꦠꦸ' },
    { latin: 'bata', aksara: 'ꦧꦠ' },
    { latin: 'patih', aksara: 'ꦥꦠꦶꦃ' },
    { latin: 'resik', aksara: 'ꦫꦼꦱꦶꦏ꧀' },
    { latin: 'kuna', aksara: 'ꦏꦸꦤ' },
    { latin: 'lawas', aksara: 'ꦭꦮꦱ꧀' }
  ],
  scoring: { correct: 100, correctWithHint: 50 },
  // Bagian lumut yang harus diusap sebelum cathetan terbaca
  mossClearTarget: 0.6
};
