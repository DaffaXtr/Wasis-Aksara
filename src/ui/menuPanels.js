import { aksaraData } from '../data/aksaraData.js';
import { evaluasiData } from '../data/evaluasiData.js';
import { capaianPembelajaran, materi, pandhuanDolanan, profilPangembang, tujuanPembelajaran } from '../data/menuData.js';
import SaveManager from '../managers/SaveManager.js';
import { sfxError, sfxReward, sfxSuccess } from '../utils/sfx.js';

/**
 * menuPanels: Pengisi modal informasi menu utama (#menu-info-modal): CP, TP, Materi, Pandhuan,
 * Evaluasi, Profil Pangembang, lan Kamus Aksara.
 * Setiap panel menerima { body, footer, close } dan mengembalikan { title, subtitle }.
 */

const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

const CARD = 'rounded-xl border border-majapahit-dark-gold/70 bg-[#251d16] p-4';

export function renderCP({ body }) {
  body.innerHTML = `
    <div class="${CARD} p-6">
      <span class="inline-block rounded-md border border-majapahit-gold/60 bg-majapahit-gold/15 px-3 py-1 font-poppins text-[11px] font-bold uppercase tracking-widest text-majapahit-light-gold">${escapeHtml(capaianPembelajaran.fase)}</span>
      <p class="mt-4 text-justify font-poppins text-[14px] leading-[1.9] text-stone-soft">${escapeHtml(capaianPembelajaran.text)}</p>
    </div>`;
  return { title: 'Capaian Pembelajaran', subtitle: `CP · ${capaianPembelajaran.fase}` };
}

export function renderTP({ body }) {
  body.innerHTML = `<div class="space-y-3">${tujuanPembelajaran.map((text, index) => `
    <div class="${CARD} flex items-start gap-4">
      <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-majapahit-gold bg-stone-dark font-cinzel text-[18px] font-bold text-majapahit-light-gold">${index + 1}</span>
      <p class="pt-1.5 font-poppins text-[14px] leading-relaxed text-stone-soft">${escapeHtml(text)}</p>
    </div>`).join('')}</div>`;
  return { title: 'Tujuan Pembelajaran', subtitle: 'TP' };
}

export function renderProfil({ body }) {
  body.innerHTML = `<div class="grid h-full grid-cols-2 items-center gap-6">${profilPangembang.map((person) => {
    const initials = person.initials || person.name.split(' ').map((word) => word[0]).join('').slice(0, 2);
    return `
      <div class="${CARD} flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
        <div class="relative flex h-[190px] w-[160px] shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-majapahit-gold bg-stone-dark shadow-[0_8px_24px_rgba(0,0,0,.6)]">
          <span class="font-cinzel text-[52px] font-bold text-majapahit-gold/70">${escapeHtml(initials)}</span>
          <img data-photo="${escapeHtml(person.photo)}" alt="Foto ${escapeHtml(person.name)}" class="absolute inset-0 h-full w-full object-cover" />
        </div>
        <div>
          <p class="font-poppins text-[10px] font-bold uppercase tracking-widest text-majapahit-light-gold/70">${escapeHtml(person.role)}</p>
          <h3 class="mt-1 font-cinzel text-[20px] font-bold leading-snug tracking-wide text-majapahit-cream">${escapeHtml(person.name)}</h3>
        </div>
        <div class="h-0.5 w-24 bg-linear-to-r from-transparent via-majapahit-gold to-transparent"></div>
        <div>
          ${person.program ? `<p class="font-poppins text-[14px] font-semibold text-majapahit-light-gold">${escapeHtml(person.program)}</p>` : ''}
          <p class="font-poppins text-[13px] text-stone-soft">${escapeHtml(person.university)}</p>
        </div>
      </div>`;
  }).join('')}</div>`;
  // Foto opsional: jika berkas belum ada, inisial di belakangnya tetap terlihat.
  body.querySelectorAll('img[data-photo]').forEach((photo) => {
    photo.addEventListener('error', () => photo.remove(), { once: true });
    photo.src = photo.dataset.photo;
  });
  return { title: 'Profil Pangembang', subtitle: 'Tentang' };
}

