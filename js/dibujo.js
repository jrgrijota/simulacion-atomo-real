// ═══════════════════════════════════════════════════════════════════
//  DIBUJOS DE «EL ÁTOMO POR DENTRO»
//  Cada objeto del boceto aprobado (capturas/escena-atomo/boceto.html),
//  pasado a p5 con sus mismas coordenadas, contornos, degradados y brillos.
//  Una sola perspectiva: todo de frente, con la luz desde arriba a la
//  izquierda. Usa las primitivas de js/dibujo-comun.js (forma, R, E, T…).
// ═══════════════════════════════════════════════════════════════════

const INK = '#071a2b';
Object.assign(CF, {
    prot: '#ff6b5e', neut: '#9fb3c4', elec: '#5cc8ff', neutro: '#dfe8f0', iso: '#34e3a8', naranja: '#ffa25a',
    rosa: '#ffb4ac', headBg: '#0e2238', headEdge: '#9fb9cc', chip: '#0f2c45',
    sello: '#a5281b', selloFondo: '#fff6d6', estable: '#1f7a55', radiactivo: '#e8913f',
});
Object.assign(GR, {
    cara:   ['l', [0, 0, 0, 1], [[0, '#f4f9fd'], [1, '#d9e7f3']]],
    canto:  ['l', [0, 0, 1, 1], [[0, '#b7cadb'], [1, '#7f97ad']]],
    cesped: ['l', [0, 0, 1, 0], [[0, '#3f9d5a'], [0.5, '#4fb06a'], [1, '#3f9d5a']]],
    foco:   ['r', [0.5, 0.5, 0.5], [[0, 'rgba(45,119,173,.55)'], [1, 'rgba(45,119,173,0)']]],
    nubeG:  ['r', [0.5, 0.5, 0.5], [[0, 'rgba(92,200,255,.2)'], [0.75, 'rgba(92,200,255,.1)'], [1, 'rgba(92,200,255,0)']]],
    brillo: ['r', [0.5, 0.5, 0.5], [[0, 'rgba(255,216,74,.5)'], [0.7, 'rgba(255,216,74,.22)'], [1, 'rgba(255,216,74,0)']]],
});

// ── Utilidades ─────────────────────────────────────────────────────
function grupo(o, fn) {
    const c = cx2(); c.save();
    if (o.x || o.y) c.translate(o.x || 0, o.y || 0);
    if (o.rot) c.rotate(o.rot * Math.PI / 180);
    if (o.s && o.s !== 1) c.scale(o.s, o.s);
    if (o.op != null) c.globalAlpha *= o.op;
    fn(); c.restore();
}
function TL(x, y, s, o) {
    const ctx = cx2(), ls = o.ls || 0;
    if (ls && 'letterSpacing' in ctx) { ctx.letterSpacing = ls + 'px'; T(x, y, s, o); ctx.letterSpacing = '0px'; }
    else T(x, y, s, o);
}
// Tamaño de letra con el que «s» cabe en «w» (memorizado: se pedía en cada fotograma y mide el texto varias veces)
const _CABER = new Map();
function caber(s, w, o) {
    const k = [s, Math.round(w * 10), o.fs, o.w || '', o.sys ? 1 : 0, o.fija ? 1 : 0, THEME.fun ? 1 : 0, document.fonts ? document.fonts.status : '', esMovil() ? 1 : 0].join('|');
    let fs = _CABER.get(k);
    if (fs !== undefined) return fs;
    fs = o.fs;
    while (fs > 9 && anchoT(s, Object.assign({}, o, { fs })) > w) fs -= 0.5;
    if (_CABER.size > 3000) _CABER.clear();
    _CABER.set(k, fs);
    return fs;
}
function partir(txt, w, o) {
    const pal = pegarUnidades(txt).split(/[ \t\n]+/), out = []; let l = '';
    for (const p of pal) { const pr = l ? l + ' ' + p : p; if (l && anchoT(pr, o) > w) { out.push(l); l = p; } else l = pr; }
    if (l) out.push(l);
    return out;
}
// Números: «5730», «28 000» (espacio fino a partir de 5 cifras), coma decimal
function numES(v, d = 0) {
    const s = i18n.num(v, d), [ent, dec] = s.split(/[.,]/);
    const e = ent.length > 4 ? ent.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : ent;
    return dec ? e + (i18n.lang === 'en' ? '.' : ',') + dec : e;
}
// Dos cifras significativas
function redondo3(v) { if (v <= 0) return 0; const k = Math.pow(10, Math.floor(Math.log10(v)) - 2); return Math.round(v / k) * k; }
function redondo(v) { if (v <= 0) return 0; const k = Math.pow(10, Math.floor(Math.log10(v)) - 1); return Math.round(v / k) * k; }
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = (n) => String(n).split('').map(c => SUP[c] || c).join('');
// Notación científica «1,52 · 10⁻¹⁰»
function cientifica(v, d = 2) {
    const e = Math.floor(Math.log10(v)), m = v / Math.pow(10, e);
    let ms = i18n.num(+m.toFixed(d), d).replace(/[.,]?0+$/, '');
    return ms + ' · 10' + sup(e).replace('⁻', '⁻');
}

