// ═══════════════════════════════════════════════════════════════════
//  ESCENA «EL ÁTOMO POR DENTRO» (plantilla v1.1)
//  Construir un átomo con protones, neutrones y electrones: el elemento,
//  el ion, el isótopo y, si el núcleo es radiactivo, su desintegración.
//  La vista «A escala real» viaja por aumentos hasta el núcleo.
//  Común: js/escena-comun.js, arranque-comun.js, dibujo-comun.js, retos-comun.js.
//  Datos: js/datos.js. Dibujos del boceto: js/dibujo.js.
// ═══════════════════════════════════════════════════════════════════
let CV_W = 1330, CV_H = 680;
let ESC_MOVIL = null;
let LAY = null;

const TEMA_PROPIO = {
    pizarra: { panelBg: '#0f2c45' }, dia: { panelBg: '#f7fbff' }, marca: { panelBg: '#ffffff' }, contraste: { panelBg: '#000000' },
};
const AUMENTOS = [1, 10, 100, 1000, 10000];
const SEMIVIDA_REAL = 2.5;           // s reales en los que, de media, se desintegra la mitad (tiempo acelerado)

const S = {
    p: 6, n: 6, e: 6, tipos: [], marca: -1,
    vista: 'ampliado', modo: 'orbitas', aumento: 1, zoomLog: 0,
    ultimo: null,                    // última partícula cambiada: 'p', 'n', 'e', 'tabla', 'des'
    evento: null,                    // { tipo: 'elemento' | 'des', t0, … } hasta el siguiente cambio
    sello: null,                     // { t, sub, t0 }
    desde: null,                     // [Z, N] antes del último cambio de elemento
    vistos: new Set([6]),
    origen: 'tabla',                 // el elemento salió de la tabla o se construyó (+/− o desintegración)
    reloj: null,                     // { t0, tObj, pausa, acum, sim } mientras se espera
    emision: null,                   // { tipo, t0, ang }
    el: [],                          // electrones: { capa, ang, fr, t0, sig }
    zoomMapa: false, tag: '', tagT0: 0,
};

// ═════════ RETÍCULA ═════════
function calcularEscena() {
    const movil = esMovil(), cambia = movil !== ESC_MOVIL;
    ESC_MOVIL = movil;
    LAY = movil ? {
        W: 370, H: 1640, m: true, c1card: { x: 0, y: 0, w: 370, h: 470 }, c1: { x: 11.5, y: 6, s: 0.885 },
        mod: { x: 0, y: 976, w: 370, h: 470, cx: 185, cy: 1152, r: 158 }, panel: { x: 0, y: 488, w: 370, h: 470 },
        tabla: { x: 0, y: 1464, w: 370, h: 140 },
    } : {
        W: 1330, H: 680, m: false, card: { x: 0, y: 0, w: 1330, h: 540 }, c1: { x: 22, y: 0, s: 1 },
        mod: { cx: 662, cy: 232, r: 182 }, panel: { x: 902, y: 24, w: 400, h: 492 }, tabla: { x: 0, y: 552, w: 1330, h: 128 },
    };
    CV_W = LAY.W; CV_H = LAY.H;
    colocarMandos();
    return cambia;
}
// Contadores: posiciones de los botones − y + (unidades del lienzo)
function filasContador() {
    const c = LAY.c1, s = c.s;
    return [314, 390, 466].map((yy) => {
        const bx = c.x + s * (400 - 170), y = c.y + s * yy;
        return { menos: { x: bx + s * 74, y: y - s * 20, w: s * 44 }, mas: { x: bx + s * 126, y: y - s * 20, w: s * 44 } };
    });
}
function zonaMapa() {   // dónde va el mapa pequeño, dentro del panel
    const P = LAY.panel, m = LAY.m;
    return { x: P.x + (m ? 20 : 26), y: S._yMapa || P.y + 280, w: 144, h: 116 };
}
function zonaZoom() { return LAY.m ? { x: 0, y: LAY.mod.y, w: 370, h: LAY.mod.h } : { x: 452, y: 12, w: 866, h: 516 }; }
function colocarMandos() {
    if (!LAY) return;
    const m = LAY.m, M = LAY.mod, fil = filasContador();
    ['p', 'n', 'e'].forEach((k, i) => {
        colocarSobreLienzo($('menos-' + k), fil[i].menos, CV_W, CV_H);
        colocarSobreLienzo($('mas-' + k), fil[i].mas, CV_W, CV_H);
    });
    const yV = m ? M.y + 412 : 486, yA = m ? M.y + 364 : 440;
    colocarSobreLienzo($('carril-vista'), { x: M.cx - (m ? 162 : 170), y: yV, w: m ? 324 : 340 }, CV_W, CV_H);
    colocarSobreLienzo($('carril-aumento'), { x: M.cx - (m ? 92 : 110), y: yA, w: m ? 254 : 282 }, CV_W, CV_H);
    colocarSobreLienzo($('btn-esperar'), { x: M.cx + (m ? 66 : 112), y: m ? M.y + 360 : 434, w: m ? 96 : 96 }, CV_W, CV_H);
    const T0 = LAY.tabla;
    colocarSobreLienzo($('tabla'), { x: T0.x, y: T0.y, w: T0.w }, CV_W, CV_H);
    colocarZoom();
}
function colocarZoom() {
    const b = $('zoom-mapa'), c = $('zoom-cerrar'); if (!b || !LAY) return;
    const Z = zonaMapa();
    colocarSobreLienzo(b, { x: Z.x + Z.w - 34, y: Z.y + 5, w: 28 }, CV_W, CV_H);
    b.setAttribute('aria-pressed', String(S.zoomMapa));
    const Zz = zonaZoom();
    colocarSobreLienzo(c, { x: Zz.x + Zz.w - 46, y: Zz.y + 10, w: 34 }, CV_W, CV_H);
    c.hidden = !S.zoomMapa;
    b.hidden = S.vista === 'escala' || S.zoomMapa;
    document.body.classList.toggle('mapa-ampliado', S.zoomMapa);
}

// ═════════ ESTADO DEL ÁTOMO ═════════
const nucActual = () => nucleo(S.p, S.n);
const oscuro = () => ['pizarra', 'contraste'].includes(temaActual());
const nombre = (Z) => i18n.t(elem(Z).nom);
const nombreMin = (Z) => nombre(Z).toLowerCase();
const isotopo = (Z, A) => `${nombreMin(Z)}-${A}`;
const pl = (k, uno, varios) => `${k} ${k === 1 ? i18n.t(uno) : i18n.t(varios)}`;
function cargaTxt(q) { return q === 0 ? '' : (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '−'); }
function ionTxt(p, q) { return elem(p).sim + sup(Math.abs(q) > 1 ? Math.abs(q) : '').replace(/^$/, '') + (q > 0 ? '⁺' : '⁻'); }
const maxN = (p) => Math.min(160, Math.round(p * 1.7) + 8);
const maxE = (p) => p + 4;

function mezclar(arr) { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }
function nucleonesNuevos(p, n) { return mezclar(Array(p).fill('p').concat(Array(n).fill('n'))); }
function quitarUltimo(tipo) { const i = S.tipos.lastIndexOf(tipo); if (i >= 0) S.tipos.splice(i, 1); }

// Electrones: cada uno en su capa, en un sitio al azar que cambia cada poco (sin trayectorias)
function sitioNuevo(ahora) { return { ang: Math.random() * Math.PI * 2, fr: Math.random(), t0: ahora, sig: ahora + (MOV_REDUCIDO ? 1e12 : 900 + Math.random() * 1700) }; }
function rehacerElectrones() {
    const capas = capasDe(S.p, S.e), ahora = millis(), nuevo = [];
    capas.forEach((k, ci) => {
        const ya = S.el.filter(x => x.capa === ci);
        for (let i = 0; i < k; i++) nuevo.push(ya[i] || Object.assign({ capa: ci }, sitioNuevo(ahora)));
    });
    // repartir en ángulo los de cada capa (que no se amontonen)
    capas.forEach((k, ci) => { const de = nuevo.filter(x => x.capa === ci); de.forEach((x, i) => { if (x.t0 === ahora) x.ang = (i / k) * Math.PI * 2 + Math.random() * 1.2; }); });
    S.el = nuevo;
}

function cambiar(tipo, d) {
    if (S.reloj) pararReloj();
    const antes = { p: S.p, n: S.n, e: S.e };
    if (tipo === 'p') {
        const p = S.p + d; if (p < 1 || (d > 0 && p > Z_MAX)) return;   // del neptunio y el plutonio se puede bajar
        S.p = p;
        if (d > 0) { S.tipos.push('p'); S.marca = S.tipos.length - 1; } else { quitarUltimo('p'); S.marca = -1; }
        S.desde = [antes.p, antes.n]; S.origen = 'construido';
        S.evento = { tipo: 'elemento', t0: millis(), de: antes.p };
        if (!S.vistos.has(p)) {
            S.vistos.add(p);
            S.sello = { t: i18n.t('¡OTRO ELEMENTO!'), sub: i18n.t('{a} → {b} protones: {nom}', { a: antes.p, b: p, nom: nombreMin(p) }), t0: millis() };
        } else S.sello = null;
    } else if (tipo === 'n') {
        const n = S.n + d; if (n < 0 || n > maxN(S.p)) return;
        S.n = n;
        if (d > 0) { S.tipos.push('n'); S.marca = S.tipos.length - 1; } else { quitarUltimo('n'); S.marca = -1; }
        S.evento = null; S.sello = null;
    } else {
        const e = S.e + d; if (e < 0 || e > maxE(S.p)) return;
        S.e = e; S.marca = -1; S.evento = S.evento && S.evento.tipo === 'elemento' ? S.evento : null;
        if (S.evento) S.evento.soloE = true;
        S.sello = S.evento ? S.sello : null;
    }
    S.ultimo = tipo; S.emision = null;
    rehacerElectrones();
    alCambiar();
}
function construir(p, n, e, origen = 'tabla') {
    if (S.reloj) pararReloj();
    S.p = Math.max(1, Math.min(Z_DATOS, p)); S.n = Math.max(0, Math.min(maxN(S.p), n)); S.e = Math.max(0, Math.min(maxE(S.p), e));
    S.tipos = nucleonesNuevos(S.p, S.n); S.marca = -1;
    S.evento = null; S.sello = null; S.desde = null; S.emision = null; S.origen = origen; S.ultimo = 'tabla';
    S.vistos.add(S.p);
    S.el = []; rehacerElectrones();
    alCambiar();
}
function reiniciar() {
    S.vista = 'ampliado'; S.modo = 'orbitas'; S.aumento = 1; S.zoomLog = 0; S.zoomMapa = false; S._niSeVe = 0;
    S.vistos = new Set([6]);
    construir(6, 6, 6);
    marcarVista(); colocarZoom();
    anunciar({ tag: 'reinicio-' + Date.now(), txt: i18n.t('Vuelta al principio: átomo de carbono-12 neutro.') });
}