/** Kamus aksara Jawa jangkep: legena, pasangan, sandhangan, murda, swara, rekan, angka, pada. */
export function renderKamus({ body }) {
  const CARRIER = 'ꦲ';
  const sections = [
    { key: 'legena', label: 'Legena', note: '20 aksara dhasar (nglegena).', items: aksaraData.legena },
    { key: 'pasangan', label: 'Pasangan', note: 'Ditulis sawise aksara mati kanggo nyambung konsonan. Conto ing ngisor ditempelake ing aksara ha (ꦲ).', items: aksaraData.pasangan.map(({ latin, aksara }) => ({ latin: `+${latin}`, aksara: CARRIER + aksara })) },
    { key: 'sandhangan', label: 'Sandhangan', note: 'Tandha swara lan panyigeg, ditempelake ing aksara ha (ꦲ).', items: aksaraData.sandhangan.map(({ latin, aksara }) => ({ latin, aksara: CARRIER + aksara })) },
    { key: 'murda', label: 'Murda', note: 'Aksara kanggo nulis jeneng wong utawa papan sing diajeni.', items: aksaraData.murda },
    { key: 'swara', label: 'Swara', note: 'Aksara swara kanggo tembung manca utawa jeneng.', items: aksaraData.swara },
    { key: 'rekan', label: 'Rekan', note: 'Aksara kanggo nulis tembung saka basa manca.', items: aksaraData.rekan },
    { key: 'angka', label: 'Angka', note: 'Angka Jawa. Yen ana ing ukara, diapit pada pangkat (꧇).', items: aksaraData.angka },
    { key: 'pada', label: 'Pada', note: 'Tandha wacan.', items: aksaraData.pada }
  ];

  body.innerHTML = `
    <div class="flex h-full flex-col">
      <div data-slot="tabs" class="flex flex-wrap gap-1.5"></div>
      <p data-slot="note" class="mt-3 font-poppins text-[12px] text-stone-soft/75"></p>
      <div data-slot="grid" class="mt-3 grid min-h-0 flex-1 auto-rows-min grid-cols-6 gap-2.5 overflow-y-auto pr-1"></div>
    </div>`;
  const tabs = body.querySelector('[data-slot="tabs"]');
  const grid = body.querySelector('[data-slot="grid"]');
  const note = body.querySelector('[data-slot="note"]');

  const show = (key) => {
    const section = sections.find((item) => item.key === key);
    [...tabs.children].forEach((tab) => tab.classList.toggle('is-active', tab.dataset.key === key));
    note.textContent = section.note;
    grid.innerHTML = section.items.map(({ latin, aksara }) => `
      <div class="flex flex-col items-center justify-center rounded-xl border border-majapahit-dark-gold/70 bg-[#251d16] px-2 pb-2 pt-1 transition hover:border-majapahit-gold hover:bg-stone-light/30">
        <span class="whitespace-nowrap pb-5 pt-2 font-local-javanese text-[30px] leading-none text-majapahit-cream">${escapeHtml(aksara)}</span>
        <span class="text-center font-poppins text-[11px] font-bold tracking-wide text-majapahit-gold">${escapeHtml(latin)}</span>
      </div>`).join('');
    grid.scrollTop = 0;
  };

  sections.forEach(({ key, label }) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'wa-kb-tab';
    tab.dataset.key = key;
    tab.textContent = label;
    tab.onclick = () => show(key);
    tabs.appendChild(tab);
  });
  show('legena');
  return { title: 'Kamus Aksara Jawa', subtitle: 'Kamus' };
}