// ── Piezas de interfaz dibujadas ───────────────────────────────────
function card(x, y, w, h, r = 24, fill) {
    if (THEME.fun) forma(R(x + 4, y + 5, w, h, r), { f: INK, op: 0.55 });
    forma(R(x, y, w, h, r), { f: fill || THEME.cardBg, s: THEME.cardEdge, sw: 1.5 });
}
function chispaB(x, y, r, col = CF.cam) {
    let p = '';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8, rr = i % 2 ? r * 0.42 : r; p += `${i ? 'L' : 'M'}${x + Math.cos(a) * rr} ${y + Math.sin(a) * rr}`; }
    forma(p + 'Z', { f: col, s: INK, sw: 1.8, lj: 'round' });
}
function pildoraTxt(cx, cy, txt, o = {}) {
    const fs = o.fs || 14, w = anchoT(txt, { fs, w: o.w || 600, sys: o.sys }) + (o.pad || 18), h = o.h || fs + 10;
    forma(R(cx - w / 2, cy - h / 2, w, h, h / 2), { f: o.f || CF.chip, fo: o.fo == null ? 1 : o.fo, s: o.s || THEME.border, sw: o.sw || 1.3 });
    T(cx, cy + fs * 0.36, txt, { fs, w: o.w || 600, a: 'middle', c: o.c || THEME.textDim, sys: o.sys });
    return w;
}
function selloEsc(x, y, t, sub, m, t0, o = {}) {
    const w = o.w || (m ? 260 : 310), h = o.h || (m ? 68 : 80);
    grupo({ x: x + w / 2, y: y + h / 2, rot: o.rot == null ? -5 : o.rot, s: salto(t0) }, () => {
        grupo({ x: -w / 2, y: -h / 2 }, () => {
            forma(R(3, 4, w, h, 10), { f: INK, op: 0.35 });
            forma(R(0, 0, w, h, 10), { f: CF.selloFondo, s: CF.sello, sw: 3.5 });
            forma(R(5, 5, w - 10, h - 10, 7), { s: CF.sello, sw: 1.2 });
            const yT = h * (m ? 31 / 68 : 37 / 80), yS = h * (m ? 53 / 68 : 62 / 80);
            TL(w / 2, yT, t, { fs: caber(t, w - 24, { fs: m ? 20 : 24, w: 700 }), w: 700, a: 'middle', c: CF.sello, ls: 1.5 });
            T(w / 2, yS, sub, { fs: caber(sub, w - 22, { fs: m ? 13 : 15, w: 600 }), w: 600, a: 'middle', c: CF.sello });
        });
    });
}

