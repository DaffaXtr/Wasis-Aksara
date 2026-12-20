import Phaser from 'phaser';
import SaveManager from '../managers/SaveManager.js';
import ScoreManager from '../managers/ScoreManager.js';
import { level3Data } from '../data/level3Data.js';
import { getCandi } from '../data/levelData.js';
import level3Template from '../templates/Level3Overlay.html?raw';
import { createAksaraKeyboard } from '../ui/aksaraKeyboard.js';
import { addAudioToggle, addSkipButton, confirmLeaveLevel, fitText, showFeedback, showGuide, showHistoryPopup, showKeyboardTutorial } from '../ui/overlayKit.js';
import { isSameAksara } from '../utils/aksara.js';
import { sfxOpen, sfxReward, sfxWrite } from '../utils/sfx.js';
import { fadeTransitionIn, fadeTransitionOut } from '../utils/transition.js';

const SENTENCES = level3Data.sentences;
const RUNE_MOTES = ['✦', 'ꦧ', 'ꦗ', 'ꦫ', '✦', 'ꦠ', 'ꦸ', '✦'];
const latinOf = (sentence) => `${sentence.chunks.map(([, latin]) => latin).join(' ')}.`;
const aksaraOf = (sentence) => `${sentence.chunks.map(([aksara]) => aksara).join('')}꧉`;

/**
 * Level3Scene: "Nemokke Ukara" — Gapura Bajang Ratu.
 * Alur: sejarah Gapura Bajang Ratu (3D/AR) → Ki Pandhu → sorotan lawang paduraksa →
 *       lontar pusaka ing rekal ukir (segel Surya Majapahit dibukak) → naskah lontar membentang (perintah) →
 *       10 lembar lontar: klik tembung sing kliru + ketik sing trep ing meja panulisan →
 *       momen naskah lontar pulih → papan skor.
 */
export default class Level3Scene extends Phaser.Scene {
  constructor() {
    super('Level3Scene');
  }

  create() {
    fadeTransitionIn(this, 500);
    ScoreManager.resetLevelScore();
    this.state = { phase: 'history', index: 0, selected: null, busy: false, timerRunning: false, tutorialShown: false };
    this.answers = [];
    this.elapsed = 0;

    const save = SaveManager.load();
    save.lastActiveScene = 'Level3Scene';
    SaveManager.save(save);

    // Latar njaba kanvas 16:9 (letterbox) senada karo esuk keemasan Gapura Bajang Ratu
    this.gameContainer = document.getElementById('wasis-aksara-game')?.parentElement;
    if (this.gameContainer) {
      this.gameContainer.style.backgroundImage = `linear-gradient(rgba(22,18,13,.72), rgba(16,12,8,.84)), url('${getCandi(3).background}')`;
      this.gameContainer.style.backgroundSize = 'cover';
      this.gameContainer.style.backgroundPosition = 'center';
    }

    this.uiContainer = document.getElementById('ui-overlay-container');
    if (this.uiContainer) this.uiContainer.innerHTML = level3Template;
    const ids = [
      'level3-overlay', 'l3-bg-scene', 'l3-bg-dim', 'l3-petals',
      'l3-hud', 'l3-time-val', 'l3-progress-val', 'l3-score-val', 'l3-btn-exit',
      'l3-gate-stage', 'l3-gate-btn',
      'l3-scroll-stage', 'l3-scroll-glow', 'l3-scroll-sparks', 'l3-rolled', 'l3-rolled-hint',
      'l3-command', 'l3-command-paper', 'l3-command-title', 'l3-command-text', 'l3-btn-command-next',
      'l3-puzzle', 'l3-step', 'l3-pips', 'l3-manuscript-card', 'l3-rontal-leaf', 'l3-sentence', 'l3-latin', 'l3-reason-box', 'l3-prompt',
      'l3-kb-panel', 'l3-selected-aksara', 'l3-selected-latin', 'l3-preview-placeholder', 'l3-preview', 'l3-kb-mount', 'l3-btn-help', 'l3-btn-check',
      'l3-finale', 'l3-finale-lines', 'l3-finale-summary', 'l3-btn-finale-next'
    ];
    this.els = Object.fromEntries(ids.map((id) => [id, document.getElementById(id)]));
    this.els['level3-overlay'].classList.remove('hidden');

    this.els['l3-command-title'].textContent = level3Data.command.title;
    this.els['l3-command-text'].textContent = level3Data.command.text;
    this.keyboard = createAksaraKeyboard({ onChange: (value) => this.onTyped(value) });
    this.els['l3-kb-mount'].appendChild(this.keyboard.element);
    this.buildAtmosphere();
    this.buildPips();
    this.bindEvents();
    this.updateHud();

    this.time.delayedCall(150, () => this.els['l3-hud'].classList.replace('opacity-0', 'opacity-100'));
    this.time.delayedCall(400, async () => {
      await showHistoryPopup(3);
      if (!this.sys.isActive()) return;
      await showGuide(3, { finishLabel: 'Tilikana Lawang Gapura' });
      if (this.sys.isActive()) this.showGate();
    });
    this.time.addEvent({ delay: 1000, loop: true, callback: () => this.updateTime() });
    this.events.once('shutdown', () => this.cleanup());
  }

