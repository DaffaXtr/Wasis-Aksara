import Phaser from 'phaser';
import SaveManager from '../managers/SaveManager.js';
import ScoreManager from '../managers/ScoreManager.js';
import { level2Data } from '../data/level2Data.js';
import { getCandi } from '../data/levelData.js';
import level2Template from '../templates/Level2Overlay.html?raw';
import { addAudioToggle, addSkipButton, confirmLeaveLevel, fitText, showFeedback, showGuide, showHistoryPopup } from '../ui/overlayKit.js';
import { isSameAksara } from '../utils/aksara.js';
import { sfxOpen, sfxReward, sfxWrite } from '../utils/sfx.js';
import { fadeTransitionIn, fadeTransitionOut } from '../utils/transition.js';

const SENTENCES = level2Data.sentences;
const DRAG_THRESHOLD = 6;
const RUNE_MOTES = ['✦', 'ꦲ', 'ꦤ', 'ꦕ', '✦', 'ꦫ', 'ꦏ', '✦'];

/**
 * Level2Scene: "Ndandani Prasasti Kuno" — Candi Brahu.
 * Alur: sejarah Candi Brahu (3D/AR) → Ki Pandhu → sorotan relung bilik Candi Brahu →
 *       peti relik watu ing ndhuwur umpak bata abang → gulungan lontar (perintah + 10 lempeng rumpang) →
 *       papan prasasti watu & pecahan watu aksara → momen prasasti wutuh sumunar → papan skor.
 */
export default class Level2Scene extends Phaser.Scene {
  constructor() {
    super('Level2Scene');
  }

  create() {
    fadeTransitionIn(this, 500);
    ScoreManager.resetLevelScore();
    this.state = { phase: 'history', index: 0, placed: null, busy: false, timerRunning: false };
    this.answers = [];
    this.elapsed = 0;
    this.drag = null;

    const save = SaveManager.load();
    save.lastActiveScene = 'Level2Scene';
    SaveManager.save(save);

    // Latar njaba kanvas 16:9 (letterbox) digawe senada karo senja Candi Brahu
    this.gameContainer = document.getElementById('wasis-aksara-game')?.parentElement;
    if (this.gameContainer) {
      this.gameContainer.style.backgroundImage = `linear-gradient(rgba(28,16,9,.72), rgba(18,10,6,.82)), url('${getCandi(2).background}')`;
      this.gameContainer.style.backgroundSize = 'cover';
      this.gameContainer.style.backgroundPosition = 'center';
    }

    this.uiContainer = document.getElementById('ui-overlay-container');
    if (this.uiContainer) this.uiContainer.innerHTML = level2Template;
    this.$ = (id) => document.getElementById(id);
    const ids = [
      'level2-overlay', 'l2-bg-scene', 'l2-bg-dim', 'l2-embers',
      'l2-hud', 'l2-time-val', 'l2-progress-val', 'l2-score-val', 'l2-btn-exit',
      'l2-niche-stage', 'l2-niche-btn',
      'l2-chest-stage', 'l2-chest-glow', 'l2-chest-sparks', 'l2-chest', 'l2-chest-hint',
      'l2-scroll', 'l2-command-title', 'l2-command-text', 'l2-scroll-list', 'l2-btn-scroll-next',
      'l2-puzzle', 'l2-step', 'l2-pips', 'l2-tablet-card', 'l2-tablet-inner', 'l2-sentence', 'l2-latin', 'l2-correction', 'l2-options', 'l2-btn-reset', 'l2-btn-check',
      'l2-finale', 'l2-finale-lines', 'l2-finale-summary', 'l2-btn-finale-next'
    ];
    this.els = Object.fromEntries(ids.map((id) => [id, this.$(id)]));
    this.els['level2-overlay'].classList.remove('hidden');

    this.els['l2-command-title'].textContent = level2Data.command.title;
    this.els['l2-command-text'].textContent = level2Data.command.text;
    this.buildAtmosphere();
    this.buildScrollList();
    this.buildPips();
    this.bindEvents();
    this.updateHud();

    this.time.delayedCall(150, () => this.els['l2-hud'].classList.replace('opacity-0', 'opacity-100'));
    this.time.delayedCall(400, async () => {
      await showHistoryPopup(2);
      if (!this.sys.isActive()) return;
      await showGuide(2, { finishLabel: 'Tilikana Relung' });
      if (this.sys.isActive()) this.showNiche();
    });
    this.time.addEvent({ delay: 1000, loop: true, callback: () => this.updateTime() });
    this.events.once('shutdown', () => this.cleanup());
  }

