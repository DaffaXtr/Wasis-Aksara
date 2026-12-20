import Phaser from 'phaser';
import AudioManager from '../managers/AudioManager.js';
import mainMenuTemplate from '../templates/MainMenuOverlay.html?raw';
import SaveManager from '../managers/SaveManager.js';
import { levelData } from '../data/levelData.js';
import { renderCP, renderEvaluasi, renderKamus, renderMateri, renderPandhuan, renderProfil, renderTP } from '../ui/menuPanels.js';
import { renderRewardBadge, showConfirm } from '../ui/overlayKit.js';
import { sfxOpen, sfxWrite } from '../utils/sfx.js';
import { fadeTransitionIn, fadeTransitionOut } from '../utils/transition.js';

/**
 * MainMenuScene: Halaman menu utama interaktif.
 */
export default class MainMenuScene extends Phaser.Scene {
  constructor() {
    super('MainMenuScene');
  }

  create() {
    console.log('MainMenuScene: created.');

    // 0. FADE IN MAIN CAMERA & FULLSCREEN CURTAIN
    fadeTransitionIn(this, 500);

    // Inject Main Menu HTML template
    const uiContainer = document.getElementById('ui-overlay-container');
    if (uiContainer) {
      uiContainer.innerHTML = mainMenuTemplate;
    }

    // Save last active scene state
    const currentSave = SaveManager.load();
    currentSave.lastActiveScene = 'MainMenuScene';
    SaveManager.save(currentSave);

    AudioManager.startBacksound(this);

    // 1. TAMPILLAN BACKGROUND & KARAKTER DI CANVAS PHASER
    // Set background on HTML container for full viewport coverage (covers side bars)
    const gameContainer = document.getElementById('wasis-aksara-game')?.parentElement;
    if (gameContainer) {
      gameContainer.style.backgroundImage = "url('/assets/images/bg_home.webp')";
      gameContainer.style.backgroundSize = "cover";
      gameContainer.style.backgroundPosition = "center";
    }

    // Karakter Baskara di Sisi Kiri (Anchored at the bottom edge of the canvas)
    const baskara = this.add.image(320, 520, 'baskara-idle');
    baskara.setScale(0.95);
    baskara.setOrigin(0.5, 0.5);

    // Efek Micro-Animation Breathing (Bernapas) untuk Baskara (bouncing slightly at bottom)
    this.tweens.add({
      targets: baskara,
      y: 532,
      duration: 2200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Generate programmatic leaf textures for falling leaves effect
    const leafColors = [
      { name: 'leaf-green', color: '#3f5d47' }, // nature-light-forest
      { name: 'leaf-gold', color: '#d4a64a' },  // majapahit-gold
      { name: 'leaf-dark', color: '#243a2c' }   // nature-forest
    ];

    leafColors.forEach(item => {
      if (!this.textures.exists(item.name)) {
        const canvas = this.textures.createCanvas(item.name, 16, 16);
        const ctx = canvas.context;
        ctx.fillStyle = item.color;
        
        // Draw leaf blade shape
        ctx.beginPath();
        ctx.moveTo(8, 0);
        ctx.quadraticCurveTo(16, 6, 8, 12);
        ctx.quadraticCurveTo(0, 6, 8, 0);
        ctx.fill();

        // Draw leaf stem
        ctx.strokeStyle = item.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(8, 12);
        ctx.lineTo(8, 15);
        ctx.stroke();

        canvas.refresh();
      }
    });

    // Create falling leaves particle emitters for each color
    leafColors.forEach(item => {
      this.add.particles(0, 0, item.name, {
        x: { min: 0, max: 1280 },
        y: -20,
        lifespan: 10000,
        speedY: { min: 35, max: 85 },
        speedX: { min: -22, max: 22 },
        scale: { min: 0.3, max: 0.75 },
        quantity: 1,
        frequency: 950 + Math.random() * 450,
        angle: { min: 0, max: 360 },
        rotate: { start: 0, end: 360 },
        rotateSpeed: { min: 30, max: 110 },
        gravityY: 12,
        alpha: { min: 0.45, max: 0.8 }
      });
    });

    // Kunang-kunang & cahya emas sing mumbul alon ing latar candi & lentera
    if (!this.textures.exists('mote-gold')) {
      const moteCanvas = this.textures.createCanvas('mote-gold', 24, 24);
      const mctx = moteCanvas.context;
      const grad = mctx.createRadialGradient(12, 12, 1, 12, 12, 11);
      grad.addColorStop(0, 'rgba(255, 250, 220, 1)');
      grad.addColorStop(0.45, 'rgba(242, 200, 100, 0.75)');
      grad.addColorStop(1, 'rgba(212, 166, 74, 0)');
      mctx.fillStyle = grad;
      mctx.fillRect(0, 0, 24, 24);
      moteCanvas.refresh();
    }
    this.add.particles(0, 0, 'mote-gold', {
      x: { min: 360, max: 1060 },
      y: { min: 380, max: 690 },
      lifespan: { min: 3600, max: 6200 },
      speedY: { min: -38, max: -14 },
      speedX: { min: -16, max: 16 },
      scale: { start: 0.35, end: 0.85 },
      alpha: { start: 0.85, end: 0 },
      blendMode: 'ADD',
      quantity: 1,
      frequency: 260
    });

    // 2. KONTROL INTERAKSI DOM UI OVERLAY (TAILWIND)
    const overlay = document.getElementById('main-menu-overlay');
    if (overlay) {
      overlay.classList.remove('hidden');
      overlay.classList.add('flex', 'flex-col', 'justify-between');
      // Fade-in animation effect
      overlay.style.opacity = '0';
      this.time.delayedCall(50, () => {
        overlay.style.transition = 'opacity 0.5s ease-in-out';
        overlay.style.opacity = '1';
      });
    }

    // Helper function for smooth scene transitions (100% fullscreen)
    const startSceneWithFade = (sceneKey) => {
      sfxOpen();
      if (overlay) {
        overlay.style.transition = 'opacity 0.5s ease-in-out';
        overlay.style.opacity = '0';
      }
      fadeTransitionOut(this, 500, () => {
        this.scene.start(sceneKey);
      });
    };

    // Modal informasi: buka/tutup dengan transisi opacity
    const openModal = (modal) => {
      if (!modal) return;
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      requestAnimationFrame(() => modal.classList.replace('opacity-0', 'opacity-100'));
    };
    const closeModal = (modal) => {
      if (!modal) return;
      modal.classList.replace('opacity-100', 'opacity-0');
      this.time.delayedCall(300, () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      });
    };

    const infoModal = document.getElementById('menu-info-modal');
    const infoBody = document.getElementById('menu-info-body');
    const infoFooter = document.getElementById('menu-info-footer');
    const closeInfo = () => closeModal(infoModal);

    // Membuka modal informasi dengan isi dari menuPanels (CP, TP, Materi, Pandhuan, Evaluasi, Profil, Kamus)
    const openInfo = (renderPanel) => {
      sfxOpen();
      infoBody.innerHTML = '';
      infoBody.scrollTop = 0;
      infoFooter.innerHTML = '';
      infoFooter.classList.replace('flex', 'hidden');
      const { title, subtitle } = renderPanel({ body: infoBody, footer: infoFooter, close: closeInfo });
      document.getElementById('menu-info-title').textContent = title;
      document.getElementById('menu-info-subtitle').textContent = subtitle;
      openModal(infoModal);
    };

    // 3. PROGRES PEMAIN RPG HUD (pangkat, bintang, skor, bar candi, & 4 soket relik pusaka)
    const RANKS = ['Calon Penjelajah', 'Penjelajah Trowulan', 'Panjaga Prasasti', 'Ksatria Aksara', 'Empu Majapahit'];
    const completed = levelData.filter((level) => currentSave.items.includes(level.reward.id));
    const totalStars = (currentSave.stars || []).reduce((sum, val) => sum + (val || 0), 0);
    document.getElementById('menu-progress-text').textContent = `${completed.length}/${levelData.length} Candi`;
    const rankEl = document.getElementById('menu-player-rank');
    if (rankEl) rankEl.textContent = RANKS[Math.min(completed.length, RANKS.length - 1)];
    const starsEl = document.getElementById('menu-player-stars');
    if (starsEl) starsEl.textContent = `★ ${totalStars}/${levelData.length * 3}`;
    const scoreEl = document.getElementById('menu-player-score');
    if (scoreEl) scoreEl.textContent = `${currentSave.score || 0} Pts`;
    const evalSub = document.getElementById('menu-eval-sub');
    if (evalSub && currentSave.evaluation?.best != null) {
      evalSub.textContent = `Biji Terbaik: ${currentSave.evaluation.best}`;
    }

    const itemsHost = document.getElementById('menu-progress-items');
    if (itemsHost) {
      itemsHost.innerHTML = levelData.map((level) => {
        const owned = currentSave.items.includes(level.reward.id);
        const label = owned ? `✓ ${level.reward.name} (Wis Diduweni)` : `${level.reward.name} (Durung Diduweni)`;
        return `<span class="wa-relic-slot ${owned ? 'is-owned' : 'is-locked'}" title="${label}">${renderRewardBadge(level.reward, 'h-5 w-5 object-contain')}</span>`;
      }).join('');
    }
    this.time.delayedCall(300, () => {
      const bar = document.getElementById('menu-progress-bar');
      if (bar) bar.style.width = `${(completed.length / levelData.length) * 100}%`;
    });

    // Ikon tombol Swara mengikuti status bisu AudioManager
    const updateAudioIcon = (muted) => {
      document.getElementById('quick-audio-on')?.classList.toggle('hidden', muted);
      document.getElementById('quick-audio-off')?.classList.toggle('hidden', !muted);
    };
    updateAudioIcon(AudioManager.isMuted);

    // 4. MAPPING TOMBOL DOM KE AKSI
    const actions = {
      'menu-btn-mulai': () => startSceneWithFade('PrologScene'),
      'menu-btn-peta': () => startSceneWithFade('MapScene'),
      'menu-btn-materi': () => openInfo(renderMateri),
      'menu-btn-evaluasi': () => openInfo(renderEvaluasi),
      'nav-btn-cp': () => openInfo(renderCP),
      'nav-btn-tp': () => openInfo(renderTP),
      'nav-btn-kamus': () => openInfo(renderKamus),
      'nav-btn-profil': () => openInfo(renderProfil),
      'quick-btn-pandhuan': () => openInfo(renderPandhuan),
      'quick-btn-audio': () => { sfxWrite(); updateAudioIcon(AudioManager.toggleMute()); },
      'quick-btn-reset': async () => {
        const confirmed = await showConfirm({
          title: 'Busak Progres?',
          text: 'Kabeh bintang, skor, item, lan rekap wangsulan bakal dibusak. Dolanan diwiwiti maneh saka Level 1.',
          confirmLabel: 'Busak',
          cancelLabel: 'Batal'
        });
        if (!confirmed) return;
        SaveManager.reset();
        this.scene.restart();
      },
      'menu-info-close': closeInfo
    };
    Object.entries(actions).forEach(([id, action]) => {
      const element = document.getElementById(id);
      if (element) element.onclick = action;
    });

    // 5. EVENT SHUTDOWN: Reset state overlay saat berpindah scene
    this.events.once('shutdown', () => {
      if (overlay) {
        overlay.classList.add('hidden');
        overlay.classList.remove('flex', 'flex-col', 'justify-between');
        overlay.style.opacity = '0';
      }
      
      // Reset background DOM
      if (gameContainer) {
        gameContainer.style.backgroundImage = 'none';
      }

      // Bersihkan event handlers untuk mencegah memory leak
      Object.keys(actions).forEach((id) => {
        const element = document.getElementById(id);
        if (element) element.onclick = null;
      });

      // Empty the UI overlay container
      if (uiContainer) {
        uiContainer.innerHTML = '';
      }
    });
  }
}
