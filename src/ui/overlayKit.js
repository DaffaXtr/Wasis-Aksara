import AudioManager from '../managers/AudioManager.js';
import { getCandi, getLevel } from '../data/levelData.js';
import { SKIP_BUTTON } from '../config/devConfig.js';
import { sfxError, sfxOpen, sfxReward, sfxSuccess } from '../utils/sfx.js';

/**
 * overlayKit: Komponen DOM bersama untuk semua level (popup sejarah, karakter pemandu, feedback jawaban, item hadiah).
 * Semua elemen ditempel ke #ui-overlay-container (kanvas UI 1280×720) dan dihapus setelah selesai.
 * Setiap fungsi mengembalikan Promise yang selesai saat pemain menutup komponen.
 */

function mount(html) {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = html.trim();
  const element = wrapper.firstElementChild;
  document.getElementById('ui-overlay-container')?.appendChild(element);
  return element;
}

function openModal(element) {
  requestAnimationFrame(() => element.classList.replace('opacity-0', 'opacity-100'));
}

function closeModal(element, resolve, value) {
  element.classList.replace('opacity-100', 'opacity-0');
  setTimeout(() => {
    element.remove();
    resolve(value);
  }, 300);
}

const CUBE_ICON = '<svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>';
const MEDIA_BUTTON = 'absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 whitespace-nowrap rounded-lg border border-majapahit-gold bg-stone-dark/90 px-4 py-2 font-poppins text-[12px] font-bold uppercase tracking-widest text-majapahit-light-gold shadow-lg transition hover:scale-105 hover:text-majapahit-cream active:scale-95 cursor-pointer';

/**
 * Tombol "Deleng 3D" di atas gambar candi. <model-viewer> (beserta three.js) baru dimuat setelah
 * tombol ditekan, supaya popup tetap ringan. Model .glb bisa diputar dan dibuka di AR (HP);
 * versi scan Sketchfab bisa dibuka dari tautan di bawah viewer bila ada internet.
 */
function mountModel3d(media, credit, candi) {
  const button = document.createElement('button');
  button.className = MEDIA_BUTTON;
  button.innerHTML = `${CUBE_ICON}Deleng 3D`;
  button.onclick = async () => {
    button.disabled = true;
    button.textContent = 'Ngemot…';
    try {
      await import('@google/model-viewer');
    } catch (error) {
      console.warn('model-viewer gagal dimuat:', error);
      button.textContent = 'Model 3D gagal dimuat';
      return;
    }
    const viewer = document.createElement('model-viewer');
    Object.entries({
      src: candi.model3d.src,
      alt: `Model 3D ${candi.name}`,
      'camera-controls': '',
      'touch-action': 'none',
      'auto-rotate': '',
      'auto-rotate-delay': '2000',
      'camera-orbit': '25deg 58deg 80%',
      'shadow-intensity': '1',
      exposure: '1.1',
      ar: '',
      'ar-modes': 'webxr scene-viewer quick-look',
      'ar-scale': 'auto'
    }).forEach(([name, value]) => viewer.setAttribute(name, value));
    viewer.className = 'h-full w-full';
    viewer.style.backgroundColor = 'transparent';
    // Tombol AR hanya ditampilkan model-viewer bila perangkat mendukung AR
    const arButton = document.createElement('button');
    arButton.slot = 'ar-button';
    arButton.className = MEDIA_BUTTON;
    arButton.innerHTML = `${CUBE_ICON}Deleng ing AR`;
    viewer.appendChild(arButton);
    media.replaceChildren(viewer);

    if (candi.model3d.scan) showScanLink(media, credit, candi);
  };
  media.appendChild(button);
}

function showScanLink(media, credit, candi) {
  const { scan } = candi.model3d;
  const link = document.createElement('button');
  link.className = 'cursor-pointer underline decoration-dotted underline-offset-2 hover:text-majapahit-light-gold';
  link.textContent = 'Deleng versi scan asli (butuh internet)';
  link.onclick = () => {
    if (!navigator.onLine) {
      link.textContent = 'Butuh sambungan internet';
      return;
    }
    const iframe = document.createElement('iframe');
    iframe.title = candi.name;
    iframe.src = `${scan.embedUrl}?autostart=1&ui_theme=dark&dnt=1`;
    iframe.allow = 'autoplay; fullscreen; xr-spatial-tracking';
    iframe.allowFullscreen = true;
    iframe.className = 'h-full w-full border-0';
    media.replaceChildren(iframe);
    credit.textContent = scan.credit;
  };
  credit.replaceChildren(link);
  credit.classList.remove('hidden');
}