  bindEvents() {
    this.els['l2-niche-btn'].onclick = () => this.inspectNiche();
    this.els['l2-chest'].onclick = () => this.openChest();
    this.els['l2-btn-scroll-next'].onclick = () => this.startPuzzle();
    this.els['l2-btn-reset'].onclick = () => this.clearSlot();
    this.els['l2-btn-check'].onclick = () => this.checkAnswer();
    this.els['l2-btn-finale-next'].onclick = () => this.finishLevel();
    this.els['l2-btn-exit'].onclick = () => this.leaveToMap();
    addAudioToggle(this.els['l2-btn-exit']);
    addSkipButton(this.els['l2-btn-exit'], () => this.skip());
    this.boundElements = Object.values(this.els);
  }

  /** Partikel bledug emas & bara alus sing ngambang ing latar senja Candi Brahu. */
  buildAtmosphere() {
    const host = this.els['l2-embers'];
    if (!host) return;
    for (let i = 0; i < 22; i += 1) {
      const ember = document.createElement('span');
      const size = 3 + (i % 4) * 1.5;
      const drift = ((i % 7) - 3) * 24;
      ember.className = 'l2-ember';
      Object.assign(ember.style, {
        left: `${4 + ((i * 43) % 92)}%`,
        width: `${size}px`,
        height: `${size}px`,
        animationDuration: `${8 + (i % 6) * 1.8}s`,
        animationDelay: `${-(i * 1.1)}s`,
        '--drift': `${drift}px`
      });
      host.appendChild(ember);
    }
  }

  // ─── 1–3. Relung Candi Brahu → Peti Relik Watu → Gulungan Lontar ────────────

  showNiche() {
    this.state.phase = 'niche';
    const stage = this.els['l2-niche-stage'];
    stage.classList.remove('hidden');
    this.fadeIn(stage);
  }

  inspectNiche() {
    if (this.state.phase !== 'niche') return;
    this.state.phase = 'zooming';
    sfxOpen();
    this.els['l2-bg-scene'].classList.add('is-zoomed');
    this.els['l2-bg-dim'].style.backgroundColor = 'rgba(18, 11, 6, 0.42)';
    this.fadeOut(this.els['l2-niche-stage'], true);
    this.time.delayedCall(460, () => {
      if (!this.sys.isActive()) return;
      this.showChest();
    });
  }

  showChest() {
    this.state.phase = 'chest';
    const stage = this.els['l2-chest-stage'];
    stage.classList.replace('hidden', 'flex');
    this.fadeIn(stage);
  }

  openChest() {
    if (this.state.phase !== 'chest') return;
    this.state.phase = 'opening';
    this.els['l2-chest'].classList.add('is-open');
    this.els['l2-chest-glow'].classList.replace('opacity-0', 'opacity-100');
    this.els['l2-chest-hint'].classList.add('invisible');
    this.spawnChestSparks();
    sfxOpen();
    this.time.delayedCall(1120, () => {
      if (this.state.phase !== 'opening' || !this.sys.isActive()) return;
      this.state.phase = 'scroll';
      this.showModal(this.els['l2-scroll']);
      sfxOpen();
    });
  }