  bindEvents() {
    this.els['l3-gate-btn'].onclick = () => this.inspectGate();
    this.els['l3-rolled'].onclick = () => this.openScroll();
    this.els['l3-btn-command-next'].onclick = () => this.startPuzzle();
    this.els['l3-btn-help'].onclick = () => showKeyboardTutorial();
    this.els['l3-btn-check'].onclick = () => this.checkAnswer();
    this.els['l3-btn-finale-next'].onclick = () => this.finishLevel();
    this.els['l3-btn-exit'].onclick = () => this.leaveToMap();
    addAudioToggle(this.els['l3-btn-exit']);
    addSkipButton(this.els['l3-btn-exit'], () => this.skip());
    this.boundElements = Object.values(this.els);
  }

  /** Kelopak kembang cempaka emas & pletikan cahya esuk sing ngambang ing sakiwa-tengene gapura suci. */
  buildAtmosphere() {
    const host = this.els['l3-petals'];
    if (!host) return;
    for (let i = 0; i < 18; i += 1) {
      const petal = document.createElement('span');
      const w = 6 + (i % 4) * 2;
      const h = Math.round(w * 0.65);
      const drift = -45 - (i % 6) * 22;
      const spin = (i % 2 === 0 ? 1 : -1) * (180 + (i % 5) * 45);
      petal.className = 'l3-petal';
      Object.assign(petal.style, {
        left: `${6 + ((i * 53) % 90)}%`,
        width: `${w}px`,
        height: `${h}px`,
        animationDuration: `${9 + (i % 5) * 2.1}s`,
        animationDelay: `${-(i * 1.3)}s`,
        '--drift': `${drift}px`,
        '--spin': `${spin}deg`
      });
      host.appendChild(petal);
    }
  }

  buildPips() {
    const wrap = this.els['l3-pips'];
    wrap.innerHTML = '';
    SENTENCES.forEach((_, idx) => {
      const pip = document.createElement('span');
      pip.className = 'l2-pip';
      pip.dataset.idx = String(idx);
      wrap.appendChild(pip);
    });
  }

  updatePips() {
    const pips = this.els['l3-pips'].children;
    for (let i = 0; i < pips.length; i += 1) {
      const pip = pips[i];
      pip.className = 'l2-pip';
      if (i < this.answers.length) {
        pip.classList.add(this.answers[i].correct ? 'is-done' : 'is-fail');
      } else if (i === this.state.index && this.state.phase === 'puzzle') {
        pip.classList.add('is-current');
      }
    }
  }

  // ─── 1–3. Lawang Gapura → Lontar Pusaka Tersegel → Naskah Membentang ─────────

  showGate() {
    this.state.phase = 'gate';
    const stage = this.els['l3-gate-stage'];
    stage.classList.remove('hidden');
    this.fadeIn(stage);
  }

  inspectGate() {
    if (this.state.phase !== 'gate') return;
    this.state.phase = 'zooming';
    sfxOpen();
    this.els['l3-bg-scene'].classList.add('is-zoomed');
    this.els['l3-bg-dim'].style.backgroundColor = 'rgba(16, 12, 8, 0.42)';
    this.fadeOut(this.els['l3-gate-stage'], true);
    this.time.delayedCall(460, () => {
      if (!this.sys.isActive()) return;
      this.showRolledScroll();
    });
  }

  showRolledScroll() {
    this.state.phase = 'scroll';
    const stage = this.els['l3-scroll-stage'];
    stage.classList.replace('hidden', 'flex');
    this.fadeIn(stage);
  }

