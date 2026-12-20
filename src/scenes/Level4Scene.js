import Phaser from 'phaser';
import SaveManager from '../managers/SaveManager.js';
import ScoreManager from '../managers/ScoreManager.js';
import { level4Data } from '../data/level4Data.js';
import { getCandi } from '../data/levelData.js';
import level4Template from '../templates/Level4Overlay.html?raw';
import { createAksaraKeyboard } from '../ui/aksaraKeyboard.js';
import { addAudioToggle, addSkipButton, confirmLeaveLevel, showFeedback, showGuide, showHistoryPopup, showKeyboardTutorial } from '../ui/overlayKit.js';
import { checkAksaraWriting } from '../utils/aksara.js';
import { sfxError, sfxOpen, sfxReward, sfxWrite } from '../utils/sfx.js';
import { fadeTransitionIn, fadeTransitionOut } from '../utils/transition.js';

/**
 * Level4Scene: "Komik Mini Aksara" — Candi Wringin Lawang.
 * Alur: sejarah candi (3D/AR) → Ki Pandhu → sorotan celah Gapura Bentar Wringin Lawang →
 *       naskah prasasti crita pungkasan → milih 1 saka 3 tema komik berilustrasi →
 *       isi gelembung pacelathon ing 3 panel komik nganggo keyboard aksara →
 *       pameran komik rampung & gerbang kraton kabukak → papan skor → Mahkota → EndingScene.
 */
export default class Level4Scene extends Phaser.Scene {
  constructor() {
    super('Level4Scene');
  }

  create() {
    fadeTransitionIn(this, 500);
    ScoreManager.resetLevelScore();
    this.state = { phase: 'history', theme: null, active: null, busy: false, timerRunning: false, tutorialShown: false };
    this.bubbles = [];
    this.finalAnswers = [];
    this.elapsed = 0;

    const save = SaveManager.load();
    save.lastActiveScene = 'Level4Scene';
    SaveManager.save(save);

    this.candi = getCandi(4);
    this.gameContainer = document.getElementById('wasis-aksara-game')?.parentElement;
    if (this.gameContainer) {
      this.gameContainer.style.backgroundImage = `linear-gradient(rgba(20,14,12,.76), rgba(15,10,8,.86)), url('${this.candi.background}')`;
      this.gameContainer.style.backgroundSize = 'cover';
      this.gameContainer.style.backgroundPosition = 'center';
    }

    this.uiContainer = document.getElementById('ui-overlay-container');
    if (this.uiContainer) this.uiContainer.innerHTML = level4Template;
    const ids = [
      'level4-overlay', 'l4-bg-scene', 'l4-bg-dim', 'l4-fireflies',
      'l4-hud', 'l4-time-val', 'l4-progress-val', 'l4-theme-val', 'l4-btn-exit',
      'l4-gate-stage', 'l4-gate-btn',
      'l4-prompt', 'l4-prompt-text', 'l4-btn-prompt-next',
      'l4-themes', 'l4-theme-list',
      'l4-comic', 'l4-comic-title', 'l4-bubble-pips', 'l4-btn-switch-theme', 'l4-panels',
      'l4-kb-panel', 'l4-selected-label', 'l4-selected-prompt', 'l4-btn-prev-bubble', 'l4-btn-next-bubble', 'l4-count', 'l4-msg', 'l4-example-hint', 'l4-kb-mount', 'l4-btn-help', 'l4-btn-finish',
      'l4-finale', 'l4-finale-title', 'l4-finale-strip', 'l4-btn-finale-next'
    ];
    this.els = Object.fromEntries(ids.map((id) => [id, document.getElementById(id)]));
    this.els['level4-overlay'].classList.remove('hidden');

    this.els['l4-prompt-text'].textContent = level4Data.prompt;
    this.buildAtmosphere();
    this.buildThemeCards();
    this.keyboard = createAksaraKeyboard({ onChange: (value) => this.onTyped(value) });
    this.els['l4-kb-mount'].appendChild(this.keyboard.element);
    this.bindEvents();

    this.time.delayedCall(150, () => this.els['l4-hud'].classList.replace('opacity-0', 'opacity-100'));
    this.time.delayedCall(400, async () => {
      await showHistoryPopup(4);
      if (!this.sys.isActive()) return;
      await showGuide(4, { finishLabel: 'Tilikana Celah Gapura' });
      if (this.sys.isActive()) this.showGate();
    });
    this.time.addEvent({ delay: 1000, loop: true, callback: () => this.updateTime() });
    this.events.once('shutdown', () => this.cleanup());
  }