/**
 * Popup sejarah candi yang tampil sebelum tantangan level dimulai.
 */
export function showHistoryPopup(level) {
  const candi = getCandi(level);
  const levelInfo = getLevel(level);
  const modal = mount(`
    <div class="wa-modal-container z-60 opacity-0 transition-opacity duration-300">
      <div class="bg-stone-dark/98 flex h-[520px] w-[920px] flex-col rounded-2xl border-2 border-majapahit-gold p-7 shadow-[0_15px_40px_rgba(0,0,0,0.85)]">
        <div class="flex items-baseline justify-between border-b border-majapahit-dark-gold/50 pb-3">
          <div>
            <p data-slot="level" class="font-poppins text-[11px] font-bold uppercase tracking-widest text-majapahit-light-gold/80"></p>
            <h2 data-slot="name" class="font-cinzel text-[26px] font-bold uppercase tracking-wider text-majapahit-light-gold"></h2>
          </div>
          <span data-slot="location" class="font-marcellus text-sm text-majapahit-cream/80"></span>
        </div>
        <div class="mt-4 flex min-h-0 flex-1 gap-6">
          <div class="flex w-[400px] shrink-0 flex-col gap-1.5">
            <div data-slot="media" class="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-xl border border-majapahit-gold/40 bg-stone-dark/80"></div>
            <p data-slot="credit" class="hidden text-center font-poppins text-[10px] text-stone-soft/60"></p>
          </div>
          <div data-slot="history" class="flex-1 space-y-3 overflow-y-auto pr-2 font-poppins text-[14px] leading-relaxed text-stone-soft"></div>
        </div>
        <div class="mt-4 flex justify-end">
          <button data-slot="next" class="kenney-button h-11 w-[180px] cursor-pointer font-poppins text-[13px] font-bold uppercase tracking-widest text-stone-dark transition hover:scale-105 active:scale-95">Lanjut ›</button>
        </div>
      </div>
    </div>`);

  const slot = (name) => modal.querySelector(`[data-slot="${name}"]`);
  slot('level').textContent = `Level ${level} · ${levelInfo?.title || ''}`;
  slot('name').textContent = `Sejarah ${candi?.name || ''}`;
  slot('location').textContent = candi?.location || '';
  candi?.history.forEach((paragraph) => {
    const p = document.createElement('p');
    p.textContent = paragraph;
    slot('history').appendChild(p);
  });
  if (candi?.image) {
    const image = document.createElement('img');
    image.src = candi.image;
    image.alt = candi.name;
    image.className = 'h-full w-full object-contain p-3 animate-wa-float';
    slot('media').appendChild(image);
  }
  if (candi?.model3d) mountModel3d(slot('media'), slot('credit'), candi);

  sfxOpen();
  openModal(modal);
  return new Promise((resolve) => {
    slot('next').onclick = () => closeModal(modal, resolve);
  });
}