  openScroll() {
    if (this.state.phase !== 'scroll') return;
    this.state.phase = 'unsealing';
    this.els['l3-rolled'].classList.add('is-unsealed');
    this.els['l3-scroll-glow'].classList.replace('opacity-0', 'opacity-100');
    this.els['l3-rolled-hint'].classList.add('invisible');
    this.spawnScrollSparks();
    sfxOpen();
    this.time.delayedCall(860, () => {
      if (this.state.phase !== 'unsealing' || !this.sys.isActive()) return;
      this.state.phase = 'command';
      this.fadeOut(this.els['l3-scroll-stage'], true);
      this.showModal(this.els['l3-command']);
      sfxOpen();
      // Lembar lontar membentang saka dhuwur 0
      this.time.delayedCall(140, () => this.els['l3-command-paper'].classList.add('is-open'));
    });
  }

  spawnScrollSparks() {
    const host = this.els['l3-scroll-sparks'];
    if (!host) return;
    host.innerHTML = '';
    for (let i = 0; i < 14; i += 1) {
      const spark = document.createElement('span');
      spark.className = 'l2-spark font-local-javanese';
      spark.textContent = RUNE_MOTES[i % RUNE_MOTES.length];
      const tx = ((i % 7) - 3) * 40 + (i % 2 ? 10 : -10);
      const ty = -80 - (i % 5) * 24;
      Object.assign(spark.style, {
        fontSize: i % 3 === 0 ? '18px' : '14px',
        animationDelay: `${(i % 5) * 0.06}s`,
        '--tx': `${tx}px`,
        '--ty': `${ty}px`
      });
      host.appendChild(spark);
    }
  }

  // ─── 4. Nliti 10 Lembar Lontar Siji-siji ────────────────────────────────────

  startPuzzle() {
    if (this.state.phase !== 'command') return;
    this.state.phase = 'puzzle';
    this.state.timerRunning = true;
    this.hideModal(this.els['l3-command']);
    this.els['l3-bg-scene'].classList.remove('is-zoomed');
    this.els['l3-bg-scene'].classList.add('is-gameplay');
    this.els['l3-bg-dim'].style.backgroundColor = 'rgba(16, 12, 8, 0.5)';
    const puzzle = this.els['l3-puzzle'];
    puzzle.classList.replace('hidden', 'flex');
    this.fadeIn(puzzle);
    this.showSentence(0);
  }

  showSentence(index) {
    const sentence = SENTENCES[index];
    this.state.index = index;
    this.state.selected = null;
    this.state.busy = false;
    this.els['l3-step'].textContent = `Lontar ${index + 1} / ${SENTENCES.length}`;
    this.els['l3-latin'].textContent = latinOf(sentence);
    this.els['l3-manuscript-card'].classList.remove('is-restored');
    this.els['l3-reason-box'].classList.replace('flex', 'hidden');
    this.els['l3-reason-box'].innerHTML = '';

    this.chunkEls = sentence.chunks.map(([aksara], chunkIndex) => {
      const chunk = document.createElement('span');
      chunk.className = 'l3-chunk';
      chunk.textContent = chunkIndex === sentence.wrongIndex ? sentence.wrong : aksara;
      chunk.onclick = () => this.selectChunk(chunkIndex);
      return chunk;
    });
    this.els['l3-sentence'].replaceChildren(...this.chunkEls, '꧉');
    fitText(this.els['l3-sentence'], 38, 22);

    this.els['l3-prompt'].classList.remove('invisible');
    this.closePanel();
    this.keyboard.clear();
    this.keyboard.setDisabled(false);
    this.updatePips();
  }

  async selectChunk(chunkIndex) {
    if (this.state.phase !== 'puzzle' || this.state.busy) return;
    const sentence = SENTENCES[this.state.index];
    this.state.selected = chunkIndex;
    this.chunkEls.forEach((chunk, i) => chunk.classList.toggle('is-selected', i === chunkIndex));
    this.els['l3-selected-aksara'].textContent = this.chunkEls[chunkIndex].textContent;
    this.els['l3-selected-latin'].textContent = sentence.chunks[chunkIndex][1];
    this.keyboard.clear();
    sfxWrite();
    this.openPanel();

    // Tutorial keyboard muncul sepisan nalika keyboard pisanan dibukak
    if (!this.state.tutorialShown) {
      this.state.tutorialShown = true;
      await showKeyboardTutorial();
    }
  }

  onTyped(value) {
    this.els['l3-preview'].textContent = value;
    this.els['l3-preview-placeholder']?.classList.toggle('hidden', Boolean(value));
    this.updateCheckButton();
  }

  updateCheckButton() {
    this.els['l3-btn-check'].disabled = this.state.busy || this.state.selected === null || !this.keyboard.value;
  }