  bindEvents() {
    this.els['l4-gate-btn'].onclick = () => this.inspectGate();
    this.els['l4-btn-prompt-next'].onclick = () => this.showThemes();
    this.els['l4-btn-switch-theme'].onclick = () => this.reopenThemes();
    this.els['l4-btn-prev-bubble'].onclick = () => this.stepBubble(-1);
    this.els['l4-btn-next-bubble'].onclick = () => this.stepBubble(1);
    this.els['l4-btn-help'].onclick = () => showKeyboardTutorial();
    this.els['l4-btn-finish'].onclick = () => this.finishComic();
    this.els['l4-btn-finale-next'].onclick = () => this.goToResult();
    this.els['l4-btn-exit'].onclick = () => this.leaveToMap();
    addAudioToggle(this.els['l4-btn-exit']);
    addSkipButton(this.els['l4-btn-exit'], () => this.skip());
    this.boundElements = Object.values(this.els);
  }

  /** Kunang-kunang emas & cahya suci wit ringin sing ngambang ing sakiwa-tengene Gapura Wringin Lawang. */
  buildAtmosphere() {
    const host = this.els['l4-fireflies'];
    if (!host) return;
    for (let i = 0; i < 22; i += 1) {
      const dot = document.createElement('span');
      const size = 3.5 + (i % 4) * 1.5;
      const dx = ((i % 7) - 3) * 26;
      const dy = -110 - (i % 5) * 34;
      dot.className = 'l4-firefly';
      Object.assign(dot.style, {
        left: `${6 + ((i * 41) % 88)}%`,
        top: `${22 + ((i * 29) % 72)}%`,
        width: `${size}px`,
        height: `${size}px`,
        animationDuration: `${5.5 + (i % 5) * 1.6}s`,
        animationDelay: `${-(i * 0.9)}s`,
        '--dx': `${dx}px`,
        '--dy': `${dy}px`
      });
      host.appendChild(dot);
    }
  }

  // ─── 1–3. Celah Gapura Bentar → Prasasti Crita → Milih Tema Berilustrasi ───

  showGate() {
    this.state.phase = 'gate';
    const stage = this.els['l4-gate-stage'];
    stage.classList.remove('hidden');
    this.fadeIn(stage);
  }

  inspectGate() {
    if (this.state.phase !== 'gate') return;
    this.state.phase = 'zooming';
    sfxOpen();
    this.els['l4-bg-scene'].classList.add('is-zoomed');
    this.els['l4-bg-dim'].style.backgroundColor = 'rgba(18, 12, 10, 0.42)';
    this.fadeOut(this.els['l4-gate-stage'], true);
    this.time.delayedCall(460, () => {
      if (!this.sys.isActive()) return;
      this.showPrompt();
    });
  }

  showPrompt() {
    this.state.phase = 'prompt';
    this.showModal(this.els['l4-prompt']);
    sfxOpen();
  }

  showThemes() {
    if (this.state.phase !== 'prompt') return;
    this.state.phase = 'themes';
    this.hideModal(this.els['l4-prompt']);
    this.time.delayedCall(320, () => {
      if (this.sys.isActive()) this.showModal(this.els['l4-themes']);
    });
  }

  reopenThemes() {
    if (this.state.phase !== 'comic' || this.state.busy) return;
    this.state.phase = 'themes';
    this.els['l4-kb-panel'].classList.add('translate-y-full');
    this.fadeOut(this.els['l4-comic'], true);
    this.showModal(this.els['l4-themes']);
    sfxOpen();
  }