export function renderMateri({ body }) {
  body.innerHTML = `<div class="space-y-3">${materi.map((item, index) => `
    <div class="${CARD} grid grid-cols-[1fr_1.15fr] gap-5">
      <div class="flex items-start gap-3">
        <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-majapahit-gold bg-stone-dark font-cinzel text-[16px] font-bold text-majapahit-light-gold">${index + 1}</span>
        <div>
          <h3 class="font-cinzel text-[15px] font-bold tracking-wide text-majapahit-light-gold">${escapeHtml(item.title)}</h3>
          <p class="mt-1 font-poppins text-[12.5px] leading-relaxed text-stone-soft">${escapeHtml(item.rule)}</p>
        </div>
      </div>
      <div class="space-y-1.5">${item.examples.map((example) => `
        <div class="flex items-center justify-between gap-3 rounded-lg border border-stone-light/40 bg-stone-dark/70 px-3 py-1.5">
          <div class="flex flex-col">
            <span class="font-poppins text-[12px] font-semibold text-majapahit-cream">${escapeHtml(example.latin)}</span>
            ${example.note ? `<span class="font-poppins text-[10px] text-majapahit-light-gold/70">${escapeHtml(example.note)}</span>` : ''}
          </div>
          <!-- Ruang bawah untuk pasangan yang turun di bawah garis dasar -->
          <span class="font-local-javanese whitespace-nowrap pt-3 pb-7 text-[24px] leading-none text-majapahit-light-gold">${escapeHtml(example.aksara)}</span>
        </div>`).join('')}
      </div>
    </div>`).join('')}</div>`;
  return { title: 'Materi Aksara Jawa', subtitle: 'Pasangan lan Kaidah Panulisan' };
}

export function renderPandhuan({ body, footer, close }) {
  let step = 0;
  const NAV_BUTTON = 'wa-util h-10 w-[130px] cursor-pointer disabled:cursor-not-allowed disabled:opacity-40';

  footer.innerHTML = `
    <button data-slot="prev" class="${NAV_BUTTON}">‹ Sadurunge</button>
    <div data-slot="dots" class="flex gap-2">${pandhuanDolanan.map(() => '<span class="h-2.5 w-2.5 rounded-full transition-all duration-300"></span>').join('')}</div>
    <button data-slot="next" class="kenney-button h-11 w-[160px] cursor-pointer font-poppins text-[12px] font-bold uppercase tracking-widest text-stone-dark transition hover:scale-105 active:scale-95"></button>`;
  footer.classList.replace('hidden', 'flex');

  const prev = footer.querySelector('[data-slot="prev"]');
  const next = footer.querySelector('[data-slot="next"]');
  const dots = [...footer.querySelector('[data-slot="dots"]').children];

  const show = () => {
    const item = pandhuanDolanan[step];
    body.innerHTML = `
      <div class="flex h-full flex-col items-center justify-center px-16 text-center">
        <div class="animate-wa-pop flex h-28 w-28 items-center justify-center rounded-full border-2 border-majapahit-gold bg-stone-dark text-[52px] shadow-[0_0_30px_rgba(212,166,74,.35)]">${escapeHtml(item.icon)}</div>
        <p class="mt-5 font-poppins text-[11px] font-bold uppercase tracking-widest text-majapahit-light-gold/70">Langkah ${step + 1} / ${pandhuanDolanan.length}</p>
        <h3 class="mt-1 font-cinzel text-[24px] font-bold tracking-wider text-majapahit-cream">${escapeHtml(item.title)}</h3>
        <p class="mt-3 max-w-[620px] font-poppins text-[14.5px] leading-relaxed text-stone-soft">${escapeHtml(item.text)}</p>
      </div>`;
    prev.disabled = step === 0;
    next.textContent = step === pandhuanDolanan.length - 1 ? 'Rampung' : 'Sabanjure ›';
    dots.forEach((dot, index) => {
      dot.className = `h-2.5 rounded-full transition-all duration-300 ${index === step ? 'w-6 bg-majapahit-gold' : 'w-2.5 bg-stone-light'}`;
    });
  };

  prev.onclick = () => { if (step > 0) { step -= 1; show(); } };
  next.onclick = () => {
    if (step < pandhuanDolanan.length - 1) { step += 1; show(); } else close();
  };
  show();
  return { title: 'Pandhuan Dolanan', subtitle: 'Tutorial' };
}