  /** Pletikan cahya emas & aksara kuno sing mumbul nalika tutup peti watu mbukak. */
  spawnChestSparks() {
    const host = this.els['l2-chest-sparks'];
    if (!host) return;
    host.innerHTML = '';
    for (let i = 0; i < 14; i += 1) {
      const spark = document.createElement('span');
      spark.className = 'l2-spark font-local-javanese';
      spark.textContent = RUNE_MOTES[i % RUNE_MOTES.length];
      const tx = ((i % 7) - 3) * 38 + (i % 2 ? 12 : -12);
      const ty = -85 - (i % 5) * 26;
      Object.assign(spark.style, {
        fontSize: i % 3 === 0 ? '18px' : '14px',
        animationDelay: `${(i % 5) * 0.07}s`,
        '--tx': `${tx}px`,
        '--ty': `${ty}px`
      });
      host.appendChild(spark);
    }
  }

  /** Gulungan lontar: perintah + 10 bilah lempeng prasasti rumpang minangka gambaran awal. */
  buildScrollList() {
    SENTENCES.forEach((sentence, index) => {
      const item = document.createElement('li');
      item.className = 'l2-plaque-item';
      item.innerHTML = `
        <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#6b421b] bg-[#523014] font-cinzel text-[12px] font-bold text-[#fbe5b2] shadow-xs">${index + 1}</span>
        <div class="min-w-0 flex-1">
          <p class="overflow-hidden text-ellipsis whitespace-nowrap pb-2.5 pt-1 font-local-javanese text-[17.5px] leading-none text-[#341e0c]" data-slot="aksara"></p>
          <p class="truncate font-poppins text-[10.5px] font-semibold text-[#66431e]" data-slot="latin"></p>
        </div>`;
      const aksara = item.querySelector('[data-slot="aksara"]');
      aksara.append(sentence.before, this.blankBox('l2-eroded-gap'), sentence.after);
      const latin = item.querySelector('[data-slot="latin"]');
      latin.append(sentence.latin[0], this.blankBox('mx-1 inline-block w-11 border-b-2 border-dashed border-[#7c4a21]'), sentence.latin[1]);
      this.els['l2-scroll-list'].appendChild(item);
    });
  }

  blankBox(className) {
    const box = document.createElement('span');
    box.className = className;
    return box;
  }

  buildPips() {
    const wrap = this.els['l2-pips'];
    wrap.innerHTML = '';
    SENTENCES.forEach((_, idx) => {
      const pip = document.createElement('span');
      pip.className = 'l2-pip';
      pip.dataset.idx = String(idx);
      wrap.appendChild(pip);
    });
  }

  updatePips() {
    const pips = this.els['l2-pips'].children;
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

  // ─── 4. Ndandani Prasasti Siji-siji ─────────────────────────────────────────

  startPuzzle() {
    if (this.state.phase !== 'scroll') return;
    this.state.phase = 'puzzle';
    this.state.timerRunning = true;
    this.hideModal(this.els['l2-scroll']);
    this.fadeOut(this.els['l2-chest-stage'], true);
    this.els['l2-bg-scene'].classList.remove('is-zoomed');
    this.els['l2-bg-scene'].classList.add('is-gameplay');
    this.els['l2-bg-dim'].style.backgroundColor = 'rgba(16, 10, 6, 0.48)';
    const puzzle = this.els['l2-puzzle'];
    puzzle.classList.replace('hidden', 'flex');
    this.fadeIn(puzzle);
    this.showSentence(0);
  }

  showSentence(index) {
    const sentence = SENTENCES[index];
    this.state.index = index;
    this.state.placed = null;
    this.state.busy = false;
    this.els['l2-step'].textContent = `Larik ${index + 1} / ${SENTENCES.length}`;
    this.els['l2-tablet-card'].classList.remove('is-restored');
    this.els['l2-correction'].classList.replace('flex', 'hidden');
    this.els['l2-correction'].innerHTML = '';

    this.slot = document.createElement('span');
    this.slot.className = 'l2-slot';
    this.slot.onclick = () => this.clearSlot();
    this.els['l2-sentence'].replaceChildren(sentence.before, this.slot, sentence.after);
    fitText(this.els['l2-sentence'], 42, 24);

    const target = document.createElement('span');
    target.className = 'mx-1 rounded-md border border-majapahit-gold/55 bg-majapahit-gold/20 px-2.5 py-0.5 text-majapahit-light-gold';
    target.textContent = sentence.latinAnswer;
    this.els['l2-latin'].replaceChildren(sentence.latin[0], target, sentence.latin[1]);

    const options = Phaser.Utils.Array.Shuffle([sentence.answer, ...sentence.distractors]);
    this.els['l2-options'].replaceChildren(...options.map((value, shardIdx) => this.createTile(value, shardIdx)));
    this.updatePips();
    this.updateButtons();
  }

  createTile(value, shardIdx) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'l2-tile animate-wa-pop';
    tile.dataset.shard = String(shardIdx % 4);
    tile.dataset.value = value;
    tile.textContent = value;
    // Animasi muncul (fill-mode both) menahan opacity, jadi dilepas agar status `is-used` terlihat
    tile.addEventListener('animationend', () => tile.classList.remove('animate-wa-pop'), { once: true });
    tile.addEventListener('pointerdown', (event) => this.onTileDown(event, tile));
    tile.addEventListener('pointermove', (event) => this.onTileMove(event));
    tile.addEventListener('pointerup', (event) => this.onTileUp(event));
    tile.addEventListener('pointercancel', () => this.endDrag());
    return tile;
  }

