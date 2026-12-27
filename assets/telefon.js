// Das drehbare iPhone. Maße in Zentimetern, der Ursprung liegt in der Mitte.
import * as T from './three.js';

const B = 7.19, H = 15, D = 0.88, RUND = 1.28, KANTE = 0.17, RAND = 0.3;
const TAU = Math.PI * 2;

/* Umriss mit den weichen Ecken des iPhones, dazu die Richtung nach außen. */
function umriss(b, h, r, stufen = 26) {
  const punkte = [], n = 2.35;
  for (let ecke = 0; ecke < 4; ecke++) {
    const mx = (ecke === 0 || ecke === 3 ? 1 : -1) * (b / 2 - r);
    const my = (ecke < 2 ? 1 : -1) * (h / 2 - r);
    for (let i = 0; i <= stufen; i++) {
      const w = (ecke + i / stufen) * Math.PI / 2, c = Math.cos(w), s = Math.sin(w);
      const k = Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(s), n), -1 / n);
      const nx = Math.sign(c) * Math.pow(Math.abs(c * k), n - 1), ny = Math.sign(s) * Math.pow(Math.abs(s * k), n - 1);
      const l = Math.hypot(nx, ny) || 1;
      punkte.push({ x: mx + r * c * k, y: my + r * s * k, nx: nx / l, ny: ny / l });
    }
  }
  return punkte;
}

/* Körper mit runder Kante: der Umriss wandert an einem Profil entlang. */
function koerper(b, h, r, tiefe, kante) {
  const u = umriss(b, h, r), profil = [];
  for (let i = 0; i <= 8; i++) {
    const w = i / 8 * Math.PI / 2;
    profil.push([kante * (Math.sin(w) - 1), tiefe / 2 - kante * (1 - Math.cos(w)), Math.sin(w), Math.cos(w)]);
  }
  for (let i = 8; i >= 0; i--) { const [o, z, a, c] = profil[i]; profil.push([o, -z, a, -c]); }
  const ort = [], normal = [], index = [], n = u.length;
  for (const [o, z, a, c] of profil) for (const p of u) {
    ort.push(p.x + p.nx * o, p.y + p.ny * o, z);
    normal.push(p.nx * a, p.ny * a, c);
  }
  for (let j = 0; j < profil.length - 1; j++) for (let i = 0; i < n; i++) {
    const a = j * n + i, d = j * n + (i + 1) % n;
    index.push(a, a + n, d, d, a + n, d + n);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(ort, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3));
  g.setIndex(index);
  return g;
}

/* Ebene Fläche mit denselben Ecken, die Textur füllt sie ganz. */
function flaeche(b, h, r) {
  const g = new T.ShapeGeometry(new T.Shape(umriss(b, h, r).map(p => new T.Vector2(p.x, p.y))));
  const p = g.attributes.position, uv = [];
  for (let i = 0; i < p.count; i++) uv.push(p.getX(i) / b + 0.5, p.getY(i) / h + 0.5);
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  return g;
}