  /** Pletikan cahya emas ing sakupenge tembung lontar nalika kasil dibenerake. */
  spawnChunkBurst(targetEl) {
    const leaf = this.els['l3-rontal-leaf'];
    if (!leaf || !targetEl) return;
    const leafRect = leaf.getBoundingClientRect();
    const targetRect = targetEl.getBoundingClientRect();
    const scale = (this.uiContainer.getBoundingClientRect().width || 1280) / 1280;
    const cx = (targetRect.left - leafRect.left + targetRect.width / 2) / scale;
    const cy = (targetRect.top - leafRect.top + targetRect.height / 2) / scale;

    for (let i = 0; i < 12; i += 1) {
      const puff = document.createElement('span');
      const angle = (Math.PI * 2 * i) / 12;
      const dist = 54 + (i % 3) * 16;
      const size = 6 + (i % 3) * 2;
      puff.className = 'l2-dust-puff';
      Object.assign(puff.style, {
        left: `${cx + Math.cos(angle) * 24}px`,
        top: `${cy + Math.sin(angle) * 14}px`,
        width: `${size}px`,
        height: `${size}px`,
        background: 'radial-gradient(circle, #fff8d6 0%, #e6b44c 75%, transparent 100%)',
        boxShadow: '0 0 8px rgba(255,222,135,.9)',
        '--dx': `${Math.cos(angle) * dist}px`,
        '--dy': `${Math.sin(angle) * (dist * 0.6)}px`
      });
      leaf.appendChild(puff);
      setTimeout(() => puff.remove(), 580);
    }
  }

  /** Uji coba: lompat tahap (lawang → lontar → perintah → papan → finale) utawa lewati ukara. */
  skip() {
    const { phase } = this.state;
    if (phase === 'gate') { this.inspectGate(); return; }
    if (phase === 'scroll') { this.openScroll(); return; }
    if (phase === 'command') { this.startPuzzle(); return; }
    if (phase === 'finale') { this.finishLevel(); return; }
    if (phase !== 'puzzle' || this.state.busy) return;
    this.state.busy = true;
    const sentence = SENTENCES[this.state.index];
    const [answer, answerLatin] = sentence.chunks[sentence.wrongIndex];
    this.answers.push({
      question: `${latinOf(sentence)} (${answerLatin})`,
      playerAnswer: '',
      correctAnswer: answer,
      correct: false,
      note: `Dilewati. ${sentence.reason}`
    });
    this.updateHud();
    this.updatePips();
    if (this.state.index < SENTENCES.length - 1) this.showSentence(this.state.index + 1);
    else this.showFinale();
  }

  async checkAnswer() {
    if (this.state.phase !== 'puzzle' || this.state.busy || this.state.selected === null || !this.keyboard.value) return;
    this.state.busy = true;
    this.keyboard.setDisabled(true);
    this.updateCheckButton();

    const sentence = SENTENCES[this.state.index];
    const [answer, answerLatin] = sentence.chunks[sentence.wrongIndex];
    const typed = this.keyboard.value;
    const pickedRightWord = this.state.selected === sentence.wrongIndex;
    const correct = pickedRightWord && isSameAksara(typed, answer, { ignorePada: true });

    const chosenEl = this.chunkEls[this.state.selected];
    chosenEl.classList.remove('is-selected');
    chosenEl.classList.add(correct ? 'is-correct' : 'is-wrong');

    if (correct) {
      // Owahi tembung kliru ing lontar dadi panulisan sing bener & sumunar emas
      chosenEl.textContent = answer;
      fitText(this.els['l3-sentence'], 38, 22);
      this.els['l3-manuscript-card'].classList.add('is-restored');
      this.spawnChunkBurst(chosenEl);
    } else {
      if (!pickedRightWord) this.chunkEls[sentence.wrongIndex]?.classList.add('is-target-hint');
      const box = this.els['l3-reason-box'];
      box.innerHTML = `
        <span class="font-semibold text-[#f3a89e]">Panulisan sing trep:</span>
        <span class="font-local-javanese pb-2 pt-0.5 text-[19px] leading-none text-majapahit-light-gold" data-slot="ans"></span>
        <span class="text-stone-soft/80">(${answerLatin}) —</span>
        <span class="italic text-[#f7dfb9]" data-slot="why"></span>`;
      box.querySelector('[data-slot="ans"]').textContent = answer;
      box.querySelector('[data-slot="why"]').textContent = sentence.reason;
      box.classList.replace('hidden', 'flex');
    }

    this.answers.push({
      question: `${latinOf(sentence)} (${answerLatin})`,
      playerAnswer: typed,
      correctAnswer: answer,
      correct,
      note: correct ? '' : sentence.reason
    });
    if (correct) ScoreManager.addBonus(level3Data.scoring.correct);
    this.updateHud();
    this.updatePips();

    await showFeedback(correct, { duration: correct ? 1450 : 2150 });
    if (!this.sys.isActive()) return;
    if (this.state.index < SENTENCES.length - 1) this.showSentence(this.state.index + 1);
    else this.showFinale();
  }