  buildThemeCards() {
    level4Data.themes.forEach((theme) => {
      const bubbleTotal = theme.panels.reduce((sum, panel) => sum + panel.bubbles.length, 0);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'l4-theme-card group';
      card.innerHTML = `
        <div class="relative h-[146px] w-full shrink-0 overflow-hidden border-b-2 border-majapahit-gold/60 bg-[#1a130d]">
          <img data-slot="cover" alt="" class="h-full w-full object-cover object-bottom transition-transform duration-500 group-hover:scale-105" draggable="false" />
          <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1f1710] via-transparent to-black/20"></div>
          <span class="absolute right-2.5 top-2.5 rounded-full border border-majapahit-gold/80 bg-stone-dark/90 px-2.5 py-0.5 font-poppins text-[9.5px] font-bold uppercase tracking-wider text-majapahit-light-gold">3 Panel · ${bubbleTotal} Gelembung</span>
        </div>
        <div class="flex flex-1 flex-col px-5 pb-4 pt-3.5">
          <h3 class="font-cinzel text-[17px] font-bold leading-snug tracking-wide text-majapahit-light-gold" data-slot="title"></h3>
          <p class="mt-1 font-poppins text-[11.5px] leading-relaxed text-stone-soft/85" data-slot="summary"></p>
          <ol class="mt-3 w-full space-y-1.5 border-t border-majapahit-dark-gold/45 pt-2.5 text-left" data-slot="panels"></ol>
          <div class="mt-auto pt-3.5">
            <span class="flex h-9 w-full items-center justify-center rounded-lg border border-majapahit-gold/70 bg-majapahit-gold/20 font-poppins text-[11.5px] font-bold uppercase tracking-widest text-majapahit-cream transition group-hover:bg-majapahit-gold group-hover:text-stone-dark">Pilih Crita Iki ›</span>
          </div>
        </div>`;
      card.querySelector('[data-slot="cover"]').src = theme.cover || theme.panels[0]?.image || this.candi.image;
      card.querySelector('[data-slot="title"]').textContent = theme.title;
      card.querySelector('[data-slot="summary"]').textContent = theme.summary;
      theme.panels.forEach((panel, index) => {
        const item = document.createElement('li');
        item.className = 'flex gap-2 font-poppins text-[10.5px] leading-snug text-stone-soft/80';
        item.innerHTML = `<b class="text-majapahit-light-gold">${index + 1}.</b><span></span>`;
        item.lastElementChild.textContent = panel.caption;
        card.querySelector('[data-slot="panels"]').appendChild(item);
      });
      card.onclick = () => this.chooseTheme(theme);
      this.els['l4-theme-list'].appendChild(card);
    });
  }

  chooseTheme(theme) {
    if (this.state.phase !== 'themes') return;
    this.state.phase = 'comic';
    this.state.theme = theme;
    this.state.timerRunning = true;
    this.hideModal(this.els['l4-themes']);
    this.els['l4-bg-scene'].classList.remove('is-zoomed');
    this.els['l4-bg-scene'].classList.add('is-gameplay');
    this.els['l4-bg-dim'].style.backgroundColor = 'rgba(14, 10, 8, 0.56)';
    this.els['l4-theme-val'].textContent = theme.title;
    this.els['l4-comic-title'].textContent = `“${theme.title}”`;
    this.buildComic(theme);
    const comic = this.els['l4-comic'];
    comic.classList.replace('hidden', 'flex');
    this.fadeIn(comic);
    requestAnimationFrame(() => this.els['l4-kb-panel'].classList.remove('translate-y-full'));
    sfxOpen();
    this.selectBubble(this.bubbles[0]);
  }

  // ─── 4. Komik: 3 Panel Ilustrasi & Gelembung Pacelathon ─────────────────────