// ═════════ DESINTEGRACIÓN (reloj «Esperar») ═════════
// «Esperar» solo si todos los modos de desintegración llevan a un elemento con datos
// (guarda: así nunca se intenta dibujar un Z sin datos)
function destinoEnEscena(nu) {
    return nu.modos.every(([m]) => { const z = S.p + (m === 'b-' ? 1 : m === 'a' ? -2 : -1); return z >= 1 && z <= Z_DATOS && Z_CON_DATOS(z); });
}
function puedeEsperar() { const nu = nucActual(); return S.vista === 'ampliado' && nu.tipo === 'radiactivo' && !!nu.semivida && !!nu.modos && destinoEnEscena(nu); }
function alternarReloj() {
    if (!puedeEsperar()) return;
    if (!S.reloj) {
        const u = Math.random() || 1e-9;
        S.reloj = { tObj: -Math.log(u) * SEMIVIDA_REAL / Math.LN2, acum: 0, t0: millis(), pausa: false };
        S.evento = null; S.sello = null; S.emision = null; S.desde = null;
    } else if (S.reloj.pausa) { S.reloj.pausa = false; S.reloj.t0 = millis(); }
    else { S.reloj.acum += (millis() - S.reloj.t0) / 1000; S.reloj.pausa = true; }
    actualizarBotones();
}
function pararReloj() { S.reloj = null; actualizarBotones(); }
function tReloj() { const r = S.reloj; if (!r) return 0; return r.acum + (r.pausa ? 0 : (millis() - r.t0) / 1000); }
function avanzarReloj() {
    if (!S.reloj || S.reloj.pausa) return;
    if (tReloj() >= S.reloj.tObj) desintegrar();
}
function elegirModo(modos) { let u = Math.random(); for (const [m, q] of modos) { if ((u -= q) <= 0) return m; } return modos[0][0]; }
function desintegrar() {
    const nu = nucActual(), modo = elegirModo(nu.modos), antes = { p: S.p, n: S.n, A: S.p + S.n }, tSim = S.reloj ? S.reloj.tObj * nu.semivida / SEMIVIDA_REAL : 0;
    let idx = -1;
    if (modo === 'b-') { idx = elegirIndice('n'); if (idx < 0) { pararReloj(); return; } S.tipos[idx] = 'p'; S.p++; S.n--; }
    else if (modo === 'b+' || modo === 'ce') { idx = elegirIndice('p'); if (idx < 0) { pararReloj(); return; } S.tipos[idx] = 'n'; S.p--; S.n++; if (modo === 'ce' && S.e > 0) S.e--; }
    else { quitarUltimo('p'); quitarUltimo('p'); quitarUltimo('n'); quitarUltimo('n'); S.p -= 2; S.n -= 2; }
    S.marca = idx;
    S.reloj = null;
    S.desde = [antes.p, antes.n]; S.origen = 'construido'; S.ultimo = 'des';
    S.vistos.add(S.p);
    S.evento = { tipo: 'des', modo, t0: millis(), antes: isotopo(antes.p, antes.A), deP: antes.p, deClave: elem(antes.p).sim + '-' + antes.A, tSim, semivida: nu.semivida };
    S.sello = { t: i18n.t('¡SE HA TRANSFORMADO!'), sub: `${isotopo(antes.p, antes.A)} → ${isotopo(S.p, S.p + S.n)}`, t0: millis() };
    S.emision = { tipo: modo, t0: millis(), ang: modo === 'ce' ? -2.4 : 2.6 + Math.random() * 0.8 };
    rehacerElectrones();
    if (antes.p === 6 && antes.A === 14) RETOS_ESCENA.hecho('datar');
    alCambiar();
}
function elegirIndice(t) { const c = []; S.tipos.forEach((x, i) => { if (x === t) c.push(i); }); if (!c.length) return -1; const k = c.filter(i => i < S.tipos.length * 0.6); const l = k.length ? k : c; return l[Math.floor(Math.random() * l.length)]; }

// ═════════ FORMATOS ═════════
function fmtTiempo(s, reloj) {
    const d = (v) => (v < 9.95 && !reloj ? 1 : 0);
    if (s < 1e-3) return cientifica(s, 1) + ' s';
    if (s < 1) return numES(s * 1000, s * 1000 < 10 ? 1 : 0) + ' ms';
    if (s < 60) return numES(s, s < 10 ? 1 : 0) + ' s';
    if (s < HORA) return numES(s / 60, d(s / 60)) + ' min';
    if (s < DIA) return numES(s / HORA, d(s / HORA)) + ' h';
    if (s < AN) { const v = s / DIA; return numES(v, d(v)) + ' ' + i18n.t(v < 1.05 && v >= 0.95 ? 'día' : 'días'); }
    const y = s / AN;
    if (y < 1e6) return numES(y < 100 ? y : (reloj ? redondo(y) : redondo3(y)), d(y)) + ' ' + i18n.t(y < 1.05 && y >= 0.95 ? 'año' : 'años');
    if (y < 1e12) { const v = y / 1e6; return numES(v < 10 ? v : (reloj ? redondo(v) : redondo3(v)), v < 9.995 ? (reloj ? 1 : 2) : 0).replace(/([.,]\d*?)0+$/, '$1').replace(/[.,]$/, '') + ' ' + i18n.t('millones de años'); }
    return cientifica(y, 1) + ' ' + i18n.t('años');
}
function fmtAbund(a) { if (a >= 1) return numES(+a.toFixed(a >= 99.95 ? 0 : 1), a >= 99.95 || Number.isInteger(+a.toFixed(1)) ? 0 : 1); const k = redondo(a); return i18n.num(k, Math.max(0, -Math.floor(Math.log10(k)) + 1)).replace(/0+$/, ''); }