// Potret karakter pemandu "Ki Pandhu" kanthi bingkai lengkung Majapahit.
const GUIDE_PORTRAIT = `
<div class="kp-portrait-wrap relative flex h-full w-full items-end justify-center">
  <div class="kp-aura pointer-events-none absolute inset-x-3 bottom-2 top-5 rounded-t-[120px] rounded-b-2xl bg-majapahit-gold/20 blur-md transition-opacity duration-300 opacity-55"></div>
  <div class="kp-frame relative h-[282px] w-[232px] overflow-hidden rounded-t-[116px] rounded-b-2xl border-2 border-majapahit-gold bg-[#241911] shadow-[0_14px_30px_rgba(0,0,0,.75),inset_0_0_24px_rgba(212,166,74,.22)]">
    <img src="/assets/images/ki-pandhu.webp" alt="Ki Pandhu" class="h-full w-full object-cover object-top select-none" draggable="false" />
    <div class="pointer-events-none absolute inset-0 rounded-t-[114px] rounded-b-2xl ring-1 ring-inset ring-majapahit-light-gold/35"></div>
    <div class="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#1c130c]/90 via-[#1c130c]/30 to-transparent"></div>
    <div class="kp-voice-bars pointer-events-none absolute bottom-2.5 left-1/2 flex -translate-x-1/2 items-end gap-1 rounded-full border border-majapahit-gold/60 bg-stone-dark/90 px-2.5 py-1 opacity-0 transition-opacity duration-200">
      <span class="kp-bar h-2 w-1 rounded-full bg-majapahit-light-gold"></span>
      <span class="kp-bar h-3.5 w-1 rounded-full bg-majapahit-gold"></span>
      <span class="kp-bar h-2.5 w-1 rounded-full bg-majapahit-light-gold"></span>
      <span class="kp-bar h-3 w-1 rounded-full bg-majapahit-gold"></span>
    </div>
  </div>
  <svg class="pointer-events-none absolute -top-1 left-1/2 h-8 w-16 -translate-x-1/2 drop-shadow-[0_2px_6px_rgba(0,0,0,.7)]" viewBox="0 0 64 32" aria-hidden="true">
    <path d="M32 3 L40 15 L54 19 L40 23 L32 29 L24 23 L10 19 L24 15 Z" fill="#d4a64a" stroke="#3e2a14" stroke-width="1.5"/>
    <circle cx="32" cy="17" r="4" fill="#fff2cc"/>
  </svg>
</div>`;

/** Suara Jawa/Indonesia saka mesin teks-dadi-swara browser (yen ana). */
function pickVoice() {
  const voices = window.speechSynthesis?.getVoices() || [];
  return voices.find((voice) => /^jv/i.test(voice.lang)) || voices.find((voice) => /^id/i.test(voice.lang)) || null;
}

function waitForVoices() {
  if (!window.speechSynthesis) return Promise.resolve(null);
  if (window.speechSynthesis.getVoices().length) return Promise.resolve(pickVoice());
  return new Promise((resolve) => {
    const done = () => resolve(pickVoice());
    window.speechSynthesis.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, 800);
  });
}

/**
 * Karakter pemandu (audiovisual) sing tampil sawise popup sejarah/AR candi: nyapa, nerangake
 * sejarah ringkes, lan misi tantangan ing level kasebut (`levelData[].guide`).
 * Teks diketik alon-alon lan diwaca nganggo swara browser (yen ana swara Jawa/Indonesia lan ora bisu).
 * @param {number} level
 * @param {{ finishLabel?: string }} options - label tombol ing ukara pungkasan
 */
