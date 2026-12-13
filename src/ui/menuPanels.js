import { aksaraData } from '../data/aksaraData.js';
import { capaianPembelajaran, materi, pandhuanDolanan, profilPangembang, tujuanPembelajaran } from '../data/menuData.js';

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

export function renderEvaluasi({ body }) {
  body.innerHTML = `
    <div class="flex h-full flex-col items-center justify-center text-center">
      <div class="flex h-24 w-24 items-center justify-center rounded-full border-2 border-majapahit-gold bg-stone-dark text-[44px]">📝</div>
      <h3 class="mt-5 font-cinzel text-[22px] font-bold tracking-wider text-majapahit-cream">Evaluasi Durung Kasedhiya</h3>
      <p class="mt-2 max-w-[520px] font-poppins text-[14px] leading-relaxed text-stone-soft">Soal evaluasi babagan aksara Jawa lagi disiapake. Sauntara iki, ayo rampungna petualangan ing candi-candi dhisik!</p>
    </div>`;
  return { title: 'Evaluasi', subtitle: 'Uji Kawasisan' };
}