// ═════════ PANEL DE ESTADO ═════════
function estadoPanel() {
    const nu = nucActual(), q = S.p - S.e, nom = nombre(S.p), nm = nombreMin(S.p), A = S.p + S.n;
    if (S.vista === 'escala') {
        const g = datosEscala(), a = S.aumento;
        let msg;
        if (a === 1) msg = i18n.t('A esta escala el núcleo no se ve: el átomo es unas {v} veces más ancho. Si el núcleo fuera una canica de 1 cm, el átomo mediría {m} m.', { v: numES(g.veces), m: numES(g.metros) });
        else if (a < 1000) msg = i18n.t('Con {a} aumentos solo cabe el centro del átomo. El núcleo sigue sin verse: aún es unas {k} veces más estrecho que este círculo.', { a: numES(a), k: numES(redondo(g.veces / a)) });
        else if (a === 1000) msg = i18n.t('Con 1000 aumentos el núcleo ya asoma: es el puntito del centro. Lo que lo rodea es la nube de los electrones más cercanos.');
        else msg = i18n.t('Con 10 000 aumentos por fin se ve el núcleo. Ahí está el {pc} % de la masa del átomo, en una bolita unas {v} veces más estrecha que el átomo.', { pc: g.pct, v: numES(g.veces) });
        return { tag: i18n.t('A ESCALA REAL'), col: CF.cam, msg };
    }
    const ion = () => q > 0
        ? i18n.t(q === 1 ? 'le falta 1 electrón, así que es el ion {ion}.' : 'le faltan {k} electrones, así que es el ion {ion}.', { k: q, ion: ionTxt(S.p, q) })
        : i18n.t(q === -1 ? 'le sobra 1 electrón, así que es el ion {ion}.' : 'le sobran {k} electrones, así que es el ion {ion}.', { k: -q, ion: ionTxt(S.p, q) });
    const raro = (q >= 5 && S.e > 0) || q <= -4 ? ' ' + i18n.t('Un ion con tanta carga no se forma en la naturaleza.') : '';
    const ev = S.evento;
    if (ev && ev.tipo === 'des') {
        const txt = {
            'b-': 'Un neutrón del núcleo se ha convertido en un protón y ha salido disparado un electrón: es la radiación beta. Con {p} protones, el {antes} ya es {nom}.',
            'b+': 'Un protón del núcleo se ha convertido en un neutrón y ha salido disparado un positrón, un electrón con carga positiva: es la radiación beta más. Con {p} protones, el {antes} ya es {nom}.',
            ce: 'Un protón del núcleo ha atrapado un electrón de la capa más cercana y se ha convertido en un neutrón. Con {p} protones, el {antes} ya es {nom}.',
            a: 'El núcleo ha expulsado un trozo con 2 protones y 2 neutrones: es la radiación alfa. Con {p} protones, el {antes} ya es {nom}.',
        }[ev.modo];
        const tag = { 'b-': 'DESINTEGRACIÓN BETA', 'b+': 'DESINTEGRACIÓN BETA +', ce: 'CAPTURA ELECTRÓNICA', a: 'DESINTEGRACIÓN ALFA' }[ev.modo];
        return { tag: i18n.t(tag), col: CF.naranja, msg: i18n.t(txt, { p: S.p, antes: ev.antes, nom: nm }) };
    }
    if (S.reloj) return { tag: i18n.t('ESPERANDO…'), col: CF.naranja, msg: i18n.t('Nadie sabe cuándo se desintegrará este núcleo. En {t} se habrá desintegrado la mitad de una muestra grande de {iso}.', { t: fmtTiempo(nu.semivida), iso: isotopo(S.p, A) }) };
    if (nu.tipo === 'noexiste') return { tag: i18n.t('NO EXISTE'), col: CF.neut, msg: i18n.t('Este núcleo no existe: con {p} y {n} no se mantiene unido. Añade o quita neutrones hasta dar con uno verde o naranja en el mapa.', { p: pl(S.p, 'protón', 'protones'), n: pl(S.n, 'neutrón', 'neutrones') }) };
    if (ev && ev.tipo === 'elemento') {
        let m = i18n.t('¡Ahora es {nom}! El número de protones decide el elemento.', { nom: nm });
        if (q === 0) m += ' ' + i18n.t('Con {e}, el átomo es neutro.', { e: pl(S.e, 'electrón', 'electrones') });
        else m += ' ' + i18n.t('Como tiene {e},', { e: pl(S.e, 'electrón', 'electrones') }) + ' ' + ion();
        return { tag: i18n.t('OTRO ELEMENTO'), col: CF.cam, msg: m + raro };
    }
    if (S.e === 0) return { tag: i18n.t('SOLO EL NÚCLEO'), col: CF.prot, msg: i18n.t('Sin electrones solo queda el núcleo de {nom}, con carga +{q}. Pasa dentro de las estrellas o en un acelerador, no en la materia que nos rodea.', { nom: nm, q: S.p }) };
    if (q > 0) return { tag: i18n.t('ION POSITIVO'), col: CF.prot, msg: i18n.t('Tiene {p} y solo {e}:', { p: pl(S.p, 'protón', 'protones'), e: pl(S.e, 'electrón', 'electrones') }) + ' ' + ion() + raro };
    if (q < 0) return { tag: i18n.t('ION NEGATIVO'), col: CF.elec, msg: i18n.t('Tiene {e} para {p}:', { p: pl(S.p, 'protón', 'protones'), e: pl(S.e, 'electrón', 'electrones') }) + ' ' + ion() + raro };
    if (S.ultimo === 'n') return { tag: i18n.t('ISÓTOPO'), col: CF.iso, msg: i18n.t('Sigue siendo {nom}: los neutrones no cambian el elemento, solo la masa. Es el {iso}, un isótopo {t}.', { nom: nm, iso: isotopo(S.p, A), t: i18n.t(nu.tipo === 'estable' ? 'estable' : nu.tipo === 'radiactivo' ? 'radiactivo' : 'sin datos en esta escena') }) };
    return { tag: i18n.t('ÁTOMO NEUTRO'), col: CF.neutro, msg: i18n.t('{Nom}: {p} en el núcleo y {e} alrededor. Hay tantas cargas positivas como negativas: el átomo no tiene carga.', { Nom: nom, p: pl(S.p, 'protón', 'protones'), e: pl(S.e, 'electrón', 'electrones') }) };
}
function lineaIsotopo() {
    const nu = nucActual(), A = S.p + S.n, nm = nombreMin(S.p), ev = S.evento && S.evento.tipo === 'des' ? S.evento : null;
    let col = CF.neut, sub, corto = null, apl = nu.apl;
    if (nu.tipo === 'estable') {
        col = CF.iso;
        sub = i18n.t(nu.practica ? 'estable en la práctica · {a} % del {nom} natural' : 'estable · {a} % del {nom} natural', { a: fmtAbund(nu.ab), nom: nm });
    } else if (nu.tipo === 'radiactivo') {
        col = CF.naranja;
        if (nu.semivida) {
            sub = i18n.t('radiactivo · semivida {t}', { t: fmtTiempo(nu.semivida) });
            corto = sub + (nu.nat ? ' · ' + i18n.t('natural') : '');
            if (nu.ab != null) sub += ' · ' + i18n.t('{a} % del {nom} natural', { a: fmtAbund(nu.ab), nom: nm });
            else if (nu.nat) sub += ' · ' + i18n.t('natural');
        } else sub = i18n.t(nu.lado === 'sobran' ? 'radiactivo · le sobran neutrones' : nu.lado === 'faltan' ? 'radiactivo · le faltan neutrones' : 'radiactivo');
    } else if (nu.tipo === 'noexiste') sub = i18n.t('no existe en la naturaleza');
    else sub = i18n.t('sin datos de isótopos en esta escena');
    if (ev) {
        const base = nu.tipo === 'estable' ? i18n.t('estable') : nu.tipo === 'radiactivo' ? i18n.t('radiactivo') : sub;
        sub = base + ' · ' + i18n.t('venía del {antes} (semivida {t})', { antes: ev.antes, t: fmtTiempo(ev.semivida) });
        corto = base + ' · ' + i18n.t('venía del {antes}', { antes: ev.antes });
        const r0 = RADIACTIVOS[ev.deClave]; apl = r0 && r0[3];
    }
    return { col, nom: `${nombre(S.p)}-${A}`, sub, corto, apl: apl ? i18n.t(apl) : '' };
}
// Fichas de carga: parejas + y − (las que sobran o faltan, destacadas)
function fichasCarga(px, y, iw, p, e, m) {
    const pares = Math.min(p, e), extra = Math.abs(p - e), arriba = p > e;
    const st = m ? 25 : 27, ncol = Math.floor((iw - 6) / st), r = m ? 10 : 11;
    let cols = [];
    const tot = pares + extra;
    if (tot <= ncol) { for (let i = 0; i < pares; i++) cols.push('par'); for (let i = 0; i < extra; i++) cols.push('ex'); }
    else {
        const exV = Math.min(extra, Math.max(0, ncol - 4)), parV = Math.max(2, ncol - 1 - exV - (extra > exV ? 1 : 0));
        const parM = Math.min(pares, parV);
        for (let i = 0; i < parM; i++) cols.push('par');
        if (pares > parM) cols.push(['…', pares - parM]);
        for (let i = 0; i < exV; i++) cols.push('ex');
        if (extra > exV) cols.push(['+', extra - exV]);
    }
    cols.forEach((c, i) => {
        const x = px + r + 2 + i * st;
        if (Array.isArray(c)) {
            T(x, y + 18, c[0] === '…' ? '···' : '···', { fs: 16, w: 700, a: 'middle', c: THEME.textDim });
            T(x, y + (c[0] === '…' ? 36 : 36), String(c[1]), { fs: 11, w: 700, a: 'middle', c: THEME.textDim, sys: true });
            return;
        }
        const dibP = c === 'par' || arriba, dibE = c === 'par' || !arriba;
        if (dibP) { particula('p', x, y, r); T(x, y + 5, '+', { fs: 15, w: 700, a: 'middle', c: INK }); }
        if (dibE) { particula('e', x, y + 28, r); T(x, y + 33, '−', { fs: 15, w: 700, a: 'middle', c: INK }); }
        if (c === 'par') linea(`M${x} ${y + r + 1} V${y + 28 - r - 1}`, THEME.textDim, 1.4, 0.6);
        else if (arriba) { forma(E(x, y, r + 5, r + 5), { s: CF.cam, sw: 2.2 }); forma(E(x, y + 28, r, r), { s: THEME.textDim, sw: 1.4, dash: [3, 3] }); }
        else { forma(E(x, y + 28, r + 5, r + 5), { s: CF.cam, sw: 2.2 }); forma(E(x, y, r, r), { s: THEME.textDim, sw: 1.4, dash: [3, 3] }); }
    });
}
function ventanaMapa(cols, filas) {
    let z0 = Math.max(1, S.p - Math.floor(cols / 2)), n0 = Math.max(0, S.n - Math.floor(filas / 2) + 1);
    if (z0 + cols - 1 > Z_DATOS) z0 = Z_DATOS - cols + 1;
    return { z0, z1: z0 + cols - 1, n0, n1: n0 + filas - 1 };
}
function dibujarPanel() {
    const P = LAY.panel, m = LAY.m, x = P.x, y = P.y, w = P.w, px = x + (m ? 20 : 26), iw = w - (m ? 40 : 52);
    card(x, y, w, P.h, 20, THEME.panelBg);
    const st = estadoPanel();
    if (st.tag !== S.tag) { S.tag = st.tag; S.tagT0 = millis(); }
    anunciar({ tag: st.tag + '|' + st.msg.slice(0, 40), txt: st.msg });
    const fsT = 16.5, tw = anchoT(st.tag, { fs: fsT, w: 700 }) + 40;
    grupo({ x: px + tw / 2, y: y + 39, s: salto(S.tagT0) }, () => {
        forma(R(-tw / 2, -17, tw, 34, 17), { f: st.col, s: INK, sw: 2.5 });
        TL(0, 6, st.tag, { fs: fsT, w: 700, a: 'middle', c: INK, ls: 0.6 });
    });
    let fs = m ? 16.5 : 18, lin;
    do { lin = partir(st.msg, iw, { fs, w: 500 }); if (lin.length > 4) fs -= 0.5; } while (lin.length > 4 && fs > 12.5);
    const lh = fs + 7.5, y0 = y + (m ? 84 : 90);
    lin.forEach((l, i) => T(px, y0 + i * lh, l, { fs }));
    const dy = y0 + 3 * lh + (m ? 22 : 24);
    linea(`M${px} ${dy} H${px + iw}`, THEME.border, 1.5);
    if (S.vista === 'escala') { panelEscala(px, dy, iw, m); return; }
    const q = S.p - S.e;
    T(px, dy + 23, i18n.t('Carga eléctrica'), { fs: 14, c: THEME.textDim, sys: true });
    T(px + iw, dy + 23, `${S.p} − ${S.e} = ${q > 0 ? '+' + q : q < 0 ? '−' + -q : '0'}`, { fs: 16, w: 700, a: 'end', c: q === 0 ? THEME.text : oscuro() ? (q > 0 ? CF.rosa : CF.elec) : (q > 0 ? '#c2364a' : '#0369a1') });
    fichasCarga(px, dy + 42, iw, S.p, S.e, m);
    const yy = dy + (m ? 82 : 86);
    linea(`M${px} ${yy} H${px + iw}`, THEME.border, 1, 0.6);
    S._yMapa = yy + 9;
    const v = ventanaMapa(10, 10);
    mapaD(px, yy + 9, Object.assign(v, { c: 9, p: S.p, n: S.n, desde: S.desde && S.evento ? S.desde : null, w: 144, h: 116 }));
    leyendaMapa(px + 160, yy + 27, S.desde && S.evento && S.evento.tipo === 'des', S.evento && S.evento.tipo === 'des' ? S.evento.modo : null, m ? 12.5 : 13);
    const y2 = yy + (m ? 134 : 138);
    linea(`M${px} ${y2} H${px + iw}`, THEME.border, 1, 0.6);
    const li = lineaIsotopo();
    forma(E(px + 7, y2 + 19, 7, 7), { f: li.col, s: INK, sw: 1.6 });
    T(px + 22, y2 + 24, li.nom, { fs: caber(li.nom, iw * 0.5, { fs: 16.5, w: 700 }), w: 700 });
    T(px + iw, y2 + 24, `A = ${S.p} + ${S.n} = ${S.p + S.n}`, { fs: caber(`A = ${S.p} + ${S.n} = ${S.p + S.n}`, iw * 0.46, { fs: 15, w: 700 }), w: 700, a: 'end' });
    let sub = li.sub; if (caber(sub, iw - 22, { fs: 13, sys: true }) < 12 && li.corto) sub = li.corto;
    T(px + 22, y2 + 43, sub, { fs: caber(sub, iw - 22, { fs: 13, sys: true }), c: THEME.textDim, sys: true });
    if (li.apl) T(px + 22, y2 + 61, li.apl, { fs: caber(li.apl, iw - 22, { fs: 13, w: 600, sys: true }), c: THEME.change, sys: true, w: 600 });
    colocarZoom();
}
function datosEscala() {
    const A = S.p + S.n, dAt = 2 * radioAtomoPm(S.p), dNu = 2 * radioNucleoFm(A) / 1000;   // pm
    const veces = redondo(dAt / dNu), metros = redondo(dAt / dNu * 0.01);
    const masa = A / (A + S.e * 0.000549);
    const pct = i18n.num(Math.min(99.99, Math.floor(masa * 10000) / 100), 2);
    return { dAt, dNu, veces, metros, pct };
}
function panelEscala(px, dy, iw, m) {
    const g = datosEscala(), gy = dy + 14, gh = m ? 96 : 104;
    campoD(px, gy, iw, gh, g.metros);
    let yy = gy + gh + 24;
    const fila = (lab, val, col) => { T(px, yy, lab, { fs: 14, c: THEME.textDim, sys: true }); T(px + iw, yy, val, { fs: caber(val, iw - 110, { fs: 15.5, w: 700, sys: true }), w: 700, a: 'end', c: col || THEME.text, sys: true }); yy += 22; };
    fila(i18n.t('Átomo'), `${numES(redondo(g.dAt))} pm = ${cientifica(g.dAt * 1e-12, 1)} m`);
    const fm = g.dNu * 1000;
    fila(i18n.t('Núcleo'), `${i18n.num(+fm.toFixed(1), 1).replace(/[.,]0$/, '')} fm = ${cientifica(fm * 1e-15, 1)} m`);
    fila(i18n.t('Masa en el núcleo'), g.pct + ' %', THEME.change);
    T(px, yy + 2, i18n.t('Diámetros aproximados (el del átomo neutro).'), { fs: 12.5, c: THEME.textDim, sys: true });
    const kNuc = (LAY.mod.r * Math.pow(10, S.zoomLog) / radioAtomoPm(S.p)) * radioNucleoFm(S.p + S.n) / 1000;
    if (kNuc < 1.2) {
        if (!S._niSeVe) S._niSeVe = millis();
        selloEsc(px + (m ? 30 : 18), yy + (m ? 14 : 22), i18n.t('¡NI SE VE!'), i18n.t('el núcleo: {v} veces más estrecho', { v: numES(g.veces) }), m, S._niSeVe);
    } else S._niSeVe = 0;
}