export async function showGuide(level, { finishLabel = 'Miwiti Misi' } = {}) {
  const lines = getLevel(level)?.guide || [];
  if (!lines.length) return;
  const voice = await waitForVoices();
  const modal = mount(`
    <div class="wa-modal-container z-60 opacity-0 transition-opacity duration-300" style="background-color: rgba(0,0,0,.55); backdrop-filter: none;">
      <div class="relative flex h-[720px] w-[1280px] items-end justify-center gap-4 pb-10">
        <div class="kp-guide relative mb-8 h-[296px] w-[244px] shrink-0 animate-wa-float">${GUIDE_PORTRAIT}</div>
        <div class="relative mb-16 flex min-h-[200px] w-[700px] flex-col rounded-2xl border-2 border-majapahit-gold bg-stone-dark/97 px-7 pb-5 pt-5 shadow-[0_15px_40px_rgba(0,0,0,0.85)]">
          <span class="absolute -left-[14px] bottom-10 h-6 w-6 rotate-45 border-b-2 border-l-2 border-majapahit-gold bg-stone-dark"></span>
          <div class="flex items-center justify-between">
            <p class="font-cinzel text-[16px] font-bold tracking-wider text-majapahit-light-gold">Ki Pandhu <span class="font-poppins text-[10px] font-semibold uppercase tracking-widest text-stone-soft/60">· Pemandu Candi</span></p>
            <span data-slot="step" class="font-poppins text-[11px] font-bold text-stone-soft/60"></span>
          </div>
          <p data-slot="text" class="mt-3 min-h-[84px] flex-1 font-poppins text-[16px] leading-relaxed text-majapahit-cream"></p>
          <div class="mt-3 flex items-center justify-between">
            <button data-slot="voice" class="wa-util h-10 gap-2 px-4 cursor-pointer" title="Rungokake maneh"></button>
            <button data-slot="next" class="kenney-button h-11 w-[200px] cursor-pointer font-poppins text-[12px] font-bold uppercase tracking-widest text-stone-dark transition hover:scale-105 active:scale-95"></button>
          </div>
        </div>
      </div>
    </div>`);

  const slot = (name) => modal.querySelector(`[data-slot="${name}"]`);
  const guide = modal.querySelector('.kp-guide');
  const canSpeak = Boolean(window.speechSynthesis && voice);
  let step = 0;
  let typing = null;

  const stopSpeech = () => { if (canSpeak) window.speechSynthesis.cancel(); };
  const speak = (text) => {
    stopSpeech();
    if (!canSpeak || AudioManager.isMuted) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = 0.95;
    utterance.onstart = () => guide.classList.add('is-talking');
    utterance.onend = () => guide.classList.remove('is-talking');
    window.speechSynthesis.speak(utterance);
  };

  const finishTyping = () => {
    clearInterval(typing);
    typing = null;
    slot('text').textContent = lines[step];
    if (!window.speechSynthesis?.speaking) guide.classList.remove('is-talking');
  };

  const show = () => {
    const text = lines[step];
    slot('step').textContent = `${step + 1} / ${lines.length}`;
    slot('next').textContent = step === lines.length - 1 ? `${finishLabel} ›` : 'Lanjut ›';
    slot('text').textContent = '';
    guide.classList.add('is-talking');
    let index = 0;
    clearInterval(typing);
    typing = setInterval(() => {
      slot('text').textContent += text[index++];
      if (index >= text.length) finishTyping();
    }, 24);
    speak(text);
  };

  slot('voice').innerHTML = canSpeak
    ? '<svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg><span>Rungokake</span>'
    : '<span class="text-stone-soft/50">Swara ora kasedhiya</span>';
  slot('voice').disabled = !canSpeak;
  slot('voice').onclick = () => {
    if (AudioManager.isMuted) AudioManager.toggleMute();
    speak(lines[step]);
  };

  sfxOpen();
  show();
  openModal(modal);
  return new Promise((resolve) => {
    slot('next').onclick = () => {
      if (typing) { finishTyping(); return; }
      if (step < lines.length - 1) {
        step += 1;
        show();
        return;
      }
      stopSpeech();
      slot('next').onclick = null;
      closeModal(modal, resolve);
    };
  });
}

/**
 * Mengecilkan ukuran huruf teks satu baris (mis. ukara aksara panjang) sampai muat di wadahnya.
 * @param {HTMLElement} element - teks berkelas whitespace-nowrap
 * @param {number} maxSize - ukuran huruf awal (px)
 * @param {number} minSize - ukuran huruf terkecil (px)
 */
export function fitText(element, maxSize, minSize = 18) {
  const container = element.parentElement;
  const style = getComputedStyle(container);
  const available = container.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  let size = maxSize;
  element.style.fontSize = `${size}px`;
  while (element.scrollWidth > available && size > minSize) {
    size -= 2;
    element.style.fontSize = `${size}px`;
  }
}

/**
 * Umpan balik setelah pemain menjawab: "Wangsulanmu Bener" / "Wangsulanmu Salah".
 * Tampil sebentar lalu hilang sendiri.
 */