// ── Partículas (esferas con degradado), guardadas como imágenes ─────
const GRAD_PART = {
    p: ['#ffc2b8', '#ff6b5e', '#b8362c'], n: ['#eef4f9', '#9fb3c4', '#5e7385'], e: ['#e3f6ff', '#5cc8ff', '#1f7fb8'],
};
const SPRITES = {};
let N_SPRITES = 0;
function sprite(tipo, r, borde = INK, bw = 1.6, brillo = true) {
    const k = `${tipo}|${r.toFixed(2)}|${borde}|${bw}|${brillo}|${pixelDensity()}`;
    if (SPRITES[k]) return SPRITES[k];
    if (++N_SPRITES > 400) { for (const x in SPRITES) delete SPRITES[x]; N_SPRITES = 1; }   // el radio cambia a cada paso del zoom: que no crezca sin fin
    const d = Math.max(2, pixelDensity()), pad = bw + 2, tam = Math.ceil((r + pad) * 2 * d);
    const c = document.createElement('canvas'); c.width = c.height = tam;
    const g = c.getContext('2d'); g.scale(d, d);
    const m = r + pad, [c0, c1, c2] = GRAD_PART[tipo];
    const gr = g.createRadialGradient(m - r * 0.3, m - r * 0.4, 0, m - r * 0.3, m - r * 0.4, r * 1.6);
    gr.addColorStop(0, c0); gr.addColorStop(0.45, c1); gr.addColorStop(1, c2);
    g.beginPath(); g.arc(m, m, r, 0, Math.PI * 2); g.fillStyle = gr; g.fill();
    if (bw) { g.lineWidth = bw; g.strokeStyle = borde; g.stroke(); }
    if (brillo && r > 4) { g.beginPath(); g.ellipse(m - r * 0.3, m - r * 0.35, r * 0.32, r * 0.2, 0, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,.45)'; g.fill(); }
    return (SPRITES[k] = { c, m });
}
function particula(tipo, x, y, r, o = {}) {
    const s = sprite(tipo, r, o.borde || INK, o.bw == null ? 1.6 : o.bw, o.brillo !== false), ctx = cx2();
    const a0 = ctx.globalAlpha; if (o.op != null) ctx.globalAlpha = a0 * o.op;
    ctx.drawImage(s.c, x - s.m, y - s.m, s.m * 2, s.m * 2);
    ctx.globalAlpha = a0;
}
function esferaContador(x, y, r, tipo) {
    forma(E(x + 1.2, y + 1.8, r, r), { f: INK, op: 0.55 });
    particula(tipo, x, y, r, { bw: 2.2 });
}

// ── Columna 1: casilla, notación y contadores ──────────────────────
function casillaD(x, y, s, Z, sim, nom, brillo, estrella) {
    const w = 200 * s, h = 206 * s, d = 9 * s;
    if (THEME.fun) forma(E(x + w / 2, y + h / 2, w * 0.85, h * 0.8), { f: 'g:foco', bb: [x + w / 2 - w * 0.85, y + h / 2 - h * 0.8, w * 1.7, h * 1.6] });
    if (brillo) forma(R(x - 22 * s, y - 22 * s, w + 44 * s, h + 44 * s, 40 * s), { f: 'g:brillo', bb: [x - 22 * s, y - 22 * s, w + 44 * s, h + 44 * s], op: brillo });
    forma(R(x + d, y + d, w, h, 20 * s), { f: 'g:canto', bb: [x + d, y + d, w, h], s: INK, sw: 4 * s });
    forma(R(x, y, w, h, 20 * s), { f: 'g:cara', bb: [x, y, w, h], s: INK, sw: 4 * s });
    forma(`M${x + 14 * s} ${y + 30 * s} Q${x + 14 * s} ${y + 12 * s} ${x + 34 * s} ${y + 12 * s} H${x + w - 50 * s}`, { s: '#fff', sw: 5 * s, lc: 'round', op: 0.85 });
    T(x + 18 * s, y + 44 * s, String(Z), { fs: 30 * s, w: 700, c: '#1d3a55' });
    const fsS = caber(sim, w - 30 * s, { fs: 104 * s, w: 700 });
    T(x + w / 2, y + 138 * s, sim, { fs: fsS, w: 700, a: 'middle', c: '#10263b' });
    T(x + w / 2, y + 182 * s, nom, { fs: caber(nom, w - 24 * s, { fs: 22 * s, w: 600 }), w: 600, a: 'middle', c: '#2b4a66' });
    if (estrella) { forma(estrellaP(x + w - 24 * s, y + 26 * s, 12 * s, 5.2 * s), { f: CF.cam, s: INK, sw: 1.6 * s, lj: 'round' }); }
}
function estrellaP(x, y, r1, r2) {
    let p = '';
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? r2 : r1; p += `${i ? 'L' : 'M'}${x + Math.cos(a) * r} ${y + Math.sin(a) * r}`; }
    return p + 'Z';
}
// Notación A, Z, símbolo y carga. x = borde izquierdo de la zona
function notacionD(x, y, A, Z, sim, carga, nueva, s = 1) {
    const sx = x + 70 * s, fsS = (sim.length > 1 ? 58 : 64) * s, wS = anchoT(sim, { fs: fsS, w: 700 });
    const mut = THEME.textDim, txt = THEME.text;
    T(sx, y + 64 * s, sim, { fs: fsS, w: 700, c: txt });
    T(sx - 6 * s, y + 18 * s, String(A), { fs: 28 * s, w: 700, a: 'end', c: txt });
    T(sx - 6 * s, y + 70 * s, String(Z), { fs: 28 * s, w: 700, a: 'end', c: nueva ? THEME.change : txt });
    const claro = !['pizarra', 'contraste'].includes(temaActual());
    if (carga) T(sx + wS + 6 * s, y + 18 * s, carga, { fs: 28 * s, w: 700, c: carga.includes('+') ? (claro ? '#c2364a' : CF.prot) : (claro ? '#0369a1' : CF.elec) });
    else forma(R(sx + wS + 6 * s, y - 4 * s, 26 * s, 24 * s, 6 * s), { s: mut, sw: 1.5, dash: [4, 4], op: 0.6 });
    const fsR = 13 * s;
    T(x, y - 30 * s, i18n.t('A · másico'), { fs: fsR, c: mut, sys: true });
    linea(`M${x + 20 * s} ${y - 24 * s} L${sx - 26 * s} ${y - 2 * s}`, mut, 1.3, 0.7);
    T(x, y + 104 * s, i18n.t('Z · atómico'), { fs: fsR, c: nueva ? THEME.change : mut, sys: true, w: nueva ? 700 : 500 });
    linea(`M${x + 20 * s} ${y + 90 * s} L${sx - 26 * s} ${y + 74 * s}`, nueva ? THEME.change : mut, 1.3, 0.8);
    if (s < 1) {   // en el móvil la etiqueta no puede salirse de la tarjeta (el símbolo de los elementos anchos, como Au, llega muy a la derecha)
        const tC = i18n.t('carga'), xC = Math.min(sx + wS + 6 * s, (LAY && LAY.m ? LAY.c1card.w - 10 : 1e9) - anchoT(tC, { fs: fsR, sys: true }));
        T(xC, y - 12 * s, tC, { fs: fsR, c: mut, sys: true });
    }
    else T(sx + wS + (carga ? anchoT(carga, { fs: 28 * s, w: 700 }) + 14 : 36) * s, y + 14 * s, i18n.t('carga'), { fs: fsR, c: mut, sys: true });
}
function contadorD(x, y, w, tipo, nom, sub, val, act, s = 1) {
    esferaContador(x + 18 * s, y, 15 * s, tipo);
    T(x + 44 * s, y - 2 * s, nom, { fs: 19 * s, w: 600 });
    T(x + 44 * s, y + 17 * s, sub, { fs: caber(sub, w - 220 * s, { fs: 12.5 * s, sys: true }), c: THEME.textDim, sys: true });
    const bx = x + w - 170 * s;
    forma(R(bx, y - 22 * s, 62 * s, 44 * s, 10 * s), { f: CF.headBg, s: act ? CF.cam : CF.headEdge, sw: act ? 3 : 2 });
    T(bx + 31 * s, y + 10 * s, String(val), { fs: caber(String(val), 56 * s, { fs: 28 * s, w: 700 }), w: 700, a: 'middle', c: '#fff' });
}

