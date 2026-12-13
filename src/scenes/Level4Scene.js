import Phaser from 'phaser';
import SaveManager from '../managers/SaveManager.js';
import ScoreManager from '../managers/ScoreManager.js';
import { level4Data } from '../data/level4Data.js';
import { getCandi } from '../data/levelData.js';
import level4Template from '../templates/Level4Overlay.html?raw';
import { createAksaraKeyboard } from '../ui/aksaraKeyboard.js';
import { addAudioToggle, addSkipButton, confirmLeaveLevel, showFeedback, showGuide, showHistoryPopup, showKeyboardTutorial } from '../ui/overlayKit.js';
import { checkAksaraWriting } from '../utils/aksara.js';
import { sfxError, sfxOpen, sfxWrite } from '../utils/sfx.js';
import { fadeTransitionIn, fadeTransitionOut } from '../utils/transition.js';

const SCENE_STYLE = {
  home: { background: 'linear-gradient(180deg, #e8cfa0 0%, #d6b07a 62%, #8a6440 62%, #6f4f31 100%)', props: ['🖼️', '🪴'] },
  class: { background: 'linear-gradient(180deg, #d9d2bf 0%, #d9d2bf 8%, #2f4a36 8%, #2f4a36 46%, #d9d2bf 46%, #cfc6ae 70%, #8c6a46 70%, #74563a 100%)', props: ['📚', '🕰️'] },
  candi: { background: null, props: [] }
};