// ═════════ MODELO ═════════
function geoAmpliado(r, A, capas) {
    const L = capas.length, rnMax = L <= 2 ? 10 : L <= 4 ? 7 : 5;
    const Rmax = L <= 2 ? 55 : L <= 4 ? 44 : 34;
    const rn = Math.min(rnMax, A ? (Rmax - 0) / (0.92 * Math.sqrt(A) + 1) : rnMax);
    const Rn = radioNucleoDib(A, rn);
    const g = L > 3 ? 6 : 16, ini = Math.max(Rn + 10, 30), fin = r - 8;
    const pesos = [1, 1.65, 1.9, 2.1, 2.2, 2.3, 2.4].slice(0, L), tot = pesos.reduce((a, b) => a + b, 0) || 1;
    const disp = fin - ini - g * Math.max(0, L - 1);
    let a = ini; const bandas = pesos.map((p, i) => { const b = [a, a + disp * p / tot, capas[i]]; a = b[1] + g; return b; });
    return { rn, Rn, bandas };
}
function geoEscalaPm(capas) {   // bandas de cada capa en pm (Slater simplificado), la última llega al radio del átomo
    const p = S.p, rel = [];
    capas.forEach((k, i) => {
        const dentro = capas.slice(0, Math.max(0, i - 1)).reduce((a, b) => a + b, 0), previa = i > 0 ? capas[i - 1] : 0;
        const zef = i === 0 ? p - 0.3 * Math.max(0, k - 1) : p - dentro - 0.85 * previa - 0.35 * Math.max(0, k - 1);
        rel.push((i + 1) * (i + 1) / Math.max(1, zef));
    });
    const L = rel.length; if (!L) return [];
    const esc = radioAtomoPm(p) / (rel[L - 1] * 1.25);
    return rel.map((v, i) => [i === 0 ? 0 : v * esc * 0.5, v * esc * 1.25, capas[i]]);
}
function puntosElectrones(cx, cy, bandas, re, op = 1) {
    const ahora = millis();
    S.el.forEach(x => {
        if (ahora > x.sig) Object.assign(x, sitioNuevo(ahora));
        const b = bandas[x.capa]; if (!b) return;
        const r0 = b[0], r1 = b[1], m = Math.min(6, (r1 - r0) * 0.15), rr = r0 + m + x.fr * Math.max(0, r1 - r0 - 2 * m);
        const a = Math.min(1, (ahora - x.t0) / 180);
        particula('e', cx + rr * Math.cos(x.ang), cy + rr * Math.sin(x.ang), re, { bw: re > 4 ? 1.4 : 1, op: a * op });
    });
}
// Modelo de Bohr: cada capa es una órbita circular y sus electrones giran repartidos por igual
function anillosBohr(cx, cy, bandas) {
    const osc = oscuro();
    bandas.forEach(([r0, r1]) => {
        const rm = (r0 + r1) / 2;
        forma(E(cx, cy, rm, rm), { s: osc ? '#5cc8ff' : '#2d6996', sw: 1.6, op: osc ? 0.5 : 0.6 });
    });
}
function electronesBohr(cx, cy, bandas, re) {
    const ahora = millis();
    const grupos = {};
    S.el.forEach(x => { (grupos[x.capa] = grupos[x.capa] || []).push(x); });
    Object.keys(grupos).forEach(ci => {
        const b = bandas[ci]; if (!b) return;
        const g = grupos[ci], k = g.length, rm = (b[0] + b[1]) / 2, i = +ci;
        const w = MOV_REDUCIDO ? 0 : 0.00042 / Math.pow(i + 1, 1.5), base = ahora * w + i * 0.9 - Math.PI / 2;
        g.forEach((x, j) => {
            const a = base + j * Math.PI * 2 / k, op = Math.min(1, (ahora - x.t0) / 180);
            particula('e', cx + rm * Math.cos(a), cy + rm * Math.sin(a), re, { bw: re > 4 ? 1.4 : 1, op });
        });
    });
}
function etiquetasCapas(cx, cy, bandas, r) {
    const L = bandas.length;
    if (L <= 3) {
        bandas.forEach(([r0, r1, k], i) => {
            const rm = (r0 + r1) / 2;
            pildoraTxt(cx + rm * Math.cos(-0.62), cy + rm * Math.sin(-0.62), `${NOMBRES_CAPA[i]} · ${k}`, { fs: 13, h: 24, pad: 16, f: CF.chip, s: '#2d6996', c: '#b5d3ec' });
        });
        return;
    }
    // muchas capas: solo la letra en cada anillo y el recuento en una línea
    bandas.forEach(([r0, r1], i) => {
        const ang = i % 2 ? -0.98 : -0.62, rm = (r0 + r1) / 2;
        T(cx + rm * Math.cos(ang), cy + rm * Math.sin(ang) + 4, NOMBRES_CAPA[i], { fs: 11.5, w: 700, a: 'middle', c: '#cfe3f3', borde: CF.chip, bw: 3.5 });
    });
    const txt = bandas.map(([, , k], i) => `${NOMBRES_CAPA[i]} ${k}`).join(' · ');
    const fs = caber(txt, r * 1.45, { fs: 12.5, w: 600, sys: true });
    pildoraTxt(cx, cy + r * 0.62, txt, { fs, h: fs + 10, pad: 18, sys: true, f: CF.chip, fo: 0.92, s: '#2d6996', c: '#cfe3f3' });
}
// El modelo se reparte en capas para poder guardar en caché lo que no se mueve:
//   fondo (disco, nubes u órbitas) · medio (electrones y núcleo, siempre en vivo) ·
//   etiquetas y marco (rótulos, anillo, leyenda). Las dos de fuera van a lienzos auxiliares.
function geoModelo() {
    const M = LAY.mod, cx = M.cx, cy = M.cy, r = M.r, m = LAY.m, A = S.p + S.n, capas = capasDe(S.p, S.e);
    const g = { M, cx, cy, r, m, A, capas };
    if (S.vista === 'ampliado') {
        g.G = geoAmpliado(r, A, capas);
        g.re = capas.length <= 2 ? (m ? 6 : 6.5) : capas.length <= 4 ? 4.6 : 3.4;
    } else {
        // tamaño real: k = píxeles por pm, con el aumento animado
        g.k = r * Math.pow(10, S.zoomLog) / radioAtomoPm(S.p);
        g.B = geoEscalaPm(capas).map(([a, b, n]) => [a * g.k, b * g.k, n]);
        g.rN = radioNucleoFm(A) / 1000 * g.k;
    }
    return g;
}
function modeloFondo(g) {   // deja el recorte del disco abierto (se cierra en modeloMarco)
    const { M, cx, cy, r, m } = g;
    if (m) card(M.x, M.y, M.w, M.h, 22);
    marcoAbrir(cx, cy, r);
    if (S.vista === 'ampliado') {
        if (S.modo === 'nube') g.G.bandas.forEach(([r0, r1]) => anilloNube(cx, cy, r0, r1));
        else anillosBohr(cx, cy, g.G.bandas);
    } else {
        if (S.zoomLog < 0.3) forma(E(cx, cy, r, r), { f: 'g:nubeG', bb: [cx - r, cy - r, 2 * r, 2 * r], op: 1 - S.zoomLog / 0.3 });
        g.B.forEach(([r0, r1]) => { if (r0 < r * 1.6) anilloNube(cx, cy, r0, r1, 1.1); });
    }
}
function modeloMedio(g) {   // lo que se mueve: electrones y núcleo
    const { cx, cy, m } = g;
    if (S.vista === 'ampliado') {
        if (S.modo === 'nube') puntosElectrones(cx, cy, g.G.bandas, g.re);
        else electronesBohr(cx, cy, g.G.bandas, g.re);
        nucleoD(cx, cy, S.tipos, g.G.rn, S.marca, millis());
    } else {
        puntosElectrones(cx, cy, g.B, m ? 4.5 : 5);
        if (g.rN >= 9) nucleoD(cx, cy, S.tipos, Math.min(g.rN / (0.92 * Math.sqrt(g.A) + 1), 10), -1, millis());
    }
}
function modeloEtiquetas(g) {
    const { cx, cy, r, m } = g;
    if (S.vista === 'ampliado') { etiquetasCapas(cx, cy, g.G.bandas, r); return; }
    const rN = g.rN;
    if (rN < 9 && rN >= 1.2) particula('p', cx, cy, rN, { bw: rN > 3 ? 1.2 : 0, brillo: rN > 4 });
    if (rN < 9) {
        const rm = Math.max(13, rN + 6);
        forma(E(cx, cy, rm, rm), { s: CF.cam, sw: 2.2, dash: [4, 3] });
        linea(`M${cx + rm * 0.72} ${cy + rm * 0.72} L${cx + 40} ${cy + 40} H${cx + 50}`, CF.cam, 1.6);
        pildoraTxt(cx + 89, cy + 40, i18n.t('núcleo'), { fs: 14, h: 28, f: CF.chip, s: CF.cam, c: CF.cam, sw: 1.5 });
    }
    cota(cx, cy + r * 0.7, g.k, m);
}
function modeloMarco(g) {   // cierra el recorte; lo de fuera del disco
    const { M, cx, cy, r, m } = g;
    if (S.vista === 'ampliado') {
        marcoCerrar(cx, cy, r, i18n.t(m ? 'Modelo del átomo' : 'Modelo: así imaginamos el átomo'), m ? 14.5 : 16);
        if (!puedeEsperar()) leyendaModelo(cx - (m ? 159 : 174), m ? M.y + 380 : 452, m);
    } else {
        marcoCerrar(cx, cy, r, i18n.t('A escala real: átomo de {nom}', { nom: nombreMin(S.p) }), m ? 14 : 16);
        T(cx - (m ? 136 : 172), m ? M.y + 389 : 464, i18n.t('Aumento'), { fs: 14, c: THEME.textDim, sys: true, a: 'start' });
    }
}
function cajaModelo(g) {   // rectángulo que ocupa el modelo (para sus lienzos auxiliares)
    const { M, cx, cy, r, m } = g;
    return m ? { x: M.x - 8, y: M.y - 8, w: M.w + 16, h: M.h + 16 } : { x: cx - r - 30, y: cy - r - 30, w: 2 * (r + 30), h: 500 - (cy - r - 30) };
}
function dibujarModelo() {
    const g = geoModelo(), ctx = drawingContext, { cx, cy, r, m } = g;
    const usarCapas = CAPAS.lista && CAPAS.M0 && !S.emision;
    if (usarCapas) {
        const b = g.caja = cajaModelo(g);
        ctx.drawImage(CAPAS.M0, b.x, b.y, b.w, b.h);
        ctx.save(); ctx.clip(new Path2D(E(cx, cy, r, r)));
        modeloMedio(g);
        ctx.restore();
        ctx.drawImage(CAPAS.M2, b.x, b.y, b.w, b.h);
    } else {
        modeloFondo(g);
        modeloMedio(g);
        modeloEtiquetas(g);
        if (S.vista === 'ampliado') dibujarEmision(cx, cy, g.G, r);
        modeloMarco(g);
    }
    if (S.vista === 'ampliado' && puedeEsperar()) dibujarReloj(cx, m ? g.M.y + 360 : 434, m);
}
function capturarModelo() {
    const g = geoModelo(), b = cajaModelo(g), d = pixelDensity(), w = Math.ceil(b.w * d), h = Math.ceil(b.h * d);
    [['M0', () => { modeloFondo(g); cx2().restore(); }], ['M2', () => { const c = cx2(); c.save(); c.clip(new Path2D(E(g.cx, g.cy, g.r, g.r))); modeloEtiquetas(g); modeloMarco(g); }]].forEach(([k, fn]) => {
        let c = CAPAS[k];
        if (!c || c.width !== w || c.height !== h) { c = CAPAS[k] = document.createElement('canvas'); c.width = w; c.height = h; }
        const x = c.getContext('2d');
        x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.setTransform(d, 0, 0, d, -b.x * d, -b.y * d);
        CTX_FUERA = x;
        try { fn(); } finally { CTX_FUERA = null; }
    });
}
function cota(cx, y0, k, m) {   // barra con una longitud redonda: 1, 2 o 5 por una potencia de 10 (en pm)
    const objetivo = (m ? 150 : 200) / k;
    const e = Math.floor(Math.log10(objetivo)), base = Math.pow(10, e);
    const v = [5, 2, 1].map(f => f * base).find(x => x <= objetivo) || base;
    const L = v * k, m10 = v * 1e-12;
    const etq = v >= 1 ? `${numES(v)} pm = ${cientifica(m10, 0)} m` : `${numES(v * 1000)} fm = ${cientifica(m10, 0)} m`;
    linea(`M${cx - L / 2} ${y0} H${cx + L / 2} M${cx - L / 2} ${y0 - 9} V${y0 + 9} M${cx + L / 2} ${y0 - 9} V${y0 + 9}`, '#eef7ff', 2.4);
    pildoraTxt(cx, y0 - 23, etq, { fs: 14, h: 26, sys: true, f: CF.chip, s: '#2d6996', c: '#eef7ff', pad: 30 });
}
function leyendaModelo(x, y, m) {
    const fs = m ? 12.5 : 13.5; let px = x;
    [['p', 'protón'], ['n', 'neutrón'], ['e', 'electrón']].forEach(([t, txt]) => {
        particula(t, px + 6, y - 4, 5.5, { bw: 1.2, brillo: false });
        const s = i18n.t(txt); T(px + 16, y, s, { fs, c: THEME.textDim, sys: true }); px += 16 + anchoT(s, { fs, sys: true }) + 14;
    });
    T(x, y + (m ? 19 : 20), i18n.t(S.modo === 'nube' ? 'Núcleo dibujado enorme y capas no a escala' : 'Modelo de Bohr · núcleo y órbitas no a escala'), { fs: fs - 0.5, c: THEME.textDim, sys: true });
}
function dibujarReloj(cx, y, m) {
    const x0 = cx - (m ? 162 : 170), w = m ? 110 : 150;
    forma(R(x0, y, w, 40, 10), { f: CF.headBg, s: CF.headEdge, sw: 2 });
    const nu = nucActual(), rate = nu.semivida / SEMIVIDA_REAL, t = S.reloj ? tReloj() * rate : 0;
    const txt = S.reloj ? fmtTiempo(t, true) : '0';
    T(x0 + w / 2, y + 27, txt, { fs: caber(txt, w - 14, { fs: 20, w: 700 }), w: 700, a: 'middle', c: '#fff' });
    const tx = x0 + w + 12;
    const libre = cx + (m ? 66 : 112) - tx - 8;   // hasta el botón «Esperar»
    const t1 = i18n.t(rate >= 1 ? 'tiempo acelerado' : 'cámara lenta'), t2 = i18n.t('nadie sabe cuándo');
    T(tx, y + 16, t1, { fs: caber(t1, libre, { fs: 13, sys: true }), c: THEME.textDim, sys: true });
    T(tx, y + 33, t2, { fs: caber(t2, libre, { fs: 12.5, sys: true }), c: THEME.textDim, sys: true, op: 0.85 });
}
function dibujarEmision(cx, cy, G, r) {
    const E0 = S.emision; if (!E0) return;
    const dt = millis() - E0.t0, vida = 9000;
    if (dt > vida) { S.emision = null; return; }
    const f = MOV_REDUCIDO ? 1 : Math.min(1, dt / 700), op = dt > vida - 800 ? (vida - dt) / 800 : 1;
    grupo({ op }, () => {
        if (E0.tipo === 'ce') {   // un electrón de la capa K entra en el núcleo
            const b = G.bandas[0] || [G.Rn + 20, G.Rn + 40], d0 = (b[0] + b[1]) / 2, d = d0 * (1 - f) + G.Rn * 0.3 * f;
            const x = cx + d * Math.cos(E0.ang), y = cy + d * Math.sin(E0.ang);
            if (f < 1) particula('e', x, y, 7, { borde: CF.rosa, bw: 2.6 });
            linea(`M${cx + d0 * Math.cos(E0.ang)} ${cy + d0 * Math.sin(E0.ang)} L${x} ${y}`, CF.rosa, 2.5, 0.8, 'round');
            if (f >= 1) chispaB(cx + G.Rn * 0.5 * Math.cos(E0.ang), cy + G.Rn * 0.5 * Math.sin(E0.ang), 7, CF.rosa);
            etiquetaEmision(cx, cy, i18n.t('captura: un electrón entra en el núcleo'));
            return;
        }
        const dist = (r * 0.78) * f, x = cx + dist * Math.cos(E0.ang), y = cy + dist * Math.sin(E0.ang);
        cx2().setLineDash([2, 7]);
        emitidaD(E0.tipo === 'a' ? 'a' : E0.tipo, x, y, cx + G.Rn * 0.3 * Math.cos(E0.ang), cy + G.Rn * 0.3 * Math.sin(E0.ang), G.rn);
        cx2().setLineDash([]);
        if (f < 1 || dt < 1500) chispaB(cx + (G.Rn + 6) * Math.cos(E0.ang), cy + (G.Rn + 6) * Math.sin(E0.ang), 7, CF.rosa);
        etiquetaEmision(cx, cy, i18n.t({ 'b-': 'β⁻: un electrón que sale del núcleo', 'b+': 'β⁺: un positrón que sale del núcleo', a: 'α: 2 protones y 2 neutrones que salen' }[E0.tipo]));
    });
}
function etiquetaEmision(cx, cy, txt) {
    const fs = 12.5, w = anchoT(txt, { fs, w: 600, sys: true }) + 22, y = cy + (LAY.m ? 66 : 74);
    forma(R(cx - w / 2, y - 13, w, 26, 13), { f: CF.chip, s: CF.rosa, sw: 1.4 });
    T(cx, y + 4.5, txt, { fs, w: 600, a: 'middle', c: '#ffd2cb', sys: true });
}