// ── Columna 2: el modelo ───────────────────────────────────────────
function marcoAbrir(cx, cy, r) {
    forma(E(cx + 4, cy + 5, r + 5, r + 5), { f: INK, op: 0.55 });
    forma(E(cx, cy, r, r), { f: THEME.modelBg });
    const ctx = cx2(); ctx.save(); ctx.clip(new Path2D(E(cx, cy, r, r)));
}
function marcoCerrar(cx, cy, r, rotulo, fsR = 16) {
    cx2().restore();
    forma(E(cx, cy, r, r), { s: INK, sw: 9 });
    forma(E(cx, cy, r + 7, r + 7), { s: CF.cyan, sw: 2, dash: [7, 6], op: 0.8 });
    if (rotulo) {
        const w = anchoT(rotulo, { fs: fsR, w: 600 }) + 36;
        forma(R(cx - w / 2, cy + r - 16, w, 32, 16), { f: CF.chip, s: CF.cyan, sw: 2 });
        T(cx, cy + r + 5.5, rotulo, { fs: fsR, w: 600, a: 'middle', c: '#eef7ff' });
    }
}
// Nube de una capa: anillo difuso (degradado radial, sin bordes nítidos)
function anilloNube(cx, cy, r0, r1, op = 1) {
    const ctx = cx2();
    if (r0 <= 0) {   // capa K a escala real: la nube llega hasta el núcleo
        const b0 = r1 * 1.3, g0 = ctx.createRadialGradient(cx, cy, 0, cx, cy, b0);
        g0.addColorStop(0, `rgba(92,200,255,${0.2 * op})`); g0.addColorStop(0.55, `rgba(92,200,255,${0.11 * op})`); g0.addColorStop(1, 'rgba(92,200,255,0)');
        ctx.fillStyle = g0; ctx.beginPath(); ctx.arc(cx, cy, Math.min(b0, 4000), 0, Math.PI * 2); ctx.fill();
        return;
    }
    const w = r1 - r0, a = Math.max(0, r0 - w * 0.45), b = r1 + w * 0.45;
    if (b <= 0.5) return;
    const g = ctx.createRadialGradient(cx, cy, a, cx, cy, b);
    const m = (r0 + r1) / 2, fm = (m - a) / (b - a);
    g.addColorStop(0, 'rgba(92,200,255,0)'); g.addColorStop(Math.max(0.01, fm * 0.55), `rgba(92,200,255,${0.07 * op})`);
    g.addColorStop(fm, `rgba(92,200,255,${0.17 * op})`); g.addColorStop(Math.min(0.99, fm + (1 - fm) * 0.45), `rgba(92,200,255,${0.07 * op})`);
    g.addColorStop(1, 'rgba(92,200,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, b, 0, Math.PI * 2); ctx.fill();
}
// Núcleo compacto: nucleones en espiral (sin huecos), con una vibración leve
function nucleoD(cx, cy, tipos, rn, marca, t) {
    const pts = [], A = tipos.length, vib = MOV_REDUCIDO ? 0 : Math.min(0.9, rn * 0.08);
    for (let i = 0; i < A; i++) {
        const a = i * 2.39996, rr = rn * 0.92 * Math.sqrt(i + 0.35);
        pts.push([cx + rr * Math.cos(a) + vib * Math.sin(t * 0.011 + i * 1.7), cy + rr * Math.sin(a) + vib * Math.cos(t * 0.013 + i * 2.3), tipos[i], i === marca]);
    }
    const R0 = rn * 0.92 * Math.sqrt(A) + rn;
    if (A) forma(E(cx + 2, cy + 3, R0, R0), { f: INK, op: temaActual() === 'pizarra' || temaActual() === 'contraste' ? 0.5 : 0.14 });
    pts.sort((a, b) => (a[1] + a[0] * 0.3) - (b[1] + b[0] * 0.3));
    pts.forEach(([x, y, g, nv]) => {
        particula(g, x, y, rn, { bw: rn > 5 ? 1.6 : 1 });
        if (nv) forma(E(x, y, rn + 5, rn + 5), { s: CF.cam, sw: 2.2, dash: [4, 3] });
    });
    return R0;
}
const radioNucleoDib = (A, rn) => A ? rn * 0.92 * Math.sqrt(A) + rn : 0;

// Mapa de núcleos (neutrones frente a protones)
function colorNuc(t) { return t === 'estable' ? CF.estable : t === 'radiactivo' ? CF.radiactivo : null; }
function mapaD(x, y, o) {
    // o = { z0, z1, n0, n1, c, p, n, desde, modo, grande, w, h }
    const { z0, z1, n0, n1, c } = o, gx = x + (o.grande ? 64 : 30), gy = y + (o.grande ? 16 : 8);
    const ww = (z1 - z0 + 1) * c, hh = (n1 - n0 + 1) * c;
    forma(R(x, y, o.w, o.h, 10), { f: THEME.paper, s: INK, sw: 2 });
    const ink = THEME.paperInk;
    if (o.grande) {   // cuadrícula suave y diagonal N = Z
        for (let z = z0; z <= z1 + 1; z++) linea(`M${gx + (z - z0) * c} ${gy}V${gy + hh}`, THEME.paperGrid, 1, 0.8);
        for (let n = n0; n <= n1 + 1; n++) linea(`M${gx} ${gy + (n1 - n + 1) * c}H${gx + ww}`, THEME.paperGrid, 1, 0.8);
    }
    for (let z = Math.max(1, z0); z <= z1; z++) {
        const sd = z > Z_DATOS || !Z_CON_DATOS(z);
        for (let n = n0; n <= n1; n++) {
            const cx = gx + (z - z0) * c, cy = gy + (n1 - n) * c;
            if (sd) { forma(R(cx + 1, cy + 1, c - 2, c - 2, 2), { f: '#9fb0c0', op: 0.18 }); continue; }
            const col = colorNuc(tipoNucleo(z, n));
            if (col) forma(R(cx + 1, cy + 1, c - 2, c - 2, Math.min(3, c * 0.2)), { f: col });
        }
    }
    if (o.grande) {   // N = Z
        const a = Math.max(z0, n0), b = Math.min(z1, n1) + 1;
        if (b > a) { linea(`M${gx + (a - z0) * c} ${gy + (n1 - a + 1) * c} L${gx + (b - z0) * c} ${gy + (n1 - b + 1) * c}`, ink, 1.4, 0.55); }
        if (b > a) T(gx + (b - z0) * c - 4, gy + (n1 - b + 1) * c - 6, 'N = Z', { fs: 13, w: 600, a: 'end', c: ink, sys: true, op: 0.8 });
    }
    linea(`M${gx - 2} ${gy} V${gy + hh + 2} H${gx + ww}`, ink, 1.6);
    const P = (z, n) => [gx + (z - z0) * c + c / 2, gy + (n1 - n) * c + c / 2];
    const fsE = o.grande ? 13 : 11;
    if (o.grande) {
        for (let z = z0; z <= z1; z++) if (z >= 1 && z <= Z_DATOS && (z % 2 === 0 || c >= 26)) {
            T(P(z, n0)[0], gy + hh + 16, String(z), { fs: 12, a: 'middle', c: ink, sys: true });
            T(P(z, n0)[0], gy + hh + 31, elem(z).sim, { fs: 12, w: 700, a: 'middle', c: ink, sys: true });
        }
        for (let n = n0; n <= n1; n++) if (n % 2 === 0) T(gx - 8, P(z0, n)[1] + 4, String(n), { fs: 12, a: 'end', c: ink, sys: true });
        T(gx + ww / 2, y + o.h - 9, i18n.t('protones (Z) →'), { fs: 14, w: 600, c: ink, a: 'middle', sys: true });
        grupo({ x: x + 16, y: gy + hh / 2, rot: -90 }, () => T(0, 0, i18n.t('neutrones (N) →'), { fs: 14, w: 600, c: ink, a: 'middle', sys: true }));
    } else {
        // mapa en miniatura (se amplía con ⤢): sus ejes no se agrandan
        T(gx + ww / 2, y + o.h - 4, i18n.t('protones (Z) →'), { fs: fsE, c: ink, a: 'middle', sys: true, fija: true });
        grupo({ x: x + 12, y: gy + hh / 2, rot: -90 }, () => T(0, 0, i18n.t('neutrones (N) →'), { fs: fsE, c: ink, a: 'middle', sys: true, fija: true }));
    }
    const dentro = (z, n) => z >= z0 && z <= z1 && n >= n0 && n <= n1;
    if (o.desde && dentro(o.desde[0], o.desde[1])) {
        const [ax, ay] = P(o.desde[0], o.desde[1]), [bx, by] = P(o.p, o.n);
        forma(R(ax - c / 2 - 1, ay - c / 2 - 1, c + 2, c + 2, 3), { s: ink, sw: 1.6, dash: [3, 2] });
        flechaMapa(ax, ay, bx, by, CF.sello, o.grande ? 3 : 2.4, o.grande ? 10 : 6);
    }
    if (dentro(o.p, o.n)) {
        const [px, py] = P(o.p, o.n), e = o.grande ? 3 : 2;
        forma(R(px - c / 2 - e, py - c / 2 - e, c + 2 * e, c + 2 * e, 3), { s: CF.cyan, sw: 3 });
        forma(R(px - c / 2 - e - 2, py - c / 2 - e - 2, c + 2 * e + 4, c + 2 * e + 4, 4), { s: INK, sw: 1.4 });
    }
    return { gx, gy, ww, hh };
}
function flechaMapa(x1, y1, x2, y2, col, w, hd) {
    const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1);
    if (L < 2) return;
    const xe = x2 - Math.cos(a) * hd * 0.6, ye = y2 - Math.sin(a) * hd * 0.6;
    linea(`M${x1} ${y1} L${xe} ${ye}`, col, w, 1, 'round');
    forma(`M${x2} ${y2} L${x2 - Math.cos(a - 0.45) * hd} ${y2 - Math.sin(a - 0.45) * hd} L${x2 - Math.cos(a + 0.45) * hd} ${y2 - Math.sin(a + 0.45) * hd} Z`, { f: col });
}
function leyendaMapa(lx, ly, desde, modo, fs = 13) {
    T(lx, ly, i18n.t('Mapa de núcleos'), { fs: fs + 2, w: 600 });
    [[CF.estable, 'estable'], [CF.radiactivo, 'radiactivo'], [null, 'no existe']].forEach(([f, t], i) => {
        const yy = ly + 22 + i * 21;
        forma(R(lx, yy - 10, 12, 12, 2), { f: f || THEME.paper, s: INK, sw: 1.2 });
        T(lx + 20, yy + 1, i18n.t(t), { fs, c: THEME.textDim, sys: true });
    });
    forma(R(lx - 1, ly + 76, 14, 14, 3), { s: CF.cyan, sw: 3 });
    T(lx + 20, ly + 88, i18n.t('tu núcleo'), { fs, c: THEME.textDim, sys: true });
    if (desde && modo) T(lx, ly + 110, { 'b-': 'β⁻: N − 1, Z + 1', 'b+': 'β⁺: Z − 1, N + 1', ce: i18n.t('captura: Z − 1, N + 1'), a: 'α: Z − 2, N − 2' }[modo], { fs, w: 700, c: ['pizarra', 'contraste'].includes(temaActual()) ? CF.rosa : CF.sello, sys: true });
}