  /** Posisi pointer dalam koordinat kanvas UI 1280×720 (overlay di-skala sesuai layar). */
  toLocal(event) {
    const rect = this.uiContainer.getBoundingClientRect();
    const scale = rect.width / 1280;
    return { x: (event.clientX - rect.left) / scale, y: (event.clientY - rect.top) / scale };
  }

  isOverSlot(event) {
    const rect = this.slot.getBoundingClientRect();
    const margin = 24;
    return event.clientX >= rect.left - margin && event.clientX <= rect.right + margin
      && event.clientY >= rect.top - margin && event.clientY <= rect.bottom + margin;
  }

  onTileDown(event, tile) {
    if (this.state.phase !== 'puzzle' || this.state.busy) return;
    event.preventDefault();
    tile.setPointerCapture(event.pointerId);
    this.drag = { tile, startX: event.clientX, startY: event.clientY, ghost: null };
  }

  onTileMove(event) {
    if (!this.drag) return;
    const moved = Math.hypot(event.clientX - this.drag.startX, event.clientY - this.drag.startY);
    if (!this.drag.ghost && moved < DRAG_THRESHOLD) return;
    if (!this.drag.ghost) {
      this.drag.ghost = this.drag.tile.cloneNode(true);
      this.drag.ghost.classList.remove('animate-wa-pop');
      this.drag.ghost.classList.add('l2-ghost');
      this.els['level2-overlay'].appendChild(this.drag.ghost);
      this.drag.tile.classList.add('opacity-40');
    }
    const point = this.toLocal(event);
    Object.assign(this.drag.ghost.style, { left: `${point.x}px`, top: `${point.y}px` });
    this.slot.classList.toggle('is-over', this.isOverSlot(event));
  }

  onTileUp(event) {
    if (!this.drag) return;
    const { tile, ghost } = this.drag;
    // Klik tanpa seret = langsung pasang; seret = pasang hanya jika dilepas di atas ceruk kosong
    if (!ghost || this.isOverSlot(event)) this.placeTile(tile);
    this.endDrag();
  }

  endDrag() {
    if (!this.drag) return;
    this.drag.ghost?.remove();
    this.drag.tile.classList.remove('opacity-40');
    this.slot?.classList.remove('is-over');
    this.drag = null;
  }

  placeTile(tile) {
    if (this.state.busy) return;
    this.state.placed?.classList.remove('is-used');
    this.state.placed = tile;
    tile.classList.add('is-used');
    this.slot.textContent = tile.dataset.value;
    this.slot.classList.add('is-filled');
    this.slot.classList.remove('is-snapped');
    void this.slot.offsetWidth;
    this.slot.classList.add('is-snapped');
    fitText(this.els['l2-sentence'], 42, 24);
    this.spawnSlotBurst('place');
    sfxWrite();
    this.updateButtons();
  }