// ═════════ COLUMNA 1 ═════════
function dibujarColumna1() {
    const c = LAY.c1, s = c.s, X = (v) => c.x + v * s, Y = (v) => c.y + v * s, el = elem(S.p), A = S.p + S.n, q = S.p - S.e;
    if (LAY.m) card(LAY.c1card.x, LAY.c1card.y, LAY.c1card.w, LAY.c1card.h, 22);
    const ev = S.evento, nuevo = ev && (ev.tipo === 'elemento' || ev.tipo === 'des') && (millis() - ev.t0 < 6000);
    // que no se junte con «Así se escribe» (con la letra agrandada): si no cabe, se encoge lo justo
    let fCas = 13 * s; while (fCas > 10.5 * s && anchoT(i18n.t('Casilla de la tabla periódica'), { fs: fCas, sys: true }) > X(244) - X(12)) fCas -= 0.25;
    T(X(12), Y(30), i18n.t('Casilla de la tabla periódica'), { fs: fCas, c: THEME.textDim, sys: true });
    const brillo = nuevo ? Math.max(0, 1 - Math.max(0, millis() - ev.t0 - 3500) / 2500) : 0;
    const est = RETOS_ESCENA.datos.sellos['Z' + S.p];
    casillaD(X(12), Y(44), s, S.p, el.sim, nombre(S.p), brillo, est);
    if (brillo > 0.05) { grupo({ op: brillo }, () => { chispaB(X(206), Y(52), 11 * s); chispaB(X(24), Y(232), 7 * s); }); }
    T(X(252), Y(30), i18n.t('Así se escribe'), { fs: 13 * s, c: THEME.textDim, sys: true });
    notacionD(X(238), Y(112), A, S.p, el.sim, cargaTxt(q), !!nuevo, s);
    const isoT = isotopo(S.p, A);
    T(X(262), Y(248), isoT, { fs: caber(isoT, 150 * s, { fs: 18 * s, w: 600 }), w: 600 });
    linea(`M${X(0)} ${Y(276)} H${X(400)}`, THEME.border, 1.5, 0.7);
    const actP = ev && ev.tipo === 'elemento' && !ev.soloE && millis() - ev.t0 < 6000;
    contadorD(X(0), Y(314), 400 * s, 'p', i18n.t('Protones'), i18n.t('carga +1 · masa ≈ 1 u'), S.p, actP, s);
    contadorD(X(0), Y(390), 400 * s, 'n', i18n.t('Neutrones'), i18n.t('sin carga · masa ≈ 1 u'), S.n, S.ultimo === 'n' && !ev, s);
    contadorD(X(0), Y(466), 400 * s, 'e', i18n.t('Electrones'), i18n.t('carga −1 · masa casi nula'), S.e, S.ultimo === 'e' && !ev, s);
}