// ── Vista a escala: campo de fútbol con el átomo y la canica ───────
function campoD(px, gy, iw, gh, metros) {
    const cxm = px + iw / 2, cym = gy + gh / 2, ra = gh / 2 - 8;
    const fw = Math.min(iw * 0.5, ra * 2 * 105 / metros), fh = fw * 68 / 105;
    forma(R(px, gy, iw, gh, 14), { f: '#2f6e45', s: INK, sw: 2.5 });
    forma(E(cxm, cym, ra, ra), { f: CF.elec, op: 0.2 });
    forma(E(cxm, cym, ra, ra), { s: '#bfe9ff', sw: 2, dash: [6, 5] });
    const fx = cxm - fw / 2, fy = cym - fh / 2, lc = '#e9f7ee';
    forma(R(fx, fy, fw, fh, 0), { f: 'g:cesped', bb: [fx, fy, fw, fh], s: lc, sw: 1.5 });
    linea(`M${cxm} ${fy} V${fy + fh}`, lc, 1.1);
    forma(E(cxm, cym, fh * 0.17, fh * 0.17), { s: lc, sw: 1.1 });
    forma(R(fx, cym - fh * 0.22, fw * 0.13, fh * 0.44, 0), { s: lc, sw: 1.1 });
    forma(R(fx + fw * 0.87, cym - fh * 0.22, fw * 0.13, fh * 0.44, 0), { s: lc, sw: 1.1 });
    forma(E(cxm, cym, 2.6, 2.6), { f: '#ffe08a', s: INK, sw: 1.1 });
    forma(E(cxm, cym, 9, 9), { s: CF.cam, sw: 2 });
    T(px + 12, gy + 24, i18n.t('átomo'), { fs: 14, w: 700, c: '#fff', sys: true });
    T(px + 12, gy + 42, numES(metros) + ' m', { fs: 14, c: '#dff3e6', sys: true });
    T(px + iw - 12, gy + 24, i18n.t('campo de fútbol'), { fs: 13, w: 600, a: 'end', c: '#fff', sys: true });
    T(px + iw - 12, gy + 42, '105 m', { fs: 13, a: 'end', c: '#dff3e6', sys: true });
    T(px + iw - 12, gy + gh - 12, i18n.t('núcleo: canica de 1 cm'), { fs: 13.5, w: 700, a: 'end', c: CF.cam, sys: true });
}

// ── Partícula que sale del núcleo (desintegración) ─────────────────
function emitidaD(tipo, x, y, x0, y0, rn) {
    const col = CF.rosa;
    linea(`M${x0} ${y0} L${x} ${y}`, col, 3, 0.9, 'round');
    cx2().setLineDash([]);
    if (tipo === 'a') {
        const r = Math.max(5, rn * 0.9);
        [[-0.5, -0.5, 'p'], [0.5, -0.4, 'n'], [-0.4, 0.5, 'n'], [0.5, 0.5, 'p']].forEach(([dx, dy, t]) => particula(t, x + dx * r * 1.1, y + dy * r * 1.1, r, { borde: INK }));
        forma(E(x, y, r * 2.1, r * 2.1), { s: col, sw: 2.2 });
    } else {
        particula('e', x, y, 7.5, { borde: col, bw: 2.6 });
        if (tipo === 'b+') T(x, y + 4.5, '+', { fs: 13, w: 700, a: 'middle', c: INK });
    }
}