  /** Bledug watu & kilau tipis ing pinggir ceruk nalika pecahan dipasang utawa pulih. */
  spawnSlotBurst(mode = 'place') {
    const inner = this.els['l2-tablet-inner'];
    if (!inner || !this.slot) return;
    const innerRect = inner.getBoundingClientRect();
    const slotRect = this.slot.getBoundingClientRect();
    const scale = (this.uiContainer.getBoundingClientRect().width || 1280) / 1280;
    const cx = (slotRect.left - innerRect.left + slotRect.width / 2) / scale;
    const cy = (slotRect.top - innerRect.top + slotRect.height / 2) / scale;
    const count = mode === 'correct' ? 14 : 9;

    for (let i = 0; i < count; i += 1) {
      const puff = document.createElement('span');
      const angle = (Math.PI * 2 * i) / count;
      const dist = (mode === 'correct' ? 68 : 48) + (i % 3) * 16;
      const size = mode === 'correct' ? 6 + (i % 3) * 2 : 5 + (i % 3) * 2;
      const isGold = mode === 'correct' || i % 2 === 0;
      puff.className = 'l2-dust-puff';
      Object.assign(puff.style, {
        left: `${cx + Math.cos(angle) * 36}px`,
        top: `${cy + Math.sin(angle) * 18}px`,
        width: `${size}px`,
        height: `${size}px`,
        background: isGold
          ? 'radial-gradient(circle, #fff5cc 0%, #e5b34b 75%, transparent 100%)'
          : 'radial-gradient(circle, #c8bea8 0%, #7d7365 80%, transparent 100%)',
        boxShadow: isGold ? '0 0 8px rgba(255,222,135,.85)' : 'none',
        '--dx': `${Math.cos(angle) * dist}px`,
        '--dy': `${Math.sin(angle) * (dist * 0.65)}px`
      });
      inner.appendChild(puff);
      setTimeout(() => puff.remove(), 580);
    }
  }

  clearSlot() {
    if (this.state.busy || !this.state.placed) return;
    this.state.placed.classList.remove('is-used');
    this.state.placed = null;
    this.slot.textContent = '';
    this.slot.classList.remove('is-filled', 'is-snapped');
    fitText(this.els['l2-sentence'], 42, 24);
    this.updateButtons();
  }

  updateButtons() {
    const empty = !this.state.placed || this.state.busy;
    this.els['l2-btn-check'].disabled = empty;
    this.els['l2-btn-reset'].disabled = empty;
  }

  /** Uji coba: lompat tahap (relung → peti → lontar → papan → finale) utawa lewati ukara. */
  skip() {
    const { phase } = this.state;
    if (phase === 'niche') { this.inspectNiche(); return; }
    if (phase === 'chest') { this.openChest(); return; }
    if (phase === 'scroll') { this.startPuzzle(); return; }
    if (phase === 'finale') { this.finishLevel(); return; }
    if (phase !== 'puzzle' || this.state.busy) return;
    this.state.busy = true;
    this.endDrag();
    const sentence = SENTENCES[this.state.index];
    this.answers.push({
      question: `${sentence.latin[0]}____${sentence.latin[1]} (${sentence.latinAnswer})`,
      playerAnswer: '',
      correctAnswer: sentence.answer,
      correct: false,
      note: 'Dilewati'
    });
    this.updateHud();
    this.updatePips();
    if (this.state.index < SENTENCES.length - 1) this.showSentence(this.state.index + 1);
    else this.showFinale();
  }