const shuffle = (items) => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

/**
 * Evaluasi: soal pilihan ganda siji-siji, umpan balik saben soal, banjur biji pungkasan
 * (disimpen ing SaveManager, bisa dibaleni).
 */
export function renderEvaluasi({ body, footer, close }) {
  const { questions, passingScore } = evaluasiData;
  const OPTION = 'flex w-full cursor-pointer items-center gap-4 rounded-xl border-2 border-majapahit-dark-gold/60 bg-[#251d16] px-4 text-left transition hover:border-majapahit-gold hover:bg-stone-light/30 disabled:cursor-default';
  let quiz;

  const showIntro = () => {
    const last = SaveManager.load().evaluation;
    footer.classList.replace('flex', 'hidden');
    body.innerHTML = `
      <div class="flex h-full flex-col items-center justify-center text-center">
        <div class="flex h-24 w-24 items-center justify-center rounded-full border-2 border-majapahit-gold bg-stone-dark text-[44px]">📝</div>
        <h3 class="mt-5 font-cinzel text-[22px] font-bold tracking-wider text-majapahit-cream">Uji Kawasisan Aksara Jawa</h3>
        <p class="mt-2 max-w-[560px] font-poppins text-[14px] leading-relaxed text-stone-soft">Ana ${questions.length} pitakon babagan aksara Jawa lan sejarah candi ing petualangan Baskara. Pilihen wangsulan sing paling trep.</p>
        ${last ? `<p class="mt-3 font-poppins text-[12px] text-majapahit-light-gold/80">Biji pungkasan: <b>${last.score}</b> (${last.correct} / ${last.total} bener)</p>` : ''}
        <button data-slot="start" class="kenney-button mt-6 h-12 w-[220px] cursor-pointer font-poppins text-[13px] font-bold uppercase tracking-widest text-stone-dark transition hover:scale-105 active:scale-95">${last ? 'Baleni Evaluasi' : 'Wiwiti Evaluasi'}</button>
      </div>`;
    body.querySelector('[data-slot="start"]').onclick = start;
  };

  const start = () => {
    quiz = { index: 0, correct: 0, order: shuffle(questions.map((_, index) => index)) };
    footer.innerHTML = `
      <span data-slot="progress" class="font-poppins text-[12px] font-bold text-majapahit-light-gold"></span>
      <button data-slot="next" class="kenney-button h-11 w-[180px] cursor-pointer font-poppins text-[12px] font-bold uppercase tracking-widest text-stone-dark transition hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"></button>`;
    footer.classList.replace('hidden', 'flex');
    footer.querySelector('[data-slot="next"]').onclick = next;
    showQuestion();
  };

  const showQuestion = () => {
    const item = questions[quiz.order[quiz.index]];
    const options = shuffle(item.options.map((text, index) => ({ text, correct: index === item.answer })));
    footer.querySelector('[data-slot="progress"]').textContent = `Pitakon ${quiz.index + 1} / ${questions.length} · Bener ${quiz.correct}`;
    const nextButton = footer.querySelector('[data-slot="next"]');
    nextButton.disabled = true;
    nextButton.textContent = quiz.index === questions.length - 1 ? 'Delengen Biji' : 'Sabanjure ›';
    body.innerHTML = `
      <div class="flex h-full flex-col">
        <p class="font-poppins text-[16px] font-semibold leading-relaxed text-majapahit-cream">${escapeHtml(item.question)}</p>
        <div data-slot="options" class="mt-4 grid grid-cols-2 gap-3"></div>
        <p data-slot="explain" class="mt-4 hidden rounded-lg border px-4 py-2.5 font-poppins text-[13px] leading-relaxed"></p>
      </div>`;
    const list = body.querySelector('[data-slot="options"]');
    options.forEach((option, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `${OPTION} ${item.aksara ? 'min-h-[84px]' : 'min-h-[64px]'}`;
      button.innerHTML = `<span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-majapahit-gold font-cinzel text-[14px] font-bold text-majapahit-light-gold">${'ABCD'[index]}</span><span class="${item.aksara ? 'whitespace-nowrap pb-5 pt-2 font-local-javanese text-[28px] leading-none' : 'font-poppins text-[14px] font-semibold'} text-stone-soft"></span>`;
      button.lastElementChild.textContent = option.text;
      button.dataset.correct = String(option.correct);
      button.onclick = () => choose(button, option, list, item);
      list.appendChild(button);
    });
  };

  const choose = (button, option, list, item) => {
    [...list.children].forEach((child) => {
      child.disabled = true;
      child.classList.remove('hover:border-majapahit-gold', 'hover:bg-stone-light/30');
      // Pilihan sing bener tansah ditandhani ijo; pilihan pemain sing salah abang
      if (child.dataset.correct === 'true') child.classList.add('border-state-success!', 'bg-state-success/15');
      else if (child === button) child.classList.add('border-state-error!', 'bg-state-error/15');
    });
    if (option.correct) quiz.correct += 1;
    (option.correct ? sfxSuccess : sfxError)();
    const explain = body.querySelector('[data-slot="explain"]');
    explain.textContent = `${option.correct ? 'Wangsulanmu Bener!' : 'Wangsulanmu Salah.'} ${item.explanation}`;
    explain.classList.remove('hidden');
    explain.classList.add(option.correct ? 'border-state-success/50' : 'border-state-error/50', option.correct ? 'text-[#bfe3bf]' : 'text-[#f0b5ad]');
    footer.querySelector('[data-slot="progress"]').textContent = `Pitakon ${quiz.index + 1} / ${questions.length} · Bener ${quiz.correct}`;
    footer.querySelector('[data-slot="next"]').disabled = false;
  };

  const next = () => {
    if (quiz.index < questions.length - 1) {
      quiz.index += 1;
      showQuestion();
      return;
    }
    showResult();
  };

  const showResult = () => {
    const total = questions.length;
    const score = Math.round((quiz.correct / total) * 100);
    SaveManager.recordEvaluation({ score, correct: quiz.correct, total });
    const passed = score >= passingScore;
    sfxReward();
    body.innerHTML = `
      <div class="flex h-full flex-col items-center justify-center text-center">
        <p class="font-poppins text-[11px] font-bold uppercase tracking-widest text-majapahit-light-gold/80">Biji Evaluasi</p>
        <p class="mt-1 font-cinzel text-[72px] font-bold leading-none ${passed ? 'text-majapahit-light-gold' : 'text-[#f0b5ad]'}">${score}</p>
        <p class="mt-2 font-poppins text-[14px] text-stone-soft">${quiz.correct} saka ${total} wangsulan bener</p>
        <p class="mt-4 max-w-[520px] font-poppins text-[14px] leading-relaxed text-majapahit-cream">${passed ? 'Apik banget! Kowe wis wasis ing aksara Jawa lan sejarah candi-candi Trowulan.' : 'Isih kudu sinau maneh. Bukaken Materi lan Kamus Aksara, banjur baleni evaluasi iki.'}</p>
      </div>`;
    footer.innerHTML = `
      <button data-slot="close" class="wa-util h-10 w-[140px] cursor-pointer">Tutup</button>
      <button data-slot="retry" class="kenney-button h-11 w-[200px] cursor-pointer font-poppins text-[12px] font-bold uppercase tracking-widest text-stone-dark transition hover:scale-105 active:scale-95">↺ Baleni</button>`;
    footer.querySelector('[data-slot="close"]').onclick = close;
    footer.querySelector('[data-slot="retry"]').onclick = start;
  };

  showIntro();
  return { title: 'Evaluasi', subtitle: 'Uji Kawasisan' };
}