// ═════════ TABLA (tira) ═════════
function dibujarTabla() {
    const Tb = LAY.tabla, m = LAY.m;
    if (m) {   // en el móvil la tabla es HTML con desplazamiento; aquí solo el aviso
        T(Tb.x + Tb.w, Tb.y + Tb.h + 22, i18n.t('desliza para ver toda la tabla →'), { fs: 12.5, c: THEME.textDim, a: 'end', sys: true });
        return;
    }
    if (THEME.fun) forma(R(Tb.x + 4, Tb.y + 5, Tb.w, Tb.h, 16), { f: INK, op: 0.55 });
    forma(R(Tb.x, Tb.y, Tb.w, Tb.h, 16), { f: THEME.paper, s: INK, sw: 3 });
    const cw = (Tb.w - 28) / 18, ch = (Tb.h - 20) / 4, gx = Tb.x + 14 + 2 * cw + 10, py = Tb.y + 10, ink = THEME.paperInk;
    const estrecha = Tb.w < 900;   // pestaña «Tabla» del móvil girado: la tira a media anchura
    T(gx + 4, py + ch * 0.62, estrecha ? i18n.t('Tabla periódica') : i18n.t('Tabla periódica · pulsa un elemento para construir su átomo neutro'), { fs: 15, w: 600, c: ink });
    T(gx + 4, py + ch * 1.62, i18n.t('Más pesados:'), { fs: 13.5, c: ink, sys: true, op: 0.8 });
    const ev = S.evento;
    if (ev && S.desde && S.desde[0] !== S.p) {
        const txt = ev.tipo === 'des'
            ? i18n.t('Era {nom} (Z = {z}): se ha transformado solo en {nuevo}.', { nom: nombreMin(S.desde[0]), z: S.desde[0], nuevo: nombreMin(S.p) })
            : i18n.t('Antes era {nom} (Z = {z}): {d} y es otra casilla.', { nom: nombreMin(S.desde[0]), z: S.desde[0], d: i18n.t(S.p > S.desde[0] ? 'un protón más' : 'un protón menos') });
        T(gx + 4, py + ch * 2.62, txt, { fs: caber(txt, 9 * cw - 20, { fs: 13.5, w: 600, sys: true }), w: 600, c: THEME.paperChange, sys: true });
    }
}
function crearTabla() {
    const t = $('tabla'); t.innerHTML = '';
    const POS = {};
    let z = 0;
    // filas 1 a 4 de la tabla (18 columnas)
    const huecos = { 1: [1, 18], 2: [1, 2, 13, 14, 15, 16, 17, 18], 3: [1, 2, 13, 14, 15, 16, 17, 18], 4: Array.from({ length: 18 }, (_, i) => i + 1) };
    [1, 2, 3, 4].forEach(f => huecos[f].forEach(c => { z++; POS[z] = [f, c]; }));
    POS[79] = [2, 'au']; POS[92] = [2, 'u'];
    Z_TABLA.forEach(Z => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'casilla'; b.dataset.z = Z;
        const [f, c] = POS[Z];
        if (typeof c === 'number') { b.style.gridRow = f; b.style.gridColumn = c; }
        else b.classList.add('pesado', 'pesado-' + c);
        b.innerHTML = `<span class="cz">${Z}</span><span class="cs">${elem(Z).sim}</span><span class="estrella" aria-hidden="true">★</span>`;
        b.setAttribute('aria-label', i18n.t('{nom}, Z = {z}', { nom: nombre(Z), z: Z }));
        b.tabIndex = -1;
        b.addEventListener('click', () => { construir(Z, aComun(Z) - Z, Z, 'tabla'); enfocarCasilla(Z, false); anunciar({ tag: 'tabla-' + Z + Date.now(), txt: i18n.t('Átomo neutro de {iso}.', { iso: isotopo(Z, aComun(Z)) }) }); });
        t.appendChild(b);
    });
    t.addEventListener('keydown', (e) => {
        const b = e.target.closest('.casilla'); if (!b) return;
        const i = Z_TABLA.indexOf(+b.dataset.z), mov = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 8, ArrowUp: -8, Home: -99, End: 99 }[e.key];
        if (mov == null) return;
        e.preventDefault(); e.stopPropagation();
        let j = mov === -99 ? 0 : mov === 99 ? Z_TABLA.length - 1 : Math.max(0, Math.min(Z_TABLA.length - 1, i + (Math.abs(mov) === 8 ? Math.sign(mov) * (+b.dataset.z <= 2 ? 2 : 8) : mov)));
        enfocarCasilla(Z_TABLA[j], true);
    });
}
function enfocarCasilla(Z, foco) {
    document.querySelectorAll('#tabla .casilla').forEach(b => { b.tabIndex = +b.dataset.z === Z ? 0 : -1; });
    const b = document.querySelector(`#tabla .casilla[data-z="${Z}"]`);
    if (b && foco) b.focus();
}
function actualizarTabla() {
    const ant = S.evento && S.desde ? S.desde[0] : 0, sel = RETOS_ESCENA.datos.sellos;
    let hayFoco = false;
    document.querySelectorAll('#tabla .casilla').forEach(b => {
        const Z = +b.dataset.z;
        b.classList.toggle('activa', Z === S.p);
        b.classList.toggle('antes', Z === ant && Z !== S.p);
        b.classList.toggle('ganada', !!sel['Z' + Z]);
        b.setAttribute('aria-pressed', String(Z === S.p));
        if (b.tabIndex === 0) hayFoco = true;
    });
    if (!hayFoco || !document.activeElement || !document.activeElement.closest('#tabla')) enfocarCasilla(Z_TABLA.includes(S.p) ? S.p : 6, false);
}

// ═════════ MAPA AMPLIADO ═════════
function dibujarMapaGrande() {
    const Z = zonaZoom(), m = LAY.m;
    forma(R(Z.x + 4, Z.y + 5, Z.w, Z.h, 18), { f: INK, op: 0.55 });
    forma(R(Z.x, Z.y, Z.w, Z.h, 18), { f: THEME.panelBg, s: THEME.cardEdge, sw: 1.5 });
    T(Z.x + 22, Z.y + 34, i18n.t(m ? 'Mapa de núcleos' : 'Mapa de núcleos: neutrones frente a protones'), { fs: m ? 16 : 18, w: 700 });
    const filas = 21, alto = Z.h - (m ? 144 : 136), c = Math.floor(Math.min(alto / filas, m ? 15 : 19));
    const anchoG = m ? Z.w - 28 - 74 : Z.w - 300, cols = Math.min(m ? 21 : 31, Math.floor(anchoG / c));
    const v = ventanaMapa(cols, filas), w = cols * c + (m ? 74 : 80), h = filas * c + 72;
    mapaD(Z.x + 14, Z.y + 50, Object.assign(v, { c, p: S.p, n: S.n, desde: S.desde && S.evento ? S.desde : null, grande: true, w, h }));
    if (!m) {
        const lx = Z.x + w + 40;
        leyendaMapa(lx, Z.y + 76, S.desde && S.evento && S.evento.tipo === 'des', S.evento && S.evento.tipo === 'des' ? S.evento.modo : null, 14);
        const notas = [i18n.t('Los núcleos estables forman una franja.'), i18n.t('Por encima de la franja sobran neutrones: β⁻.'), i18n.t('Por debajo faltan neutrones: β⁺ o captura.'), i18n.t('Los muy pesados expulsan partículas α.')];
        let yN = Z.y + 222;   // cada nota debajo de la anterior, ocupe las líneas que ocupe
        notas.forEach((t) => { const ls = partir(t, Z.x + Z.w - lx - 20, { fs: 13.5, sys: true }); ls.forEach((l, j) => T(lx, yN + j * 18, l, { fs: 13.5, c: THEME.text, sys: true })); yN += ls.length * 18 + 10; });
    }
}