  buildComic(theme) {
    this.bubbles = [];
    const panels = theme.panels.map((panel, panelIndex) => {
      const element = document.createElement('div');
      element.className = 'l4-panel';
      element.innerHTML = `
        <div class="l4-panel-head"><b>${panelIndex + 1}</b><span></span></div>
        <div class="l4-scene" data-slot="scene"></div>`;
      element.querySelector('.l4-panel-head span').textContent = panel.caption;
      const scene = element.querySelector('[data-slot="scene"]');
      scene.style.backgroundImage = `url('${panel.image || this.candi.image}')`;

      panel.bubbles.forEach((info, bubbleIndex) => {
        const bubble = document.createElement('button');
        bubble.type = 'button';
        const side = panel.bubbles.length === 1 ? 'is-single' : bubbleIndex === 0 ? 'is-left' : 'is-right';
        bubble.className = `l4-bubble ${side}`;
        bubble.innerHTML = `
          <span class="l4-bubble-head">
            <span class="l4-bubble-speaker"></span>
            <span class="l4-bubble-badge" aria-hidden="true">✓</span>
          </span>
          <span class="l4-bubble-text"></span>
          <span class="l4-bubble-empty">Klik, banjur ketik aksara Jawa…</span>`;
        bubble.querySelector('.l4-bubble-speaker').textContent = info.speaker;
        scene.appendChild(bubble);
        const entry = { info, panel, panelIndex, element: bubble, tokens: [], value: '' };
        bubble.onclick = () => this.selectBubble(entry);
        this.bubbles.push(entry);
      });
      return element;
    });
    this.els['l4-panels'].replaceChildren(...panels);
    this.buildBubblePips();
    this.updateHud();
  }

  buildBubblePips() {
    const host = this.els['l4-bubble-pips'];
    host.innerHTML = '';
    this.bubbles.forEach((_, idx) => {
      const pip = document.createElement('span');
      pip.className = 'l2-pip';
      pip.dataset.idx = String(idx);
      host.appendChild(pip);
    });
  }

  updateBubblePips() {
    const pips = this.els['l4-bubble-pips'].children;
    this.bubbles.forEach((entry, idx) => {
      const pip = pips[idx];
      if (!pip) return;
      const valid = checkAksaraWriting(entry.value, { minClusters: level4Data.minClusters }).ok;
      pip.className = 'l2-pip';
      if (entry === this.state.active) pip.classList.add('is-current');
      else if (valid) pip.classList.add('is-done');
    });
  }

  stepBubble(delta) {
    if (this.state.phase !== 'comic' || this.state.busy || !this.bubbles.length) return;
    const currentIdx = Math.max(0, this.bubbles.indexOf(this.state.active));
    const nextIdx = (currentIdx + delta + this.bubbles.length) % this.bubbles.length;
    this.selectBubble(this.bubbles[nextIdx]);
  }

  async selectBubble(entry) {
    if (!entry || this.state.phase !== 'comic' || this.state.busy) return;
    this.state.active = entry;
    this.bubbles.forEach((item) => item.element.classList.toggle('is-active', item === entry));
    const bubbleIdx = this.bubbles.indexOf(entry) + 1;
    this.els['l4-selected-label'].textContent = `Panel ${entry.panelIndex + 1} · ${entry.info.speaker} (${bubbleIdx}/${this.bubbles.length})`;
    this.els['l4-selected-prompt'].textContent = entry.info.prompt;
    this.els['l4-example-hint'].textContent = `Inspirasi Latin: “${entry.info.example.latin}”`;
    this.keyboard.setTokens(entry.tokens);
    this.setMessage('');
    this.updateBubblePips();
    sfxWrite();

    if (!this.state.tutorialShown) {
      this.state.tutorialShown = true;
      await showKeyboardTutorial();
    }
  }