export function showFeedback(correct, { duration = 1400 } = {}) {
  const toast = mount(`
    <div class="pointer-events-none absolute inset-0 z-70 flex items-center justify-center opacity-0 transition-opacity duration-200">
      <div class="animate-wa-pop flex flex-col items-center gap-2 rounded-2xl border-2 bg-stone-dark/95 px-12 py-6 shadow-[0_10px_40px_rgba(0,0,0,.75)]">
        <span data-slot="icon" class="flex h-16 w-16 items-center justify-center rounded-full text-[36px] font-bold text-stone-dark"></span>
        <p data-slot="text" class="font-cinzel text-[26px] font-bold tracking-wider"></p>
      </div>
    </div>`);

  const card = toast.firstElementChild;
  const icon = toast.querySelector('[data-slot="icon"]');
  const text = toast.querySelector('[data-slot="text"]');
  card.classList.add(correct ? 'border-state-success' : 'border-state-error');
  icon.classList.add(correct ? 'bg-state-success' : 'bg-state-error');
  icon.textContent = correct ? '✓' : '✗';
  text.classList.add(correct ? 'text-[#bfe3bf]' : 'text-[#f0b5ad]');
  text.textContent = correct ? 'Wangsulanmu Bener' : 'Wangsulanmu Salah';

  (correct ? sfxSuccess : sfxError)();
  openModal(toast);
  return new Promise((resolve) => {
    setTimeout(() => closeModal(toast, resolve), duration);
  });
}

const KEYBOARD_TUTORIAL = [
  {
    title: 'Milih Jinis Aksara',
    text: 'Pilih tab Legena, Sandhangan, utawa Pasangan ing ndhuwur keyboard, banjur klik aksarane.',
    demo: 'ꦲ ꦤ ꦕ ꦫ ꦏ'
  },
  {
    title: 'Aksara Dhisik, Sandhangan Banjur',
    text: 'Ketik aksarane dhisik, banjur sandhangane. Taling diketik sawise aksara sanajan katon ing ngarep.',
    demo: 'ꦏ + ꦲꦶ → ꦏꦶ     ꦏ + ꦲꦺ → ꦏꦺ'
  },
  {
    title: 'Pasangan lan Pangkon',
    text: 'Aksara mati ing tengah tembung: ketik aksarane, banjur pilih pasangan saka tab Pasangan. Pangkon mung kanggo aksara mati ing pungkasan. Tombol ⌫ mbusak siji ketikan.',
    demo: 'ꦕꦤ + ꦲ꧀ꦢ + ꦶ → ꦕꦤ꧀ꦢꦶ'
  }
];

/**
 * Tutorial singkat cara mengetik dengan keyboard aksara.
 */
export function showKeyboardTutorial() {
  const modal = mount(`
    <div class="wa-modal-container z-60 opacity-0 transition-opacity duration-300">
      <div class="flex h-[400px] w-[640px] flex-col rounded-2xl border-2 border-majapahit-gold bg-stone-dark/98 p-7 text-center shadow-[0_15px_40px_rgba(0,0,0,0.85)]">
        <p class="font-poppins text-[10px] font-bold uppercase tracking-widest text-majapahit-light-gold/80">Tutorial Keyboard Aksara · <span data-slot="step"></span></p>
        <h2 data-slot="title" class="mt-1 font-cinzel text-[22px] font-bold tracking-wider text-majapahit-light-gold"></h2>
        <div class="mt-5 flex min-h-[96px] items-center justify-center rounded-xl border border-majapahit-gold/40 bg-[#251d16] px-4">
          <p data-slot="demo" class="whitespace-pre pb-4 pt-2 font-local-javanese text-[34px] leading-none text-majapahit-cream"></p>
        </div>
        <p data-slot="text" class="mt-4 flex-1 font-poppins text-[14px] leading-relaxed text-stone-soft"></p>
        <div class="flex items-center justify-between">
          <button data-slot="prev" class="wa-util h-10 w-[130px] cursor-pointer disabled:cursor-not-allowed disabled:opacity-40">‹ Sadurunge</button>
          <button data-slot="next" class="kenney-button h-11 w-[170px] cursor-pointer font-poppins text-[12px] font-bold uppercase tracking-widest text-stone-dark transition hover:scale-105 active:scale-95"></button>
        </div>
      </div>
    </div>`);

  const slot = (name) => modal.querySelector(`[data-slot="${name}"]`);
  let step = 0;
  const show = () => {
    const item = KEYBOARD_TUTORIAL[step];
    slot('step').textContent = `${step + 1} / ${KEYBOARD_TUTORIAL.length}`;
    slot('title').textContent = item.title;
    slot('demo').textContent = item.demo;
    slot('text').textContent = item.text;
    slot('prev').disabled = step === 0;
    slot('next').textContent = step === KEYBOARD_TUTORIAL.length - 1 ? 'Ngerti' : 'Sabanjure ›';
  };

  sfxOpen();
  show();
  openModal(modal);
  return new Promise((resolve) => {
    slot('prev').onclick = () => { if (step > 0) { step -= 1; show(); } };
    slot('next').onclick = () => {
      if (step < KEYBOARD_TUTORIAL.length - 1) { step += 1; show(); } else closeModal(modal, resolve);
    };
  });
}