  openPanel() {
    const panel = this.els['l3-kb-panel'];
    this.els['l3-prompt'].classList.add('invisible');
    const wasClosed = panel.classList.contains('translate-y-full');
    panel.classList.remove('hidden');
    requestAnimationFrame(() => panel.classList.remove('translate-y-full'));
    if (wasClosed) sfxOpen();
  }

  closePanel() {
    const panel = this.els['l3-kb-panel'];
    panel.classList.add('translate-y-full');
    this.time.delayedCall(500, () => {
      if (this.state.selected === null) panel.classList.add('hidden');
    });
  }

  // ─── 5. Momen Naskah Lontar Pulih → Papan Skor ──────────────────────────────

  showFinale() {
    if (this.state.phase === 'finale' || this.state.phase === 'finished') return;
    this.state.phase = 'finale';
    this.state.timerRunning = false;
    this.state.selected = null;
    this.closePanel();

    const correctCount = this.answers.filter((answer) => answer.correct).length;
    const linesHost = this.els['l3-finale-lines'];
    linesHost.innerHTML = '';
    [SENTENCES[0], SENTENCES[4], SENTENCES[8]].forEach((sentence) => {
      const row = document.createElement('p');
      row.className = 'whitespace-nowrap pb-3 pt-1 font-local-javanese text-[21px] leading-none text-[#341e0c]';
      row.textContent = aksaraOf(sentence);
      linesHost.appendChild(row);
    });
    this.els['l3-finale-summary'].textContent = `${correctCount} saka ${SENTENCES.length} lembar lontar kasil dibenerake kanthi trep!`;

    this.fadeOut(this.els['l3-puzzle'], true);
    this.showModal(this.els['l3-finale']);
    sfxReward();
  }

  finishLevel() {
    if (this.state.phase === 'finished') return;
    this.state.phase = 'finished';
    this.state.timerRunning = false;
    this.closePanel();
    const correctCount = this.answers.filter((answer) => answer.correct).length;
    const score = ScoreManager.currentScore;
    const stars = ScoreManager.starsFromCorrect(correctCount, SENTENCES.length);
    this.els['level3-overlay'].style.opacity = '0';
    fadeTransitionOut(this, 500, () => this.scene.start('ResultScene', { level: 3, score, stars, answers: this.answers }));
  }

  async leaveToMap() {
    if (this.state.phase === 'finished' || this.confirmingLeave) return;
    this.confirmingLeave = true;
    const confirmed = await confirmLeaveLevel();
    this.confirmingLeave = false;
    if (!confirmed || this.state.phase === 'finished') return;
    this.state.phase = 'finished';
    fadeTransitionOut(this, 350, () => this.scene.start('MapScene'));
  }

  // ─── Utilitas UI ────────────────────────────────────────────────────────────

  showModal(element) {
    element.classList.remove('hidden');
    element.classList.add('flex');
    requestAnimationFrame(() => element.classList.replace('opacity-0', 'opacity-100'));
  }

  hideModal(element) {
    element.classList.replace('opacity-100', 'opacity-0');
    this.time.delayedCall(300, () => { element.classList.add('hidden'); element.classList.remove('flex'); });
  }

  fadeIn(element) { requestAnimationFrame(() => element.classList.replace('opacity-0', 'opacity-100')); }
  fadeOut(element, hide = false) {
    element.classList.replace('opacity-100', 'opacity-0');
    if (hide) this.time.delayedCall(500, () => { element.classList.add('hidden'); element.classList.remove('flex'); });
  }

  updateHud() {
    this.els['l3-score-val'].textContent = ScoreManager.currentScore;
    this.els['l3-progress-val'].textContent = `${this.answers.length} / ${SENTENCES.length}`;
  }

  updateTime() {
    if (!this.state.timerRunning) return;
    this.elapsed += 1;
    const minutes = String(Math.floor(this.elapsed / 60)).padStart(2, '0');
    const seconds = String(this.elapsed % 60).padStart(2, '0');
    this.els['l3-time-val'].textContent = `${minutes}:${seconds}`;
  }

  cleanup() {
    this.boundElements?.forEach((element) => { if (element) element.onclick = null; });
    if (this.uiContainer) this.uiContainer.innerHTML = '';
    if (this.gameContainer) this.gameContainer.style.backgroundImage = 'none';
  }
}