/* Fotostudio: dunkler Raum mit Lichtflächen, die sich im Rahmen spiegeln. */
function studio(renderer) {
  const raum = new T.Scene();
  raum.add(new T.Mesh(new T.BoxGeometry(40, 40, 40), new T.MeshBasicMaterial({ color: 0x23272e, side: T.BackSide })));
  const licht = (x, y, z, b, h, kraft, farbe = 0xffffff) => {
    const m = new T.Mesh(new T.PlaneGeometry(b, h), new T.MeshBasicMaterial({ color: new T.Color(farbe).multiplyScalar(kraft), side: T.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    raum.add(m);
  };
  licht(0, 18, 4, 26, 12, 7);
  licht(-17, 4, 7, 7, 26, 9);
  licht(17, 2, 3, 5, 28, 8, 0xfff0dc);
  licht(9, 8, 17, 9, 7, 3);
  licht(-6, 5, -18, 16, 14, 5);
  licht(12, -4, -16, 6, 22, 5);
  licht(0, -18, 0, 30, 10, 1.2, 0xe9b872);
  const pmrem = new T.PMREMGenerator(renderer), env = pmrem.fromScene(raum, 0.02).texture;
  pmrem.dispose();
  return env;
}

function logoBild() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d');
  x.scale(512 / 660, 512 / 660);
  x.translate(-182, -182);
  x.fillStyle = '#fff';
  x.fill(new Path2D('M287 822V427a225 225 0 0 1 450 0V822Z'));
  x.globalCompositeOperation = 'destination-out';
  x.lineWidth = 38;
  x.stroke(new Path2D('M890 130L610 190C330 250 340 440 512 512S694 774 414 834L134 894'));
  return new T.CanvasTexture(c);
}

export class Telefon {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = T.NeutralToneMapping;
    this.szene = new T.Scene();
    this.szene.environment = studio(this.renderer);
    this.kamera = new T.PerspectiveCamera(24, 1, 1, 200);
    this.kamera.position.z = 48;
    this.halter = new T.Group();
    this.geraet = new T.Group();
    this.halter.add(this.geraet);
    this.szene.add(this.halter);
    this.texturen = new Map();
    this.zug = { dreh: 0, kipp: 0, v: 0, aktiv: false };
    this.zeiger = { x: 0, y: 0, zx: 0, zy: 0 };
    this.bauen();
    this.bedienen();
  }

  bauen() {
    const g = this.geraet, neu = (geo, mat, x = 0, y = 0, z = 0) => {
      const m = new T.Mesh(geo, mat);
      m.position.set(x, y, z);
      g.add(m);
      return m;
    };
    this.metall = new T.MeshStandardMaterial({ color: 0xd6b684, metalness: 1, roughness: 0.3 });
    this.ruecken = new T.MeshStandardMaterial({ color: 0xd6b684, metalness: 0.75, roughness: 0.46 });
    const schwarz = new T.MeshStandardMaterial({ color: 0x040405, metalness: 0, roughness: 0.25, envMap: this.szene.environment, envMapIntensity: 0.12 });
    const fuge = new T.MeshStandardMaterial({ color: 0x55585e, metalness: 0.2, roughness: 0.7 });

    neu(koerper(B, H, RUND, D, KANTE), this.metall);
    // Vorderseite
    const glasB = B - 2 * KANTE + 0.1, glasH = H - 2 * KANTE + 0.1, glasR = RUND - KANTE + 0.05;
    neu(flaeche(glasB, glasH, glasR), schwarz, 0, 0, D / 2 + 0.004);
    this.bildschirm = neu(flaeche(B - 2 * RAND, H - 2 * RAND, RUND - RAND + 0.06), new T.MeshBasicMaterial({ color: 0x000000, toneMapped: false }), 0, 0, D / 2 + 0.012);
    neu(flaeche(2.0, 0.58, 0.29), new T.MeshBasicMaterial({ color: 0x000000 }), 0, H / 2 - RAND - 0.52, D / 2 + 0.018);
    neu(new T.CircleGeometry(0.13, 24), new T.MeshBasicMaterial({ color: 0x0b1024 }), 0.7, H / 2 - RAND - 0.52, D / 2 + 0.022);
    neu(flaeche(glasB, glasH, glasR), new T.MeshStandardMaterial({ color: 0x000000, roughness: 0.09, transparent: true, blending: T.AdditiveBlending, depthWrite: false, envMap: this.szene.environment, envMapIntensity: 0.16 }), 0, 0, D / 2 + 0.03);

    // Rückseite
    const hinten = (geo, mat, x, y, z) => { const m = neu(geo, mat, x, y, -z); m.rotation.y = Math.PI; return m; };
    hinten(flaeche(B - 2 * KANTE + 0.02, H - 2 * KANTE + 0.02, RUND - KANTE), this.ruecken, 0, 0, D / 2 + 0.002);
    const ky = H / 2 - 1.95;
    neu(koerper(6.55, 3.1, 1.15, 0.34, 0.13), this.metall, 0, ky, -D / 2 - 0.1);
    hinten(flaeche(6.31, 2.86, 1.03), this.ruecken, 0, ky, D / 2 + 0.272);
    const dunkel = new T.MeshStandardMaterial({ color: 0x05060a, roughness: 0.1, envMap: this.szene.environment, envMapIntensity: 0.3 });
    const tief = new T.MeshStandardMaterial({ color: 0x141a3a, roughness: 0.05, metalness: 0.5, envMap: this.szene.environment, envMapIntensity: 0.4 });
    for (const [x, y] of [[2.3, 0.72], [2.3, -0.72], [1.0, 0]]) {
      const ring = neu(new T.CylinderGeometry(0.7, 0.72, 0.3, 64, 1), this.metall, x, ky + y, -D / 2 - 0.36);
      ring.rotation.x = Math.PI / 2;
      hinten(new T.CircleGeometry(0.6, 48), dunkel, x, ky + y, D / 2 + 0.515);
      hinten(new T.RingGeometry(0.33, 0.37, 48), fuge, x, ky + y, D / 2 + 0.519);
      hinten(new T.CircleGeometry(0.25, 40), tief, x, ky + y, D / 2 + 0.521);
      hinten(new T.CircleGeometry(0.05, 16), new T.MeshBasicMaterial({ color: 0x9fb4ff }), x + 0.09, ky + y + 0.1, D / 2 + 0.523);
    }
    hinten(new T.CircleGeometry(0.3, 40), new T.MeshStandardMaterial({ color: 0xfff3d6, roughness: 0.5, emissive: 0x332a18 }), -2.4, ky + 0.75, D / 2 + 0.276);
    hinten(new T.CircleGeometry(0.28, 40), dunkel, -2.4, ky - 0.75, D / 2 + 0.276);
    hinten(new T.CircleGeometry(0.06, 16), dunkel, -2.4, ky, D / 2 + 0.276);
    hinten(new T.PlaneGeometry(2.3, 2.3), new T.MeshStandardMaterial({ map: logoBild(), transparent: true, metalness: 1, roughness: 0.16 }), 0, -0.7, D / 2 + 0.008);

    // Tasten, Antennenstreifen und USB-C
    const taste = (x, y, l) => { const m = neu(koerper(0.36, l, 0.17, 0.2, 0.05), this.metall, x, y, 0); m.rotation.y = Math.PI / 2; };
    taste(-B / 2, 4.1, 0.85); taste(-B / 2, 2.55, 1.35); taste(-B / 2, 0.85, 1.35); taste(B / 2, 2.0, 2.2);
    for (const s of [-1, 1]) {
      neu(new T.BoxGeometry(0.02, 0.11, D - 2 * KANTE + 0.1), fuge, s * B / 2, H / 2 - 1.75, 0);
      neu(new T.BoxGeometry(0.02, 0.11, D - 2 * KANTE + 0.1), fuge, s * B / 2, -H / 2 + 1.75, 0);
      for (let i = 0; i < 5; i++) {
        const loch = neu(new T.CircleGeometry(0.07, 16), dunkel, s * (1.15 + i * 0.27), -H / 2 - 0.003, 0);
        loch.rotation.x = Math.PI / 2;
      }
    }
    const usb = neu(flaeche(0.95, 0.32, 0.15), dunkel, 0, -H / 2 - 0.003, 0);
    usb.rotation.x = Math.PI / 2;
  }

  /* Ziehen dreht, loslassen lässt ausschwingen; ein kurzer Tipp meldet die Stelle auf dem Bildschirm. */
  bedienen() {
    const c = this.canvas, z = this.zug;
    let x0 = 0, y0 = 0, weg = 0;
    c.addEventListener('pointerdown', e => {
      weg = 0; x0 = e.clientX; y0 = e.clientY;
      if (!this.treffer(e)) return;
      z.aktiv = true;
      c.setPointerCapture(e.pointerId);
      c.style.cursor = 'grabbing';
    });
    c.addEventListener('pointermove', e => {
      if (!z.aktiv) {
        if (e.pointerType === 'mouse') c.style.cursor = this.treffer(e) ? 'grab' : '';
        return;
      }
      const dx = e.clientX - x0, dy = e.clientY - y0;
      x0 = e.clientX; y0 = e.clientY; weg += Math.abs(dx) + Math.abs(dy);
      z.dreh += dx * 0.011; z.v = dx * 0.011;
      if (e.pointerType === 'mouse') z.kipp = Math.max(-0.5, Math.min(0.5, z.kipp + dy * 0.005));
      this.wecken?.();
    });
    const ende = e => {
      if (!z.aktiv) return;
      z.aktiv = false;
      c.style.cursor = '';
      if (e.type === 'pointerup' && weg < 8) {
        const t = this.treffer(e);
        if (t?.object === this.bildschirm) this.beiTipp?.(t.uv);
      }
      this.wecken?.();
    };
    c.addEventListener('pointerup', ende);
    c.addEventListener('pointercancel', ende);
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      this.zeiger.zx = e.clientX / innerWidth * 2 - 1;
      this.zeiger.zy = e.clientY / innerHeight * 2 - 1;
      this.wecken?.();
    }, { passive: true });
  }

  treffer(e) {
    const r = this.canvas.getBoundingClientRect();
    const strahl = this.strahl ??= new T.Raycaster();
    strahl.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), this.kamera);
    const alle = strahl.intersectObject(this.geraet, true);
    if (!alle.length) return null;
    // Glas und Insel liegen vor dem Bildschirm, der Tipp gilt trotzdem ihm.
    return alle.find(t => t.object === this.bildschirm && t.distance - alle[0].distance < 0.1) || alle[0];
  }

  laden(url) {
    if (!this.texturen.has(url)) {
      const bild = new Image();
      bild.src = url;
      this.texturen.set(url, bild.decode().then(() => this.textur(bild)));
    }
    return this.texturen.get(url);
  }
  textur(quelle) {
    const t = new T.Texture(quelle);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    t.needsUpdate = true;
    this.renderer.initTexture(t);
    return t;
  }
  zeigen(textur) {
    const m = this.bildschirm.material;
    if (m.map === textur || !textur) return;
    const neu = !m.map;
    m.map = textur;
    m.color.set(0xffffff);
    if (neu) m.needsUpdate = true;
  }
  farbe(hex) { this.metall.color.set(hex); this.ruecken.color.set(hex); }

  groesse() {
    const c = this.canvas, b = c.clientWidth, h = c.clientHeight;
    if (!b || !h) return;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.setSize(b, h, false);
    this.kamera.aspect = b / h;
    this.kamera.updateProjectionMatrix();
    // Sichtbare Höhe und Breite in Zentimetern auf Höhe des Telefons.
    this.sichtH = 2 * Math.tan(this.kamera.fov * Math.PI / 360) * this.kamera.position.z;
    this.sichtB = this.sichtH * b / h;
  }

  /* Ein Bild. Rückgabe: Bewegt sich noch etwas von selbst? */
  malen({ x = 0, y = 0, gross = 1, dreh = 0, kipp = 0, roll = 0 }, dt) {
    const z = this.zug, k = 1 - Math.exp(-dt * 5);
    if (!z.aktiv) {
      z.dreh += z.v; z.v *= Math.exp(-dt * 4);
      const ruhe = Math.round(z.dreh / TAU) * TAU;
      if (Math.abs(z.v) < 0.02) z.dreh += (ruhe - z.dreh) * (1 - Math.exp(-dt * 3.5));
      z.kipp += -z.kipp * k;
    }
    const p = this.zeiger;
    p.x += (p.zx - p.x) * k; p.y += (p.zy - p.y) * k;
    this.halter.position.set(x, y, 0);
    this.halter.scale.setScalar(gross);
    this.geraet.rotation.set(kipp + z.kipp + p.y * 0.07, dreh + z.dreh + p.x * 0.16, roll, 'XYZ');
    this.renderer.render(this.szene, this.kamera);
    return z.aktiv || Math.abs(z.v) > 0.001 || Math.abs(z.dreh - Math.round(z.dreh / TAU) * TAU) > 0.002 || Math.abs(p.zx - p.x) + Math.abs(p.zy - p.y) + Math.abs(z.kipp) > 0.004;
  }
}