/**
 * Dialog konfirmasi (mis. keluar level, busak progres).
 * @returns {Promise<boolean>} true jika pemain memilih tombol konfirmasi
 */
export function showConfirm({ title, text, confirmLabel = 'Ya', cancelLabel = 'Batal' }) {
  const modal = mount(`
    <div class="wa-modal-container z-80 opacity-0 transition-opacity duration-300">
      <div class="bg-stone-dark/98 w-[460px] rounded-2xl border-2 border-majapahit-gold p-7 text-center shadow-[0_15px_40px_rgba(0,0,0,0.85)]">
        <h2 data-slot="title" class="font-cinzel text-[22px] font-bold tracking-wider text-majapahit-light-gold"></h2>
        <p data-slot="text" class="mt-3 mb-6 font-poppins text-[13px] leading-relaxed text-stone-soft"></p>
        <div class="flex items-center justify-center gap-4">
          <button data-slot="cancel" class="wa-util h-11 w-[160px]"></button>
          <button data-slot="confirm" class="kenney-button h-11 w-[160px] cursor-pointer font-poppins text-[12px] font-bold uppercase tracking-widest text-stone-dark transition hover:scale-105 active:scale-95"></button>
        </div>
      </div>
    </div>`);

  const slot = (name) => modal.querySelector(`[data-slot="${name}"]`);
  slot('title').textContent = title;
  slot('text').textContent = text;
  slot('confirm').textContent = confirmLabel;
  slot('cancel').textContent = cancelLabel;

  sfxOpen();
  openModal(modal);
  return new Promise((resolve) => {
    const answer = (value) => {
      slot('confirm').onclick = slot('cancel').onclick = null;
      closeModal(modal, resolve, value);
    };
    slot('confirm').onclick = () => answer(true);
    slot('cancel').onclick = () => answer(false);
  });
}

/**
 * Konfirmasi sebelum keluar level, agar sentuhan tak sengaja tidak menghapus progres level.
 */
export function confirmLeaveLevel() {
  return showConfirm({
    title: 'Metu saka Level?',
    text: 'Wangsulan lan skor ing level iki durung disimpen lan bakal ilang yen kowe metu saiki.',
    confirmLabel: 'Metu',
    cancelLabel: 'Tetep Dolanan'
  });
}

const AUDIO_ON_ICON = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>';
const AUDIO_OFF_ICON = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line>';

/**
 * Tombol Swara di HUD level, dipasang tepat sebelum tombol keluar dengan gaya yang sama.
 * @param {HTMLElement} exitButton
 */
export function addAudioToggle(exitButton) {
  if (!exitButton) return;
  const button = document.createElement('button');
  button.className = exitButton.className;
  button.title = 'Swara';
  button.setAttribute('aria-label', 'Swara');
  const render = () => {
    button.innerHTML = `<svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">${AudioManager.isMuted ? AUDIO_OFF_ICON : AUDIO_ON_ICON}</svg>`;
  };
  button.onclick = () => {
    AudioManager.toggleMute();
    render();
  };
  render();
  exitButton.before(button);
}

/**
 * Tombol "Lewati" (uji coba): melayang di tengah atas, di atas modal perintah level, dan
 * tampil bareng HUD. Hanya ada bila SKIP_BUTTON di devConfig bernilai true.
 * @param {HTMLElement} exitButton - tombol keluar HUD (dipakai mencari HUD dan root overlay)
 * @param {() => void} onSkip - lompat ke soal/tahap berikutnya
 */