  onTyped(value) {
    const entry = this.state.active;
    if (!entry) return;
    entry.tokens = this.keyboard.tokens;
    entry.value = value;
    entry.element.querySelector('.l4-bubble-text').textContent = value;
    entry.element.classList.toggle('is-filled', Boolean(value));
    entry.element.classList.remove('is-invalid');
    const check = checkAksaraWriting(value, { minClusters: level4Data.minClusters });
    entry.element.classList.toggle('is-valid', check.ok);

    const countEl = this.els['l4-count'];
    countEl.textContent = check.ok ? `✓ ${check.count} aksara (Siap)` : `${check.count} / min. ${level4Data.minClusters} aksara`;
    countEl.className = `rounded-full border px-2 py-0.5 font-poppins text-[9.5px] font-bold ${
      check.ok
        ? 'border-state-success/70 bg-state-success/20 text-[#bfe3bf]'
        : 'border-majapahit-dark-gold/60 bg-stone-dark/90 text-stone-soft/80'
    }`;

    this.updateBubblePips();
    this.updateHud();
  }

  setMessage(text, colorClass = 'text-stone-soft/80') {
    this.els['l4-msg'].textContent = text || 'Tulisen pacelathon aksara Jawa sing laras karo gambar komike.';
    this.els['l4-msg'].className = `flex flex-1 items-center justify-center text-center font-poppins text-[10.5px] font-semibold leading-snug ${text ? colorClass : 'text-stone-soft/75'}`;
  }

  /** Uji coba: lompat tahap (gapura → prompt → tema → isi gelembung → finale). */
  skip() {
    const { phase } = this.state;
    if (phase === 'gate') { this.inspectGate(); return; }
    if (phase === 'prompt') { this.showThemes(); return; }
    if (phase === 'themes') { this.chooseTheme(level4Data.themes[0]); return; }
    if (phase === 'finale') { this.goToResult(); return; }
    if (phase !== 'comic' || this.state.busy) return;
    this.bubbles.forEach((entry) => {
      if (checkAksaraWriting(entry.value, { minClusters: level4Data.minClusters }).ok) return;
      entry.tokens = [...entry.info.example.aksara];
      entry.value = entry.info.example.aksara;
      entry.skipped = true;
      entry.element.querySelector('.l4-bubble-text').textContent = entry.value;
      entry.element.classList.add('is-filled', 'is-valid');
      entry.element.classList.remove('is-invalid');
    });
    this.updateBubblePips();
    this.updateHud();
    this.finishComic();
  }

  // ─── 5. Rampungake Komik → Pameran Gerbang Kraton Kabukak → Papan Skor ──────

  async finishComic() {
    if (this.state.phase !== 'comic' || this.state.busy) return;
    const results = this.bubbles.map((entry) => ({ entry, check: checkAksaraWriting(entry.value, { minClusters: level4Data.minClusters }) }));
    const invalid = results.filter(({ check }) => !check.ok);
    if (invalid.length) {
      sfxError();
      invalid.forEach(({ entry }) => {
        entry.element.classList.remove('is-invalid');
        void entry.element.offsetWidth;
        entry.element.classList.add('is-invalid');
      });
      const first = invalid[0];
      await this.selectBubble(first.entry);
      this.setMessage(`Panel ${first.entry.panelIndex + 1} (${first.entry.info.speaker}): ${first.check.reason}`, 'text-[#f0b5ad]');
      return;
    }

    this.state.busy = true;
    this.keyboard.setDisabled(true);
    this.els['l4-btn-finish'].disabled = true;
    this.bubbles.forEach((entry) => entry.element.classList.remove('is-active'));

    this.finalAnswers = this.bubbles.map(({ info, panelIndex, value, skipped }) => ({
      question: `Panel ${panelIndex + 1} · ${info.speaker}: ${info.prompt}`,
      playerAnswer: value,
      correctAnswer: info.example.aksara,
      correct: !skipped,
      note: skipped ? `Dilewati (diisi conto). Conto: “${info.example.latin}”` : `Conto: “${info.example.latin}”`
    }));
    this.finalAnswers.filter((answer) => answer.correct).forEach(() => ScoreManager.addBonus(level4Data.scoring.perBubble));

    await showFeedback(this.finalAnswers.some((answer) => answer.correct));
    if (!this.sys.isActive()) return;
    this.showFinale();
  }