/**
 * Level4Scene: "Komik Mini Aksara" — Candi Wringin Lawang.
 * Alur: sejarah candi (3D/AR) → Ki Pandhu → prompt prasasti sing critane ora rampung → milih 1 saka 3 tema
 *       → isi gelembung pacelathon ing 3 panel nganggo keyboard aksara → Rampungake (dipriksa panulisane)
 *       → papan skor (wangsulan + conto) → mahkota → rekap petualangan (EndingScene).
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
    this.elapsed = 0;

    const save = SaveManager.load();
    save.lastActiveScene = 'Level4Scene';
    SaveManager.save(save);

    this.candi = getCandi(4);
    this.gameContainer = document.getElementById('wasis-aksara-game')?.parentElement;
    if (this.gameContainer) {
      this.gameContainer.style.backgroundImage = `linear-gradient(rgba(20,14,8,.62), rgba(20,14,8,.62)), url('${this.candi.background}')`;
      this.gameContainer.style.backgroundSize = 'cover';
      this.gameContainer.style.backgroundPosition = 'center';
    }

    this.uiContainer = document.getElementById('ui-overlay-container');
    if (this.uiContainer) this.uiContainer.innerHTML = level4Template;
    const ids = ['level4-overlay', 'l4-hud', 'l4-time-val', 'l4-progress-val', 'l4-theme-val', 'l4-btn-exit', 'l4-prompt', 'l4-prompt-text', 'l4-btn-prompt-next', 'l4-themes', 'l4-theme-list', 'l4-comic', 'l4-comic-title', 'l4-panels', 'l4-kb-panel', 'l4-selected-label', 'l4-selected-prompt', 'l4-count', 'l4-msg', 'l4-kb-mount', 'l4-btn-help', 'l4-btn-finish'];
    this.els = Object.fromEntries(ids.map((id) => [id, document.getElementById(id)]));
    this.els['level4-overlay'].classList.remove('hidden');

    this.els['l4-prompt-text'].textContent = level4Data.prompt;
    this.buildThemeCards();
    this.keyboard = createAksaraKeyboard({ onChange: (value) => this.onTyped(value) });
    this.els['l4-kb-mount'].appendChild(this.keyboard.element);
    this.els['l4-btn-prompt-next'].onclick = () => this.showThemes();
    this.els['l4-btn-help'].onclick = () => showKeyboardTutorial();
    this.els['l4-btn-finish'].onclick = () => this.finishComic();
    this.els['l4-btn-exit'].onclick = () => this.leaveToMap();
    addAudioToggle(this.els['l4-btn-exit']);
    addSkipButton(this.els['l4-btn-exit'], () => this.skip());

    this.time.delayedCall(150, () => this.els['l4-hud'].classList.replace('opacity-0', 'opacity-100'));
    this.time.delayedCall(400, async () => {
      await showHistoryPopup(4);
      if (!this.sys.isActive()) return;
      await showGuide(4);
      if (this.sys.isActive()) this.showPrompt();
    });
    this.time.addEvent({ delay: 1000, loop: true, callback: () => this.updateTime() });
    this.events.once('shutdown', () => this.cleanup());
  }

  // ─── 1–2. Prompt → milih tema ───────────────────────────────────────────────

  showPrompt() {
    this.state.phase = 'prompt';
    this.showModal(this.els['l4-prompt']);
    sfxOpen();
  }

  showThemes() {
    if (this.state.phase !== 'prompt') return;
    this.state.phase = 'themes';
    this.hideModal(this.els['l4-prompt']);
    this.time.delayedCall(320, () => this.showModal(this.els['l4-themes']));
  }

  buildThemeCards() {
    level4Data.themes.forEach((theme) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'l4-theme-card';
      card.innerHTML = `
        <span class="text-[44px] leading-none" data-slot="icon"></span>
        <h3 class="mt-2 font-cinzel text-[17px] font-bold leading-snug tracking-wide text-majapahit-light-gold" data-slot="title"></h3>
        <p class="mt-1 font-poppins text-[12px] leading-relaxed text-stone-soft/85" data-slot="summary"></p>
        <ol class="mt-3 w-full space-y-1.5 border-t border-majapahit-dark-gold/50 pt-3 text-left" data-slot="panels"></ol>
        <span class="mt-auto pt-4 font-poppins text-[12px] font-bold uppercase tracking-widest text-majapahit-cream">Pilih tema iki ›</span>`;
      card.querySelector('[data-slot="icon"]').textContent = theme.icon;
      card.querySelector('[data-slot="title"]').textContent = theme.title;
      card.querySelector('[data-slot="summary"]').textContent = theme.summary;
      theme.panels.forEach((panel, index) => {
        const item = document.createElement('li');
        item.className = 'flex gap-2 font-poppins text-[11px] leading-snug text-stone-soft/75';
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
    this.els['l4-theme-val'].textContent = theme.title;
    this.els['l4-comic-title'].textContent = `“${theme.title}”`;
    this.buildComic(theme);
    this.fadeIn(this.els['l4-comic']);
    requestAnimationFrame(() => this.els['l4-kb-panel'].classList.remove('translate-y-full'));
    sfxOpen();
    this.selectBubble(this.bubbles[0]);
  }

  // ─── 3. Komik: panel lan gelembung ──────────────────────────────────────────

  buildComic(theme) {
    this.bubbles = [];
    const panels = theme.panels.map((panel, panelIndex) => {
      const element = document.createElement('div');
      element.className = 'l4-panel';
      element.innerHTML = `
        <div class="l4-panel-head"><b>${panelIndex + 1}</b><span></span></div>
        <div class="l4-scene" data-slot="scene">
          <div class="l4-props" data-slot="props"></div>
          <div class="l4-cast" data-slot="cast"></div>
        </div>`;
      element.querySelector('.l4-panel-head span').textContent = panel.caption;
      const scene = element.querySelector('[data-slot="scene"]');
      const style = SCENE_STYLE[panel.scene] || SCENE_STYLE.candi;
      scene.style.background = style.background
        || `linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(20,14,8,.55) 100%), url('${this.candi.image}') center 30% / cover`;
      element.querySelector('[data-slot="props"]').textContent = style.props.join(' ');
      panel.cast.forEach((emoji) => {
        const actor = document.createElement('span');
        actor.textContent = emoji;
        element.querySelector('[data-slot="cast"]').appendChild(actor);
      });

      panel.bubbles.forEach((info, bubbleIndex) => {
        const bubble = document.createElement('button');
        bubble.type = 'button';
        const side = panel.bubbles.length === 1 ? 'is-single' : bubbleIndex === 0 ? 'is-left' : 'is-right';
        bubble.className = `l4-bubble ${side}`;
        bubble.innerHTML = '<span class="l4-bubble-speaker"></span><span class="l4-bubble-text"></span><span class="l4-bubble-empty">Klik, banjur tulisen nganggo aksara Jawa</span>';
        bubble.querySelector('.l4-bubble-speaker').textContent = info.speaker;
        scene.appendChild(bubble);
        const entry = { info, panelIndex, element: bubble, tokens: [], value: '' };
        bubble.onclick = () => this.selectBubble(entry);
        this.bubbles.push(entry);
      });
      return element;
    });
    this.els['l4-panels'].replaceChildren(...panels);
    this.updateHud();
  }

  async selectBubble(entry) {
    if (!entry || this.state.phase !== 'comic' || this.state.busy) return;
    this.state.active = entry;
    this.bubbles.forEach((item) => item.element.classList.toggle('is-active', item === entry));
    this.els['l4-selected-label'].textContent = `Panel ${entry.panelIndex + 1} · ${entry.info.speaker}`;
    this.els['l4-selected-prompt'].textContent = entry.info.prompt;
    this.keyboard.setTokens(entry.tokens);
    this.setMessage('');
    sfxWrite();

    // Tutorial keyboard muncul sekali saat gelembung pertama dipilih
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
    const { count } = checkAksaraWriting(value, { minClusters: level4Data.minClusters });
    this.els['l4-count'].textContent = `${count} aksara`;
    this.updateHud();
  }

  setMessage(text, colorClass = 'text-stone-soft/80') {
    this.els['l4-msg'].textContent = text || 'Isenana gelembung nganggo pacelathon sing trep karo critane.';
    this.els['l4-msg'].className = `flex flex-1 items-center justify-center text-center font-poppins text-[11px] font-semibold leading-snug ${text ? colorClass : 'text-stone-soft/70'}`;
  }

  /**
   * Uji coba: lompat tahap (prompt → tema pertama) utawa isi gelembung kosong nganggo conto
   * wangsulan banjur rampungake komik.
   */
  skip() {
    const { phase } = this.state;
    if (phase === 'prompt') { this.showThemes(); return; }
    if (phase === 'themes') { this.chooseTheme(level4Data.themes[0]); return; }
    if (phase !== 'comic' || this.state.busy) return;
    this.bubbles.forEach((entry) => {
      if (checkAksaraWriting(entry.value, { minClusters: level4Data.minClusters }).ok) return;
      entry.tokens = [...entry.info.example.aksara];
      entry.value = entry.info.example.aksara;
      entry.skipped = true;
      entry.element.querySelector('.l4-bubble-text').textContent = entry.value;
      entry.element.classList.add('is-filled');
      entry.element.classList.remove('is-invalid');
    });
    this.updateHud();
    this.finishComic();
  }

  // ─── 4. Rampungake: priksa panulisan saben gelembung ────────────────────────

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
      this.setMessage(`Panel ${first.entry.panelIndex + 1}: ${first.check.reason}`, 'text-[#f0b5ad]');
      return;
    }

    this.state.busy = true;
    this.keyboard.setDisabled(true);
    this.els['l4-btn-finish'].disabled = true;
    this.bubbles.forEach((entry) => entry.element.classList.remove('is-active'));
    const answers = this.bubbles.map(({ info, panelIndex, value, skipped }) => ({
      question: `Panel ${panelIndex + 1} · ${info.speaker}: ${info.prompt}`,
      playerAnswer: value,
      correctAnswer: info.example.aksara,
      correct: !skipped,
      note: skipped ? `Dilewati (diisi conto). Conto: “${info.example.latin}”` : `Conto: “${info.example.latin}”`
    }));
    answers.filter((answer) => answer.correct).forEach(() => ScoreManager.addBonus(level4Data.scoring.perBubble));

    await showFeedback(answers.some((answer) => answer.correct));
    if (!this.sys.isActive()) return;
    this.state.phase = 'finished';
    this.state.timerRunning = false;
    this.els['l4-kb-panel'].classList.add('translate-y-full');
    const score = ScoreManager.currentScore;
    const stars = ScoreManager.starsFromCorrect(answers.filter((answer) => answer.correct).length, answers.length);
    this.time.delayedCall(1400, () => {
      this.els['level4-overlay'].style.opacity = '0';
      fadeTransitionOut(this, 500, () => this.scene.start('ResultScene', {
        level: 4,
        score,
        stars,
        answers,
        labels: { question: 'Gelembung', answer: 'Conto Wangsulan', correct: 'Rampung' },
        theme: this.state.theme.title
      }));
    });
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

  updateHud() {
    const filled = this.bubbles.filter((entry) => entry.value).length;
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
    ['l4-btn-prompt-next', 'l4-btn-help', 'l4-btn-finish', 'l4-btn-exit'].forEach((id) => { if (this.els?.[id]) this.els[id].onclick = null; });
    if (this.uiContainer) this.uiContainer.innerHTML = '';
    if (this.gameContainer) this.gameContainer.style.backgroundImage = 'none';
  }
}