export function addSkipButton(exitButton, onSkip) {
  if (!SKIP_BUTTON || !exitButton) return;
  const hud = exitButton.closest('[id$="-hud"]');
  const root = hud?.parentElement;
  if (!root) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'absolute left-1/2 top-[22px] flex h-10 -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-xl border border-dashed border-state-warning bg-stone-dark/90 px-4 font-poppins text-[11px] font-bold uppercase tracking-wider text-[#f3c58a] shadow-lg transition hover:bg-stone-light active:scale-95';
  button.title = 'Lewati soal (mode uji coba)';
  button.innerHTML = 'Lewati <span class="text-[14px] leading-none">⏭</span>';
  // Gaya inline supaya selalu di atas modal level (z-50) lan bisa diklik walau root overlay pointer-events: none.
  button.style.zIndex = '60';
  button.style.pointerEvents = 'auto';
  button.onclick = onSkip;
  const sync = () => button.classList.toggle('hidden', hud.classList.contains('opacity-0'));
  sync();
  new MutationObserver(sync).observe(hud, { attributes: true, attributeFilter: ['class'] });
  root.appendChild(button);
}

/**
 * Merender ikon item pusaka (gambar ilustrasi bila tersedia, fallback emoji).
 * @param {{ name: string, icon: string, image?: string }} item
 * @param {string} imgClass
 */
export function renderRewardBadge(item, imgClass = 'inline-block h-5 w-5 object-contain align-middle') {
  if (!item) return '';
  if (item.image) {
    return `<img src="${item.image}" alt="${item.name}" title="${item.name}" class="${imgClass}" draggable="false" />`;
  }
  return `<span>${item.icon}</span>`;
}

/**
 * Modal item hadiah setelah papan skor.
 * @param {{ name: string, icon: string, image?: string }} item
 * @param {{ isNew?: boolean }} options - false bila item sudah pernah didapat (main ulang)
 */
export function showItemReward(item, { isNew = true } = {}) {
  const modal = mount(`
    <div class="wa-modal-container z-60 opacity-0 transition-opacity duration-500">
      <div class="bg-stone-dark/98 w-[460px] rounded-2xl border-2 border-majapahit-gold p-7 text-center shadow-[0_15px_40px_rgba(0,0,0,0.85)]">
        <h2 data-slot="title" class="font-cinzel text-[22px] font-bold uppercase tracking-widest text-majapahit-light-gold"></h2>
        <div class="relative mx-auto my-4 flex h-[156px] w-[156px] items-center justify-center">
          <div class="absolute inset-0 rounded-full bg-majapahit-gold/25 animate-wa-pulse-glow"></div>
          <div data-slot="icon" class="relative flex items-center justify-center animate-wa-pop text-[86px] leading-none"></div>
        </div>
        <h3 data-slot="name" class="font-cinzel text-[18px] font-bold uppercase tracking-wider text-majapahit-gold"></h3>
        <p data-slot="text" class="mt-1 mb-5 font-poppins text-[12px] leading-relaxed text-stone-soft"></p>
        <button data-slot="claim" class="kenney-button h-11 w-[220px] cursor-pointer font-poppins text-[12px] font-bold uppercase tracking-widest text-stone-dark transition hover:scale-105 active:scale-95">Tampa Item</button>
      </div>
    </div>`);

  const slot = (name) => modal.querySelector(`[data-slot="${name}"]`);
  slot('title').textContent = isNew ? 'Pusaka Anyar!' : 'Pusaka Wis Diduweni';
  if (item.image) {
    const img = document.createElement('img');
    img.src = item.image;
    img.alt = item.name;
    img.className = 'h-[132px] w-[132px] object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,.7)]';
    slot('icon').appendChild(img);
  } else {
    slot('icon').textContent = item.icon;
  }
  slot('name').textContent = item.name;
  slot('text').textContent = isNew
    ? `Kowe entuk ${item.name}. Item iki bakal mbantu lakumu ing tantangan sabanjure.`
    : `${item.name} wis ana ing tasmu.`;

  sfxReward();
  openModal(modal);
  return new Promise((resolve) => {
    slot('claim').onclick = () => closeModal(modal, resolve);
  });
}