  showFinale() {
    if (this.state.phase === 'finale' || this.state.phase === 'finished') return;
    this.state.phase = 'finale';
    this.state.timerRunning = false;
    this.els['l4-kb-panel'].classList.add('translate-y-full');
    this.fadeOut(this.els['l4-comic'], true);

    this.els['l4-finale-title'].textContent = `Komik “${this.state.theme.title}” Rampung!`;
    const strip = this.els['l4-finale-strip'];
    strip.innerHTML = '';

    this.state.theme.panels.forEach((panel, panelIndex) => {
      const panelEntries = this.bubbles.filter((entry) => entry.panelIndex === panelIndex);
      const card = document.createElement('div');
      card.className = 'flex flex-col overflow-hidden rounded-xl border-2 border-majapahit-gold/80 bg-[#1e150e] text-left shadow-lg';
      card.innerHTML = `
        <div class="relative h-[142px] w-full overflow-hidden border-b border-majapahit-gold/50">
          <img src="${panel.image || this.candi.image}" alt="Panel ${panelIndex + 1}" class="h-full w-full object-cover object-bottom" draggable="false" />
          <span class="absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full border border-majapahit-gold bg-stone-dark/92 font-cinzel text-[11px] font-bold text-majapahit-light-gold">${panelIndex + 1}</span>
        </div>
        <div class="flex flex-1 flex-col gap-1 px-3 py-2" data-slot="lines"></div>`;
      const linesEl = card.querySelector('[data-slot="lines"]');
      panelEntries.forEach((entry) => {
        const line = document.createElement('div');
        line.className = 'rounded border border-majapahit-dark-gold/40 bg-[#2a1d13]/85 px-2 py-1';
        line.innerHTML = `<span class="block font-poppins text-[9px] font-bold uppercase tracking-wider text-majapahit-light-gold/85"></span><p class="truncate pb-2.5 pt-0.5 font-local-javanese text-[16px] leading-none text-majapahit-cream"></p>`;
        line.firstElementChild.textContent = entry.info.speaker;
        line.lastElementChild.textContent = entry.value;
        linesEl.appendChild(line);
      });
      strip.appendChild(card);
    });

    this.showModal(this.els['l4-finale']);
    sfxReward();
  }

  goToResult() {
    if (this.state.phase === 'finished') return;
    this.state.phase = 'finished';
    const score = ScoreManager.currentScore;
    const stars = ScoreManager.starsFromCorrect(
      this.finalAnswers.filter((answer) => answer.correct).length,
      this.finalAnswers.length
    );
    this.els['level4-overlay'].style.opacity = '0';
    fadeTransitionOut(this, 500, () => this.scene.start('ResultScene', {
      level: 4,
      score,
      stars,
      answers: this.finalAnswers,
      labels: { question: 'Gelembung', answer: 'Conto Wangsulan', correct: 'Rampung' },
      theme: this.state.theme.title
    }));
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
    if (hide) this.time.delayedCall(450, () => { element.classList.add('hidden'); element.classList.remove('flex'); });
  }

  updateHud() {
    const filled = this.bubbles.filter((entry) => checkAksaraWriting(entry.value, { minClusters: level4Data.minClusters }).ok).length;
    this.els['l4-progress-val'].textContent = `${filled} / ${this.bubbles.length}`;
  }

  updateTime() {
    if (!this.state.timerRunning) return;
    this.elapsed += 1;
    const minutes = String(Math.floor(this.elapsed / 60)).padStart(2, '0');
    const seconds = String(this.elapsed % 60).padStart(2, '0');
    this.els['l4-time-val'].textContent = `${minutes}:${seconds}`;
  }

  cleanup() {
    this.boundElements?.forEach((element) => { if (element) element.onclick = null; });
    if (this.uiContainer) this.uiContainer.innerHTML = '';
    if (this.gameContainer) this.gameContainer.style.backgroundImage = 'none';
  }
}