// ═════════ BUCLE ═════════
function setup() {
    if (document.fonts) { document.fonts.load('600 16px Fredoka'); document.fonts.load('700 16px Fredoka'); }
    calcularEscena();
    const cv = createCanvas(CV_W, CV_H);
    cv.parent('canvas-container');
    cv.elt.setAttribute('role', 'img');
    cv.elt.setAttribute('tabindex', '0');
    cv.elt.setAttribute('aria-label', i18n.t('Escena: a la izquierda, la casilla del elemento, cómo se escribe y los contadores de protones, neutrones y electrones; en el centro, el modelo del átomo con su núcleo y la nube de electrones por capas; a la derecha, el panel con la carga, el mapa de núcleos y el isótopo; abajo, la tabla periódica. Los cambios importantes se leen en voz alta.'));
    frameRate(60);
    iniciarSelectorTema();
    crearTabla();
    iniciarEventos();
    S.tipos = nucleonesNuevos(6, 6); rehacerElectrones();
    alCambiar(true);
    fitCanvas();
    aplicarUrl();
    if (window.ResizeObserver) new ResizeObserver(colocarSello).observe($('escena'));
    window.addEventListener('resize', colocarSello);
    setTimeout(colocarSello, 60);
}
// Capas en caché: lo que no se mueve (tarjeta, columna 1, panel, tira de la tabla, mapa ampliado)
// se dibuja una vez en dos lienzos auxiliares (A: debajo del modelo; C: encima) y se copia después.
// Solo se copia tras 3 fotogramas con la misma clave de estado / idioma / tema / tamaño / densidad /
// fuentes, y nunca mientras haya una animación en curso (brillo, sello, rótulo del panel).
const CAPAS = { A: null, C: null, clave: '', iguales: 0, lista: false };
function claveCapas() {
    const ev = S.evento, sel = RETOS_ESCENA.datos.sellos;
    return [i18n.lang, temaActual(), CV_W, CV_H, pixelDensity(), document.fonts ? document.fonts.status : '', LAY.m ? 1 : 0, LAY.tabla ? LAY.tabla.w : 0,
        S.p, S.n, S.e, S.vista, S.modo, S.aumento, S.zoomLog.toFixed(3), S.zoomMapa ? 1 : 0, S.ultimo, S.reloj ? 1 : 0,
        ev ? ev.tipo + ev.t0 + (ev.soloE ? 1 : 0) + (ev.modo || '') : 0, S.desde ? S.desde.join(':') : '', S.sello ? S.sello.t0 : 0, sel['Z' + S.p] ? 1 : 0].join('|');
}
function capasAnimadas() {
    const t = millis(), ev = S.evento;
    return !!((ev && t - ev.t0 < 6100) || (S.sello && t - S.sello.t0 < 8000) || t - S.tagT0 < 600 || (S._niSeVe && t - S._niSeVe < 600));
}
function dibujarCapaA() { if (!LAY.m) card(0, 0, 1330, 540, 24); dibujarColumna1(); }
function dibujarCapaC() {
    dibujarPanel();
    if (S.sello && !S.zoomMapa) {
        const c = LAY.c1, s = c.s, dt = millis() - S.sello.t0, op = dt < 7000 ? 1 : Math.max(0, 1 - (dt - 7000) / 900);
        if (op > 0) grupo({ op }, () => selloEsc(c.x + 88 * s, c.y + 208 * s, S.sello.t, S.sello.sub, LAY.m, S.sello.t0));
    }
    dibujarTabla();
    if (S.zoomMapa) dibujarMapaGrande();
}
function capturarCapas() {
    const d = pixelDensity(), w = Math.ceil(CV_W * d), h = Math.ceil(CV_H * d);
    [['A', dibujarCapaA], ['C', dibujarCapaC]].forEach(([k, fn]) => {
        let c = CAPAS[k];
        if (!c || c.width !== w || c.height !== h) { c = CAPAS[k] = document.createElement('canvas'); c.width = w; c.height = h; }
        const g = c.getContext('2d');
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(d, 0, 0, d, 0, 0);
        CTX_FUERA = g;
        try { fn(); } finally { CTX_FUERA = null; }
    });
    if (!S.zoomMapa) capturarModelo();
    CAPAS.lista = true;
}
function draw() {
    actualizarTema(TEMA_PROPIO);
    vigilarRendimiento();
    clear();
    avanzarReloj();
    avanzarZoom();
    const clave = claveCapas();
    if (clave !== CAPAS.clave || capasAnimadas()) { CAPAS.clave = clave; CAPAS.iguales = 0; CAPAS.lista = false; }
    else if (++CAPAS.iguales >= 3 && !CAPAS.lista) capturarCapas();
    const ctx = drawingContext;
    if (CAPAS.lista) {
        ctx.drawImage(CAPAS.A, 0, 0, CV_W, CV_H);
        if (!S.zoomMapa) dibujarModelo();
        ctx.drawImage(CAPAS.C, 0, 0, CV_W, CV_H);
    } else {
        dibujarCapaA();
        if (!S.zoomMapa) dibujarModelo();
        dibujarCapaC();
    }
    const sb = [S.p, S.n, S.e, S.vista, S.zoomMapa, !!S.reloj, S.reloj && S.reloj.pausa].join();
    if (sb !== S._sigBot) { S._sigBot = sb; actualizarBotones(); }
}
// Pestaña oculta: el bucle se detiene (y el reloj de «Esperar» se pausa para que no se
// desintegre «de golpe» al volver)
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        if (S.reloj && !S.reloj.pausa) { S.reloj.oculto = true; alternarReloj(); }
        if (typeof noLoop === 'function') noLoop();
    } else {
        if (S.reloj && S.reloj.oculto) { S.reloj.oculto = false; alternarReloj(); }
        if (typeof loop === 'function') loop();
    }
});
function avanzarZoom() {
    const obj = Math.log10(S.aumento);
    if (Math.abs(S.zoomLog - obj) < 0.002) { S.zoomLog = obj; return; }
    if (MOV_REDUCIDO) { S.zoomLog = obj; comprobarOro(); return; }
    const paso = Math.min(Math.abs(obj - S.zoomLog), Math.max(0.012, Math.abs(obj - S.zoomLog) * 0.06));
    S.zoomLog += Math.sign(obj - S.zoomLog) * paso;
    comprobarOro();
}
// Reto del oro: llegar al aumento 10 000 con el átomo de oro en pantalla (nunca al abrir con parámetros de la dirección)
function comprobarOro() {
    if (!S.cargando && S.vista === 'escala' && S.aumento === 10000 && S.p === 79 && Math.abs(S.zoomLog - 4) < 0.01) RETOS_ESCENA.hecho('oro');
}

// Tras cada cambio: retos, álbum, tabla, botones y frase
function alCambiar(inicio) {
    const nu = nucActual(), A = S.p + S.n, q = S.p - S.e, existe = nu.tipo === 'estable' || nu.tipo === 'radiactivo';
    const R = RETOS_ESCENA, d = R.datos;
    d.extra = d.extra || { h: {}, iones: {}, masas: {} };
    if (!inicio && !S.cargando) {
        if (q === 0 && existe) {
            if (S.p === 8) R.hecho('oxigeno');
            if (S.p === 1) { d.extra.h[S.n] = 1; if (Object.keys(d.extra.h).length >= 3) R.hecho('hidrogeno'); }
            const ms = d.extra.masas[A] = d.extra.masas[A] || [];
            if (!ms.includes(S.p)) ms.push(S.p);
            if (ms.length >= 2) R.hecho('isobaros');
            if (S.origen === 'construido' && Z_TABLA.includes(S.p)) R.sello('Z' + S.p);
        }
        if (existe && S.p === 11 && q === 1) d.extra.iones.na = 1;
        if (existe && S.p === 17 && q === -1) d.extra.iones.cl = 1;
        if (d.extra.iones.na && d.extra.iones.cl) R.hecho('iones');
        R.guardar();
    }
    actualizarTabla();
    actualizarBotones();
    escribirFrase();
    comprobarOro();
}
function actualizarBotones() {
    const lim = { p: [1, Z_MAX], n: [0, maxN(S.p)], e: [0, maxE(S.p)] };
    ['p', 'n', 'e'].forEach(k => {
        const v = S[k];
        $('menos-' + k).disabled = v <= lim[k][0];
        $('mas-' + k).disabled = v >= lim[k][1];
    });
    const b = $('btn-esperar'), ok = puedeEsperar() && !S.zoomMapa;
    b.hidden = !ok;
    if (ok) {
        const corre = S.reloj && !S.reloj.pausa;
        const txt = corre ? '⏸ ' + i18n.t('Pausa') : '▶ ' + i18n.t(S.reloj ? 'Seguir' : 'Esperar');
        if (b.textContent !== txt) b.textContent = txt;
        b.setAttribute('aria-pressed', String(!!corre));
    }
    $('carril-aumento').hidden = S.vista !== 'escala' || S.zoomMapa;
    $('carril-vista').hidden = S.zoomMapa;
}
function marcarVista() {
    document.querySelectorAll('#carril-vista .carril-btn').forEach(b => { const on = b.dataset.vista === (S.vista === 'escala' ? 'escala' : S.modo); b.classList.toggle('active', on); b.setAttribute('aria-checked', String(on)); });
    document.querySelectorAll('#carril-aumento .carril-btn').forEach(b => { const on = +b.dataset.aumento === S.aumento; b.classList.toggle('active', on); b.setAttribute('aria-checked', String(on)); });
    document.body.classList.toggle('vista-escala', S.vista === 'escala');
    actualizarBotones();
}
function ponerVista(v) {
    if (v === S.vista) return;
    if (S.reloj) pararReloj();
    S.vista = v; S.zoomMapa = false;
    if (v === 'escala') { S.zoomLog = Math.log10(S.aumento); S._niSeVe = 0; }
    marcarVista(); colocarZoom();
    comprobarOro();
}
function ponerAumento(a) {
    if (!AUMENTOS.includes(a)) return;
    if (S.vista !== 'escala') ponerVista('escala');
    S.aumento = a; marcarVista();
    anunciar({ tag: 'aum-' + a, txt: i18n.t('Aumento {a}.', { a: numES(a) }) });
}
let FRASE = '';
function escribirFrase() {
    const h = `<strong>${i18n.t('Los protones deciden qué elemento es; los neutrones cambian su masa; los electrones, su carga.')}</strong><em>${i18n.t(S.vista === 'escala' ? 'Elige un aumento para viajar hacia el núcleo. Los puntos azules marcan la capa de cada electrón, no su tamaño.' : 'Añade o quita partículas con + y −, o pulsa una casilla de la tabla.')}</em>`;
    if (h !== FRASE) { FRASE = h; $('frase').innerHTML = h; }
}

