/**
 * Membuat model 3D sederhana (low-poly) tiga candi Trowulan untuk popup sejarah Level 2–4:
 *   public/assets/models/candi-brahu.glb
 *   public/assets/models/candi-bajang-ratu.glb
 *   public/assets/models/candi-wringin-lawang.glb
 *
 * Jalankan: node tools/build_candi_trowulan.mjs
 *
 * Ukuran dalam meter (perkiraan dari foto & data situs), lalu diperkecil 1:30 agar pas untuk AR di meja.
 * Sumbu: x = timur, y = atas, +z = arah kamera bawaan model-viewer (sisi depan/tangga).
 * Tanpa tekstur: warna bata divariasikan per balok, supaya juga tampil benar di AR iOS (USDZ otomatis).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const MODELS_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../public/assets/models');
const SCALE = 1 / 30;

// GLTFExporter memakai FileReader (API browser) untuk keluaran biner.
globalThis.FileReader ??= class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = buffer;
      this.onload?.({ target: this });
      this.onloadend?.({ target: this });
    });
  }
};

const MATERIALS = {
  brick1: { color: '#8e3f27', roughness: 0.92 },
  brick2: { color: '#9d4c30', roughness: 0.92 },
  brick3: { color: '#7c3621', roughness: 0.92 },
  brick4: { color: '#a95c3b', roughness: 0.92 },
  cornice: { color: '#66301d', roughness: 0.95 },
  dark: { color: '#2a1810', roughness: 1 },
  stone: { color: '#7d7a72', roughness: 0.85 },
  grass: { color: '#5d7d37', roughness: 1 },
  path: { color: '#8a6f55', roughness: 1 },
  leaf: { color: '#3f6b2f', roughness: 0.9 },
  trunk: { color: '#5b4030', roughness: 1 }
};
const BRICKS = ['brick1', 'brick2', 'brick3', 'brick4'];

/** Pembuat geometri per model: geometri dikelompokkan per material lalu digabung. */
function createBuilder(seedValue) {
  let seed = seedValue;
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const parts = Object.fromEntries(Object.keys(MATERIALS).map((key) => [key, []]));
  const brick = () => BRICKS[Math.floor(random() * BRICKS.length)];

  const add = (material, geometry, x, y, z, rotationY = 0) => {
    geometry.rotateY(rotationY);
    geometry.translate(x, y, z);
    const flat = geometry.index ? geometry.toNonIndexed() : geometry;
    flat.deleteAttribute('uv');
    flat.computeVertexNormals();
    parts[material].push(flat);
  };
  /** Balok dari batas: x0..x1, y0..y1, z0..z1. */
  const block = (material, x0, x1, y0, y1, z0, z1) => {
    if (x1 - x0 <= 0 || y1 - y0 <= 0 || z1 - z0 <= 0) return;
    add(material, new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  };
  /** Balok berpusat (cx, cz), lebar w (x) dan d (z), dari y0 setinggi h. */
  const box = (material, cx, cz, w, y0, h, d = w) => block(material, cx - w / 2, cx + w / 2, y0, y0 + h, cz - d / 2, cz + d / 2);

  /** Undakan bata: beberapa lapis + pelipit di atasnya. */
  const tier = (cx, cz, w, d, y0, h, layers = 2) => {
    for (let i = 0; i < layers; i++) box(brick(), cx, cz, w, y0 + (h * i) / layers, h / layers, d);
    box('cornice', cx, cz, w + 0.25, y0 + h - 0.14, 0.16, d + 0.25);
    return y0 + h;
  };

  /** Tangga lurus naik ke arah -z (dari depan ke bangunan). */
  const stairs = (cx, width, zFront, height, steps, run, wall = 0.35) => {
    for (let i = 0; i < steps; i++) {
      const top = ((i + 1) * height) / steps;
      const z1 = zFront - i * run;
      block('brick2', cx - width / 2, cx + width / 2, 0, top, z1 - run, z1);
    }
    for (const side of [-1, 1]) {
      const x = cx + side * (width / 2 + wall / 2);
      block('brick3', x - wall / 2, x + wall / 2, 0, height + 0.25, zFront - steps * run, zFront);
    }
  };

  const ground = (w, d) => block('grass', -w / 2, w / 2, -0.3, 0, -d / 2, d / 2);

  const trees = (points) => {
    for (const [tx, tz] of points) {
      const s = 0.75 + random() * 0.45;
      add('trunk', new THREE.CylinderGeometry(0.25 * s, 0.35 * s, 2.4 * s, 6), tx, 1.2 * s, tz);
      add('leaf', new THREE.IcosahedronGeometry(1.8 * s, 0), tx, 3.1 * s, tz, random() * Math.PI);
      add('leaf', new THREE.IcosahedronGeometry(1.25 * s, 0), tx + 0.6 * s, 4.1 * s, tz - 0.3 * s, random() * Math.PI);
    }
  };

  const save = async (fileName, name) => {
    const scene = new THREE.Scene();
    const root = new THREE.Group();
    root.name = name;
    root.scale.setScalar(SCALE);
    scene.add(root);
    for (const [key, geometries] of Object.entries(parts)) {
      if (!geometries.length) continue;
      const { color, roughness } = MATERIALS[key];
      const mesh = new THREE.Mesh(mergeGeometries(geometries), new THREE.MeshStandardMaterial({ name: key, color, roughness, metalness: 0 }));
      mesh.name = key;
      root.add(mesh);
    }
    const glb = await new GLTFExporter().parseAsync(scene, { binary: true });
    const output = resolve(MODELS_DIR, fileName);
    mkdirSync(MODELS_DIR, { recursive: true });
    writeFileSync(output, Buffer.from(glb));
    const triangles = root.children.reduce((sum, mesh) => sum + mesh.geometry.attributes.position.count / 3, 0);
    console.log(`Tersimpan: ${output} (${(glb.byteLength / 1024).toFixed(0)} KB, ${triangles} segitiga)`);
  };

  return { add, block, box, tier, stairs, ground, trees, brick, random, save };
}

// ---------------------------------------------------------------------------
// Candi Brahu: kaki persegi berundak (±18 × 22 m), awak persegi dengan relung lawang ing sisih kulon
// (ing model iki diadhepake menyang kamera), payon undak-undakan kaya stupa, dhuwur ±20 m.
async function buildBrahu() {
  const b = createBuilder(1815);
  b.ground(40, 40);
  // Kaki: 2 undakan gedhe
  let y = 0;
  y = b.tier(0, 0, 18, 18, y, 2.2, 3);
  y = b.tier(0, -0.4, 15.5, 15.5, y, 2.0, 3);
  // Tangga ing ngarep menyang selasar
  b.stairs(0, 3, 9 + 3.2, y, 12, 0.32);
  // Awak: 3 lapis + relung lawang (peteng) ing ngarep
  const bodyW = 11.5;
  for (let i = 0; i < 4; i++) b.box(b.brick(), 0, -0.4, bodyW - i * 0.15, y + i * 1.5, 1.5);
  b.box('cornice', 0, -0.4, bodyW + 0.4, y + 6 - 0.2, 0.25);
  b.block('dark', -1.1, 1.1, y + 0.3, y + 3.6, -0.4 + bodyW / 2 - 0.15, -0.4 + bodyW / 2 + 0.05);
  b.block('dark', -0.8, 0.8, y + 3.9, y + 5.2, -0.4 + bodyW / 2 - 0.15, -0.4 + bodyW / 2 + 0.05);
  // Pilaster ing pojok awak
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box('brick4', sx * (bodyW / 2 - 0.3), -0.4 + sz * (bodyW / 2 - 0.3), 0.9, y, 6);
  y += 6;
  // Payon: undakan mengecil, ujunge bunder (kaya stupa)
  let w = bodyW - 0.4;
  for (let i = 0; i < 7; i++) {
    b.tier(0, -0.4, w, w, y, 1.15, 2);
    y += 1.15;
    w -= 1.15;
  }
  b.add('brick2', new THREE.CylinderGeometry(1.7, 2.2, 1.4, 10), 0, y + 0.7, -0.4);
  b.add('brick4', new THREE.SphereGeometry(1.5, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0, y + 1.4, -0.4);
  // Dalan setapak lan wit-witan
  b.block('path', -1.6, 1.6, 0, 0.05, 12.5, 20);
  b.trees([[-15, 14], [-16, -6], [-12, -16], [6, -16], [16, -12], [16, 6], [12, 15]]);
  await b.save('candi-brahu.glb', 'CandiBrahu');
}

// ---------------------------------------------------------------------------
// Gapura Bajang Ratu: gapura paduraksa (gapura ana payone), dhuwur ±16,5 m. Kaki berundak,
// awak kanthi lawang tembus, swiwi cendhek ing kiwa-tengen, payon undak-undakan nganti lancip.
async function buildBajangRatu() {
  const b = createBuilder(1328);
  b.ground(36, 36);
  let y = 0;
  // Kaki
  y = b.tier(0, 0, 11, 8, y, 1.3, 2);
  y = b.tier(0, 0, 9.5, 6.8, y, 1.1, 2);
  // Tangga ngarep lan mburi
  b.stairs(0, 2.2, 4 + 2.6, y, 8, 0.32);
  // Swiwi (sayap) cendhek ing kiwa-tengen
  for (const side of [-1, 1]) {
    const cx = side * 6.3;
    let wy = 0;
    wy = b.tier(cx, 0, 3.2, 4.6, wy, 1.0, 2);
    wy = b.tier(cx, 0, 2.6, 3.6, wy, 2.6, 3);
    for (let i = 0; i < 3; i++) wy = b.tier(cx, 0, 2.2 - i * 0.5, 3.0 - i * 0.6, wy, 0.6, 1);
  }
  // Awak kanthi lawang tembus (2 tembok + blandar ndhuwur lawang)
  const bodyW = 6.4;
  const bodyD = 5.4;
  const door = 1.6;
  const bodyH = 5.2;
  b.block(b.brick(), -bodyW / 2, -door / 2, y, y + bodyH, -bodyD / 2, bodyD / 2);
  b.block(b.brick(), door / 2, bodyW / 2, y, y + bodyH, -bodyD / 2, bodyD / 2);
  b.block('brick2', -door / 2, door / 2, y + 3.4, y + bodyH, -bodyD / 2, bodyD / 2);
  b.block('dark', -door / 2, door / 2, y + 3.4, y + 3.55, -bodyD / 2 - 0.01, bodyD / 2 + 0.01);
  // Kala (rerenggan) ing ndhuwur lawang
  b.box('brick4', 0, bodyD / 2 + 0.1, 1.4, y + 3.7, 1.2, 0.3);
  b.box('cornice', 0, 0, bodyW + 0.4, y + bodyH - 0.2, 0.25, bodyD + 0.4);
  y += bodyH;
  // Payon: undakan cendhek mengecil nganti lancip
  let w = bodyW;
  let d = bodyD;
  for (let i = 0; i < 9; i++) {
    y = b.tier(0, 0, w, d, y, 0.85, 2);
    w *= 0.86;
    d *= 0.86;
  }
  b.add('brick4', new THREE.ConeGeometry(w * 0.55, 1.6, 4), 0, y + 0.8, 0, Math.PI / 4);
  b.block('path', -1.2, 1.2, 0, 0.05, 6.6, 18);
  b.block('path', -1.2, 1.2, 0, 0.05, -18, -4);
  b.trees([[-13, 12], [-14, -5], [-10, -14], [9, -14], [14, -4], [13, 11]]);
  await b.save('candi-bajang-ratu.glb', 'CandiBajangRatu');
}

// ---------------------------------------------------------------------------
// Candi Wringin Lawang: gapura bentar (gapura kapisah tanpa payon), dhuwur ±15,5 m.
// Saben separo awujud menara bata kang sisih jerone rata, diantarani dalan lan tangga.
async function buildWringinLawang() {
  const b = createBuilder(1400);
  b.ground(36, 36);
  const gap = 3.6;
  // Undhak-undhakan ing tengah gapura (munggah saka ngarep, mudhun ing mburi)
  b.stairs(0, gap - 0.2, 4.2, 1.2, 5, 0.4, 0.001);
  b.block('brick2', -(gap - 0.2) / 2, (gap - 0.2) / 2, 0, 1.2, -2.2, 2.2);
  for (const side of [-1, 1]) {
    const x0 = gap / 2;
    // Separo gapura: undakan, sisih jero (x0) tetep rata, sisih njaba mlebu saya dhuwur
    const span = (x1, y0, h, d, material) => b.block(material || b.brick(), side > 0 ? x0 : -x1, side > 0 ? x1 : -x0, y0, y0 + h, -d / 2, d / 2);
    let y = 0;
    const levels = [
      [7.4, 1.4, 6.0], [7.0, 1.2, 5.4], // kaki
      [6.6, 4.2, 4.8], // awak
      [6.8, 0.3, 5.1, 'cornice'],
      [6.2, 1.1, 4.5], [5.6, 1.0, 4.0], [5.0, 1.0, 3.5], [4.4, 0.9, 3.1],
      [3.8, 0.9, 2.7], [3.2, 0.8, 2.3], [2.6, 0.8, 1.9], [2.0, 0.7, 1.5]
    ];
    for (const [outer, h, d, material] of levels) {
      span(gap / 2 + outer, y, h, d, material);
      if (!material) span(gap / 2 + outer + 0.12, y + h - 0.14, 0.16, d + 0.24, 'cornice');
      y += h;
    }
    // Relung ing ngarep awak
    const cx = side * (gap / 2 + 3.3);
    b.block('dark', cx - 0.9, cx + 0.9, 3.2, 5.6, 2.38, 2.45);
  }
  // Wit ringin gedhe ing sacedhake gapura
  b.add('trunk', new THREE.CylinderGeometry(0.8, 1.1, 5, 7), -12, 2.5, -8);
  b.add('leaf', new THREE.IcosahedronGeometry(4.2, 0), -12, 7, -8, 0.4);
  b.add('leaf', new THREE.IcosahedronGeometry(3.2, 0), -9.5, 8.6, -7, 1.2);
  b.block('path', -1.6, 1.6, 0, 0.05, 6.2, 18);
  b.block('path', -1.6, 1.6, 0, 0.05, -18, -4.2);
  b.trees([[13, 12], [14, -6], [8, -14], [-14, 10]]);
  await b.save('candi-wringin-lawang.glb', 'CandiWringinLawang');
}

await buildBrahu();
await buildBajangRatu();
await buildWringinLawang();