  async checkAnswer() {
    if (this.state.phase !== 'puzzle' || this.state.busy || !this.state.placed) return;
    this.state.busy = true;
    this.updateButtons();
    const sentence = SENTENCES[this.state.index];
    const value = this.state.placed.dataset.value;
    const correct = isSameAksara(value, sentence.answer);

    this.slot.classList.add(correct ? 'is-correct' : 'is-wrong');
    if (correct) {
      this.els['l2-tablet-card'].classList.add('is-restored');
      this.spawnSlotBurst('correct');
    } else {
      const box = this.els['l2-correction'];
      box.innerHTML = `<span class="text-[#f0b5ad]">Pecahan sing trep:</span> <span class="font-local-javanese pb-2 pt-0.5 text-[20px] leading-none text-majapahit-light-gold"></span> <span class="text-stone-soft/75">(${sentence.latinAnswer})</span>`;
      box.querySelector('.font-local-javanese').textContent = sentence.answer;
      box.classList.replace('hidden', 'flex');
    }

    this.answers.push({
      question: `${sentence.latin[0]}____${sentence.latin[1]} (${sentence.latinAnswer})`,
      playerAnswer: value,
      correctAnswer: sentence.answer,
      correct
    });
    if (correct) ScoreManager.addBonus(level2Data.scoring.correct);
    this.updateHud();
    this.updatePips();

    await showFeedback(correct, { duration: correct ? 1450 : 1850 });
    if (!this.sys.isActive()) return;
    if (this.state.index < SENTENCES.length - 1) this.showSentence(this.state.index + 1);
    else this.showFinale();
  }

  // ─── 5. Momen Prasasti Wutuh Sumunar → Papan Skor ───────────────────────────

  showFinale() {
    if (this.state.phase === 'finale' || this.state.phase === 'finished') return;
    this.state.phase = 'finale';
    this.state.timerRunning = false;

    const correctCount = this.answers.filter((answer) => answer.correct).length;
    const linesHost = this.els['l2-finale-lines'];
    linesHost.innerHTML = '';
    // Tampilake 3 cuplikan ukara prasasti Candi Brahu sing wis wutuh nyawiji & sumunar emas
    [SENTENCES[0], SENTENCES[6], SENTENCES[9]].forEach((sentence) => {
      const row = document.createElement('p');
      row.className = 'whitespace-nowrap pb-3 pt-1 font-local-javanese text-[22px] leading-none text-[#ffe8a6] drop-shadow-[0_0_10px_rgba(242,210,138,.55)]';
      row.textContent = `${sentence.before}${sentence.answer}${sentence.after}`;
      linesHost.appendChild(row);
    });
    this.els['l2-finale-summary'].textContent = `${correctCount} saka ${SENTENCES.length} pecahan prasasti kasil dipulihake kanthi trep!`;

    this.fadeOut(this.els['l2-puzzle'], true);
    this.showModal(this.els['l2-finale']);
    sfxReward();
  }

  finishLevel() {
    if (this.state.phase === 'finished') return;
    this.state.phase = 'finished';
    this.state.timerRunning = false;
    const correctCount = this.answers.filter((answer) => answer.correct).length;
    const score = ScoreManager.currentScore;
    const stars = ScoreManager.starsFromCorrect(correctCount, SENTENCES.length);
    this.els['level2-overlay'].style.opacity = '0';
    fadeTransitionOut(this, 500, () => this.scene.start('ResultScene', { level: 2, score, stars, answers: this.answers }));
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
    this.els['l2-score-val'].textContent = ScoreManager.currentScore;
    this.els['l2-progress-val'].textContent = `${this.answers.length} / ${SENTENCES.length}`;
  }

  updateTime() {
    if (!this.state.timerRunning) return;
    this.elapsed += 1;
    const minutes = String(Math.floor(this.elapsed / 60)).padStart(2, '0');
    const seconds = String(this.elapsed % 60).padStart(2, '0');
    this.els['l2-time-val'].textContent = `${minutes}:${seconds}`;
  }

  cleanup() {
    this.endDrag();
    this.boundElements?.forEach((element) => { if (element) element.onclick = null; });
    if (this.uiContainer) this.uiContainer.innerHTML = '';
    if (this.gameContainer) this.gameContainer.style.backgroundImage = 'none';
  }
}