// ═════════ EVENTOS ═════════
function iniciarEventos() {
    ['p', 'n', 'e'].forEach(k => {
        [['menos', -1], ['mas', 1]].forEach(([id, d]) => {
            const b = $(id + '-' + k);
            let timer = null, rep = false;
            const parar = () => { clearTimeout(timer); clearInterval(timer); timer = null; };
            b.addEventListener('pointerdown', (e) => {
                if (e.button) return; rep = false; parar();
                timer = setTimeout(() => { rep = true; timer = setInterval(() => { if (b.disabled) parar(); else cambiar(k, d); }, 85); }, 420);
            });
            ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, parar));
            b.addEventListener('click', () => { if (rep) { rep = false; return; } cambiar(k, d); });
        });
    });
    document.querySelectorAll('#carril-vista .carril-btn').forEach(b => b.addEventListener('click', () => {
        const v = b.dataset.vista;
        if (v === 'escala') { ponerVista('escala'); return; }
        const cambia = v !== S.modo; S.modo = v;
        if (S.vista !== 'ampliado') ponerVista('ampliado'); else marcarVista();
        if (cambia) anunciar({ tag: 'modo-' + v, txt: i18n.t(v === 'nube' ? 'Nube: el modelo actual. Los electrones no tienen trayectoria.' : 'Órbitas: el modelo de Bohr.') });
    }));
    document.querySelectorAll('#carril-aumento .carril-btn').forEach(b => b.addEventListener('click', () => ponerAumento(+b.dataset.aumento)));
    $('btn-esperar').addEventListener('click', alternarReloj);
    $('btn-reiniciar').addEventListener('click', reiniciar);
    $('zoom-mapa').addEventListener('click', () => { S.zoomMapa = !S.zoomMapa; colocarZoom(); actualizarBotones(); anunciar({ tag: 'mapa-' + Date.now(), txt: i18n.t(S.zoomMapa ? 'Mapa de núcleos ampliado. Esc para volver.' : 'Mapa de nuevo en su sitio.') }); });
    $('zoom-cerrar').addEventListener('click', () => { S.zoomMapa = false; colocarZoom(); actualizarBotones(); $('zoom-mapa').focus(); });
    iniciarPopover('btn-ayuda', 'panel-ayuda');
    iniciarEnlaceClase({ ruta: 'atomo-real', parametros: parametrosClase, nota: notaClase });
    document.querySelectorAll('[data-reenvia]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); $(b.dataset.reenvia).click(); }));
    const chk = $('check-pantalla');
    if (chk) chk.addEventListener('change', () => { try { if (chk.checked) document.documentElement.requestFullscreen(); else if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { /* nada */ } });
    document.addEventListener('keydown', (e) => {
        const tg = e.target, escribe = tg && (tg.tagName === 'INPUT' || tg.tagName === 'SELECT' || tg.tagName === 'TEXTAREA');
        if (escribe || e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === 'Escape' && S.zoomMapa) { S.zoomMapa = false; colocarZoom(); actualizarBotones(); return; }
        if (e.key === 'r' || e.key === 'R') { reiniciar(); return; }
        if (tg && tg.closest && tg.closest('#tabla')) return;
        if (S.vista === 'escala' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !(tg && tg.closest && tg.closest('.carril'))) {
            const i = AUMENTOS.indexOf(S.aumento) + (e.key === 'ArrowRight' ? 1 : -1);
            if (i >= 0 && i < AUMENTOS.length) { ponerAumento(AUMENTOS[i]); e.preventDefault(); }
        }
        if (e.key === ' ' && tg && tg.tagName === 'CANVAS' && puedeEsperar()) { alternarReloj(); e.preventDefault(); }
    });
    document.addEventListener('fullscreenchange', () => { if (chk) chk.checked = !!document.fullscreenElement; setTimeout(rehacerComposicion, 120); });
}

// ═════════ ENLACE PARA CLASE ═════════
// Los mismos nombres que lee aplicarUrl; la ruta y el panel los pone js/escena-comun.js (apartado 11).
function parametrosClase(p) {
    p.set('p', S.p); p.set('n', S.n);
    if (S.e !== S.p) p.set('e', S.e);
    if (S.vista !== 'escala' && S.modo === 'nube') p.set('electrones', 'nube');
    if (S.vista === 'escala') { p.set('escala', '1'); if (S.aumento !== 1) p.set('aumento', String(S.aumento)); }
}
function notaClase(partes) {
    const A = S.p + S.n, q = S.p - S.e;
    partes.push(isotopo(S.p, A) + (q ? ' (' + i18n.t('ion {ion}', { ion: ionTxt(S.p, q) }) + ')' : ''));
    if (S.vista === 'escala') partes.push(i18n.t('a escala real con {a} aumentos', { a: numES(S.aumento) }));
    else if (S.modo === 'nube') partes.push(i18n.t('con los electrones como nube'));
}
// Dirección con ajustes: los de la versión anterior (elemento, zoom) y los del «Enlace para clase»
function aplicarUrl() {
    const q = new URLSearchParams(location.search), si = (v) => ['1', 'si', 'sí', 'true'].includes(v);
    const num = (v) => { const n = parseInt(v, 10); return isFinite(n) ? n : null; };
    let p = null, n = null, e = null, esc = false, aum = null;
    S.cargando = true;   // lo que se prepara desde la dirección no cuenta para los retos ni el álbum
    aplicarParametrosUrl({
        tema: (v) => { const k = { simulaciencia: 'marca', marca: 'marca', claro: 'light', oscuro: 'dark', contraste: 'contrast' }[v]; const b = k && document.querySelector(`.theme-opt[data-theme="${k}"]`); if (b) b.click(); },
        elemento: (v) => { const x = ELEMENTOS.find(o => o.sim.toLowerCase() === v || o.nom.toLowerCase() === v || o.nom.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') === v.normalize('NFD').replace(/[̀-ͯ]/g, '')); if (x) p = x.Z; },
        p: (v) => { const k = num(v); if (k) p = k; },
        z: (v) => { const k = num(v); if (k) p = k; },
        n: (v) => { n = num(v); },
        e: (v) => { e = num(v); },
        a: (v) => { const k = num(v); if (k != null) S._aUrl = k; },
        escala: (v) => { esc = si(v); },
        vista: (v) => { if (v === 'escala') esc = true; if (v === 'nube' || v === 'orbitas') S.modo = v; },
        electrones: (v) => { if (v === 'nube' || v === 'orbitas' || v === 'órbitas') S.modo = v === 'nube' ? 'nube' : 'orbitas'; },
        aumento: (v) => { const k = num(v.replace(/\s/g, '')); if (AUMENTOS.includes(k)) { aum = k; esc = true; } },
        zoom: (v) => { const k = num(v); if (k > 0) { esc = true; aum = AUMENTOS[Math.min(4, k)]; } },
        intermedias: () => {},
        retos: (v) => { if (si(v)) abrirRetos(); },
    });
    if (p != null) {
        p = Math.max(1, Math.min(Z_DATOS, p));   // un enlace puede abrir el neptunio o el plutonio
        const nn = n != null ? n : S._aUrl != null ? S._aUrl - p : aComun(p) - p;
        construir(p, nn, e != null ? e : p, 'tabla');
    } else if (n != null || e != null) construir(S.p, n != null ? n : S.n, e != null ? e : S.e, 'tabla');
    // Inserciones de la versión anterior (solo elemento/zoom): abrían el átomo a escala real
    const NUEVOS = ['p', 'z', 'n', 'e', 'a', 'escala', 'vista', 'electrones', 'aumento'];
    if ((q.has('elemento') || q.has('zoom')) && !NUEVOS.some(k => q.has(k))) esc = true;
    if (esc) { ponerVista('escala'); if (aum) { S.aumento = aum; S.zoomLog = Math.log10(aum); marcarVista(); } } else marcarVista();
    S.cargando = false;
}


// ═════════ SELLO simulaciencia.es ═════════
function colocarSello() {
    const a = document.querySelector('.sc-sello'), esc = $('escena');
    if (!a || !esc) return;
    const panel = a.offsetParent || esc.parentElement;
    const re = esc.getBoundingClientRect(), rp = panel.getBoundingClientRect();
    const libre = re.left - rp.left, alto = a.offsetHeight || 22, largo = a.offsetWidth || 130;
    if (!esMovil() && libre >= alto + 16) {
        a.classList.add('sc-vertical');
        const cx = libre - 10 - alto / 2, cy = re.top - rp.top + re.height * 0.4;
        Object.assign(a.style, { left: (cx - largo / 2) + 'px', top: (cy - alto / 2) + 'px', right: 'auto', bottom: 'auto', transform: 'rotate(-90deg)' });
    } else {
        a.classList.remove('sc-vertical');
        ['left', 'top', 'right', 'bottom', 'transform'].forEach(k => { a.style[k] = ''; });
    }
}

// ── Móvil girado (escena-comun v1.6) ─────────────────────────────
// Lo principal, entero y grande; lo demás, en pestañas (rectángulos en unidades del lienzo de escritorio)
window.LETRA_APAISADO = true;
window.VISTAS_APAISADO = [
    { nombre: 'Experimento', x: 0, y: 0, w: 890, h: 546 },
    { nombre: 'Explicación', x: 890, y: 14, w: 440, h: 512 },
    // la tira de la tabla, a la mitad de ancho (casillas más estrechas): se lee al doble de tamaño
    { nombre: 'Tabla', x: 0, y: 546, w: 706, h: 140,
      entrar() { if (LAY && !LAY.m) { LAY.tabla = { x: 0, y: 552, w: 700, h: 128 }; colocarMandos(); $('tabla').classList.add('tabla-estrecha'); } },
      salir() { $('tabla').classList.remove('tabla-estrecha'); calcularEscena(); } },
];
