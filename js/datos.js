// ═══════════════════════════════════════════════════════════════════
//  DATOS DE «EL ÁTOMO POR DENTRO»
//  Elementos (Z = 1 a 94), capas de electrones, tamaño del átomo y del
//  núcleo, y los núcleos conocidos (estables y radiactivos). El neptunio y
//  el plutonio (Z = 93 y 94) solo están para que el uranio-237 y el
//  uranio-239 puedan desintegrarse: con + y − se llega hasta el uranio.
//
//  Fuentes: configuraciones electrónicas del estado fundamental (NIST);
//  radios atómicos calculados de Clementi, Raimondi y Reinhardt (1967),
//  iguales para todos los elementos, gases nobles incluidos (de Fr a Pu, que
//  no tienen ese dato, radio covalente de Cordero et al., 2008); abundancias
//  naturales (IUPAC CIAAW); semividas y modos de desintegración (NUBASE2020,
//  Kondev et al., 2021), redondeados. Los límites de los núcleos conocidos
//  son aproximados (de Z = 37 a 51, de 55 a 77 y 93‑94: los descubiertos
//  según NUBASE2020).
// ═══════════════════════════════════════════════════════════════════

const ELEMENTOS = ('H Hidrógeno|He Helio|Li Litio|Be Berilio|B Boro|C Carbono|N Nitrógeno|O Oxígeno|F Flúor|Ne Neón|' +
    'Na Sodio|Mg Magnesio|Al Aluminio|Si Silicio|P Fósforo|S Azufre|Cl Cloro|Ar Argón|K Potasio|Ca Calcio|' +
    'Sc Escandio|Ti Titanio|V Vanadio|Cr Cromo|Mn Manganeso|Fe Hierro|Co Cobalto|Ni Níquel|Cu Cobre|Zn Cinc|' +
    'Ga Galio|Ge Germanio|As Arsénico|Se Selenio|Br Bromo|Kr Kriptón|Rb Rubidio|Sr Estroncio|Y Itrio|Zr Circonio|' +
    'Nb Niobio|Mo Molibdeno|Tc Tecnecio|Ru Rutenio|Rh Rodio|Pd Paladio|Ag Plata|Cd Cadmio|In Indio|Sn Estaño|' +
    'Sb Antimonio|Te Telurio|I Yodo|Xe Xenón|Cs Cesio|Ba Bario|La Lantano|Ce Cerio|Pr Praseodimio|Nd Neodimio|' +
    'Pm Prometio|Sm Samario|Eu Europio|Gd Gadolinio|Tb Terbio|Dy Disprosio|Ho Holmio|Er Erbio|Tm Tulio|Yb Iterbio|' +
    'Lu Lutecio|Hf Hafnio|Ta Tántalo|W Wolframio|Re Renio|Os Osmio|Ir Iridio|Pt Platino|Au Oro|Hg Mercurio|' +
    'Tl Talio|Pb Plomo|Bi Bismuto|Po Polonio|At Astato|Rn Radón|Fr Francio|Ra Radio|Ac Actinio|Th Torio|' +
    'Pa Protactinio|U Uranio|Np Neptunio|Pu Plutonio').split('|').map((s, i) => { const [sim, nom] = s.split(' '); return { Z: i + 1, sim, nom }; });
const Z_MAX = 92;     // hasta aquí se llega con + y − (y con la tabla)
const Z_DATOS = 94;   // elementos con datos: los dos últimos, solo por desintegración
const elem = (Z) => ELEMENTOS[Z - 1];

// Elementos de la tabla de la escena: Z = 1 a 36, más el oro y el uranio
const Z_TABLA = Array.from({ length: 36 }, (_, i) => i + 1).concat([79, 92]);

// ── Capas de electrones ────────────────────────────────────────────
// Orden de llenado (Madelung) y las excepciones del estado fundamental
const ORBITALES = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p', '6s', '4f', '5d', '6p', '7s', '5f', '6d', '7p'];
const CAP_ORB = { s: 2, p: 6, d: 10, f: 14 };
const EXCEPCIONES = {   // [de, a, cuántos]
    24: ['4s', '3d', 1], 29: ['4s', '3d', 1], 41: ['5s', '4d', 1], 42: ['5s', '4d', 1], 44: ['5s', '4d', 1],
    45: ['5s', '4d', 1], 46: ['5s', '4d', 2], 47: ['5s', '4d', 1], 57: ['4f', '5d', 1], 58: ['4f', '5d', 1],
    64: ['4f', '5d', 1], 78: ['6s', '5d', 1], 79: ['6s', '5d', 1], 89: ['5f', '6d', 1], 90: ['5f', '6d', 2],
    91: ['5f', '6d', 1], 92: ['5f', '6d', 1], 93: ['5f', '6d', 1],
};
const NOMBRES_CAPA = ['K', 'L', 'M', 'N', 'O', 'P', 'Q'];
// Electrones de cada capa del átomo neutro de número atómico Z
function capasNeutro(Z) {
    const occ = {}; let q = Z;
    for (const o of ORBITALES) { if (q <= 0) break; const k = Math.min(q, CAP_ORB[o[1]]); occ[o] = k; q -= k; }
    const ex = EXCEPCIONES[Z];
    if (ex) { occ[ex[0]] -= ex[2]; occ[ex[1]] = (occ[ex[1]] || 0) + ex[2]; }
    const capas = [];
    Object.entries(occ).forEach(([o, k]) => { const n = +o[0]; while (capas.length < n) capas.push(0); capas[n - 1] += k; });
    while (capas.length && !capas[capas.length - 1]) capas.pop();
    return capas;
}
// Capas con p protones y e electrones: el ion pierde los electrones de la
// capa más externa y los gana en ella (si está llena, en la siguiente)
function capasDe(p, e) {
    const c = capasNeutro(Math.max(1, p));
    let d = e - p;
    while (d < 0 && c.length) { c[c.length - 1]--; d++; if (!c[c.length - 1]) c.pop(); }
    while (d > 0) {
        const i = c.length - 1, tope = i === 0 ? 2 : 8;
        if (i < 0 || c[i] >= tope) c.push(0);
        c[c.length - 1]++; d--;
    }
    if (p === 0) return [];
    return c;
}

// ── Tamaño del átomo (radio, en pm) y del núcleo (radio, en fm) ──
const RADIO_PM = [53, 31, 167, 112, 87, 67, 56, 48, 42, 38, 190, 145, 118, 111, 98, 88, 79, 71, 243, 194,
    184, 176, 171, 166, 161, 156, 152, 149, 145, 142, 136, 125, 114, 103, 94, 88, 265, 219, 212, 206,
    198, 190, 183, 178, 173, 169, 165, 161, 156, 145, 133, 123, 115, 108, 298, 253, 226, 210, 247, 206,
    205, 238, 231, 233, 225, 228, 226, 226, 222, 222, 217, 208, 200, 193, 188, 185, 180, 177, 174, 171,
    156, 154, 143, 135, 127, 120, 260, 221, 215, 206, 200, 196, 190, 187];
const radioAtomoPm = (Z) => RADIO_PM[Math.max(1, Math.min(Z_DATOS, Z)) - 1];
// r = 1,2 · A^(1/3) fm; el protón solo (hidrógeno‑1): 0,84 fm
const radioNucleoFm = (A) => A <= 1 ? 0.84 : 1.2 * Math.cbrt(A);

// ── Núcleos ───────────────────────────────────────────────────────
// Núcleos conocidos de Z = 1 a 10, uno a uno (neutrones N); los demás «no existen»
const NUC_LIGEROS = {
    1: [0, 1, 2], 2: [1, 2, 4, 6], 3: [3, 4, 5, 6, 8], 4: [3, 4, 5, 6, 7, 8, 10], 5: [3, 4, 5, 6, 7, 8, 9, 10, 12, 14],
    6: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16], 7: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
    8: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], 9: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22],
    10: [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 24],
};
// De Z = 11 en adelante: número másico del más ligero y del más pesado conocidos
const NUC_RANGO = {
    11: [20, 37], 12: [20, 40], 13: [22, 42], 14: [22, 44], 15: [26, 46], 16: [27, 49], 17: [30, 51], 18: [31, 53],
    19: [34, 56], 20: [35, 58], 21: [39, 61], 22: [39, 64], 23: [43, 66], 24: [43, 68], 25: [46, 71], 26: [45, 74],
    27: [50, 76], 28: [48, 79], 29: [54, 82], 30: [54, 83], 31: [60, 86], 32: [60, 89], 33: [64, 92], 34: [64, 94],
    35: [68, 97], 36: [67, 101], 37: [72, 104], 38: [73, 107], 39: [76, 109], 40: [77, 113], 41: [82, 116], 42: [81, 119],
    43: [86, 122], 44: [85, 125], 45: [90, 128], 46: [90, 131], 47: [92, 132], 48: [94, 134], 49: [96, 137], 50: [99, 140],
    51: [103, 142], 52: [104, 142], 53: [108, 147], 54: [108, 150], 55: [112, 152], 56: [114, 154], 57: [117, 157], 58: [121, 158],
    59: [121, 161], 60: [125, 163], 61: [128, 165], 62: [129, 168], 63: [130, 169], 64: [135, 172], 65: [135, 174], 66: [139, 176],
    67: [140, 178], 68: [143, 180], 69: [144, 181], 70: [149, 185], 71: [150, 188], 72: [153, 190], 73: [155, 194], 74: [157, 197],
    75: [159, 199], 76: [161, 203], 77: [166, 205], 78: [165, 208], 79: [169, 210],
    80: [171, 216], 81: [176, 216], 82: [178, 220], 83: [184, 224], 84: [186, 227], 85: [191, 229], 86: [193, 231], 87: [197, 233], 88: [201, 234], 89: [205, 236], 90: [208, 238], 91: [211, 239], 92: [214, 242],
    93: [219, 244], 94: [228, 247],
};
const Z_CON_DATOS = (Z) => Z <= 10 || NUC_RANGO[Z] != null;

// Isótopos estables y su abundancia natural (%). «ep»: radiactivo con una
// semivida tan larga (más de 10¹⁸ años) que en la práctica es estable.
// (El tántalo-180 natural es un estado excitado, el 180mTa, que nunca se ha visto
// desintegrarse; el estado fundamental dura 8 horas.)
const ESTABLES = {
    1: { 1: 99.98, 2: 0.02 }, 2: { 3: 0.0002, 4: 99.9998 }, 3: { 6: 7.6, 7: 92.4 }, 4: { 9: 100 }, 5: { 10: 19.9, 11: 80.1 },
    6: { 12: 98.9, 13: 1.1 }, 7: { 14: 99.6, 15: 0.4 }, 8: { 16: 99.76, 17: 0.04, 18: 0.2 }, 9: { 19: 100 },
    10: { 20: 90.5, 21: 0.27, 22: 9.25 }, 11: { 23: 100 }, 12: { 24: 79, 25: 10, 26: 11 }, 13: { 27: 100 },
    14: { 28: 92.2, 29: 4.7, 30: 3.1 }, 15: { 31: 100 }, 16: { 32: 95, 33: 0.75, 34: 4.25, 36: 0.01 },
    17: { 35: 75.8, 37: 24.2 }, 18: { 36: 0.34, 38: 0.06, 40: 99.6 }, 19: { 39: 93.3, 41: 6.7 },
    20: { 40: 96.9, 42: 0.65, 43: 0.14, 44: 2.1, 46: 0.004, 48: 0.19 }, 21: { 45: 100 },
    22: { 46: 8.25, 47: 7.44, 48: 73.7, 49: 5.41, 50: 5.18 }, 23: { 51: 99.75 }, 24: { 50: 4.35, 52: 83.8, 53: 9.5, 54: 2.37 },
    25: { 55: 100 }, 26: { 54: 5.8, 56: 91.8, 57: 2.1, 58: 0.28 }, 27: { 59: 100 },
    28: { 58: 68.1, 60: 26.2, 61: 1.14, 62: 3.63, 64: 0.93 }, 29: { 63: 69.2, 65: 30.8 },
    30: { 64: 49.2, 66: 27.7, 67: 4, 68: 18.5, 70: 0.6 }, 31: { 69: 60.1, 71: 39.9 },
    32: { 70: 20.5, 72: 27.4, 73: 7.8, 74: 36.5, 76: 7.8 }, 33: { 75: 100 },
    34: { 74: 0.9, 76: 9.4, 77: 7.6, 78: 23.8, 80: 49.6, 82: 8.7 }, 35: { 79: 50.7, 81: 49.3 },
    36: { 78: 0.36, 80: 2.3, 82: 11.6, 83: 11.5, 84: 57, 86: 17.3 },
    37: { 85: 72.17 }, 38: { 84: 0.56, 86: 9.86, 87: 7, 88: 82.58 }, 39: { 89: 100 },
    40: { 90: 51.45, 91: 11.22, 92: 17.15, 94: 17.38, 96: 2.8 }, 41: { 93: 100 },
    42: { 92: 14.65, 94: 9.19, 95: 15.87, 96: 16.67, 97: 9.58, 98: 24.29, 100: 9.74 },
    44: { 96: 5.54, 98: 1.87, 99: 12.76, 100: 12.6, 101: 17.06, 102: 31.55, 104: 18.62 }, 45: { 103: 100 },
    46: { 102: 1.02, 104: 11.14, 105: 22.33, 106: 27.33, 108: 26.46, 110: 11.72 }, 47: { 107: 51.84, 109: 48.16 },
    48: { 106: 1.25, 108: 0.89, 110: 12.47, 111: 12.8, 112: 24.11, 114: 28.75, 116: 7.51 }, 49: { 113: 4.28 },
    50: { 112: 0.97, 114: 0.66, 115: 0.34, 116: 14.54, 117: 7.68, 118: 24.22, 119: 8.59, 120: 32.58, 122: 4.63, 124: 5.79 },
    51: { 121: 57.21, 123: 42.79 },
    52: { 120: 0.09, 122: 2.55, 123: 0.89, 124: 4.74, 125: 7.07, 126: 18.84, 128: 31.74, 130: 34.08 },
    53: { 127: 100 }, 54: { 124: 0.1, 126: 0.09, 128: 1.9, 129: 26.4, 130: 4.1, 131: 21.2, 132: 26.9, 134: 10.4, 136: 8.9 },
    55: { 133: 100 }, 56: { 130: 0.11, 132: 0.1, 134: 2.42, 135: 6.59, 136: 7.85, 137: 11.23, 138: 71.7 }, 57: { 139: 99.911 },
    58: { 136: 0.19, 138: 0.25, 140: 88.45, 142: 11.11 }, 59: { 141: 100 },
    60: { 142: 27.15, 143: 12.17, 145: 8.29, 146: 17.19, 148: 5.76, 150: 5.64 },
    62: { 144: 3.08, 149: 13.82, 150: 7.37, 152: 26.74, 154: 22.74 }, 63: { 151: 47.81, 153: 52.19 },
    64: { 154: 2.18, 155: 14.8, 156: 20.47, 157: 15.65, 158: 24.84, 160: 21.86 }, 65: { 159: 100 },
    66: { 156: 0.056, 158: 0.095, 160: 2.33, 161: 18.89, 162: 25.48, 163: 24.9, 164: 28.26 }, 67: { 165: 100 },
    68: { 162: 0.14, 164: 1.6, 166: 33.5, 167: 22.87, 168: 26.98, 170: 14.91 }, 69: { 169: 100 },
    70: { 168: 0.12, 170: 2.98, 171: 14.09, 172: 21.69, 173: 16.1, 174: 32.03, 176: 13 }, 71: { 175: 97.4 },
    72: { 176: 5.26, 177: 18.6, 178: 27.28, 179: 13.62, 180: 35.08 }, 73: { 180: 0.012, 181: 99.988 },
    74: { 180: 0.12, 182: 26.5, 183: 14.31, 184: 30.64, 186: 28.43 }, 75: { 185: 37.4 },
    76: { 187: 1.96, 188: 13.24, 189: 16.15, 190: 26.26, 192: 40.78 }, 77: { 191: 37.3, 193: 62.7 },
    78: { 192: 0.78, 194: 32.9, 195: 33.8, 196: 25.2, 198: 7.4 }, 79: { 197: 100 },
    80: { 196: 0.15, 198: 9.97, 199: 16.87, 200: 23.1, 201: 13.18, 202: 29.86, 204: 6.87 }, 81: { 203: 29.5, 205: 70.5 },
    82: { 204: 1.4, 206: 24.1, 207: 22.1, 208: 52.4 }, 83: { 209: 100 },
};
const EN_LA_PRACTICA = {
    '20-48': 1, '32-76': 1, '34-82': 1, '36-78': 1, '40-96': 1, '42-100': 1, '48-116': 1, '52-128': 1, '52-130': 1, '54-124': 1,
    '54-136': 1, '60-150': 1, '63-151': 1, '74-180': 1, '83-209': 1,
};

// Radiactivos con datos: semivida en segundos, modo y, si hay, su uso.
// Modos: b- (beta menos), b+ (beta más), ce (captura electrónica), a (alfa);
// con varios caminos, [[modo, probabilidad], …]. nat: está en la naturaleza.
// «b+» si emite positrones de forma apreciable (desde un 2 % más o menos), aunque
// domine la captura; «ce» si casi todo es captura. Se omiten las ramas de menos
// de un 3 %. Cada radiactivo lleva a un estable o a otro radiactivo de la lista.
const AN = 3.15576e7, DIA = 86400, HORA = 3600, MIN = 60;
const RADIACTIVOS = {
    'H-3': [12.32 * AN, 'b-', 0, 'Tritio: ilumina relojes y señales de salida sin pilas'],
    'He-6': [0.81, 'b-'], 'He-8': [0.12, 'b-'], 'Li-8': [0.84, 'b-'], 'Li-9': [0.18, 'b-'], 'Li-11': [0.009, 'b-'],
    'Be-7': [53.2 * DIA, 'ce', 1], 'Be-8': [8.2e-17, 'a'], 'Be-10': [1.39e6 * AN, 'b-', 1], 'Be-11': [13.8, 'b-'], 'Be-12': [0.021, 'b-'], 'Be-14': [0.0044, 'b-'],
    'B-8': [0.77, 'b+'], 'B-12': [0.0202, 'b-'], 'B-13': [0.0174, 'b-'], 'B-14': [0.0124, 'b-'],
    'C-9': [0.127, 'b+'], 'C-10': [19.3, 'b+'], 'C-11': [20.4 * MIN, 'b+', 0, 'El carbono-11 se usa en escáneres PET'],
    'C-14': [5730 * AN, 'b-', 1, 'El carbono-14 sirve para datar restos de seres vivos'], 'C-15': [2.45, 'b-'], 'C-16': [0.75, 'b-'],
    'N-12': [0.011, 'b+'], 'N-13': [9.97 * MIN, 'b+', 0, 'El nitrógeno-13 se usa en escáneres PET'], 'N-16': [7.13, 'b-'], 'N-17': [4.17, 'b-'], 'N-18': [0.62, 'b-'],
    'O-13': [0.0086, 'b+'], 'O-14': [70.6, 'b+'], 'O-15': [2.04 * MIN, 'b+', 0, 'El oxígeno-15 se usa en escáneres PET'], 'O-19': [26.9, 'b-'], 'O-20': [13.5, 'b-'],
    'F-17': [64.5, 'b+'], 'F-18': [109.8 * MIN, 'b+', 0, 'El flúor-18 es el más usado en los escáneres PET'], 'F-20': [11.0, 'b-'], 'F-21': [4.16, 'b-'],
    'Ne-18': [1.67, 'b+'], 'Ne-19': [17.2, 'b+'], 'Ne-23': [37.2, 'b-'], 'Ne-24': [3.38 * MIN, 'b-'],
    'Na-21': [22.5, 'b+'], 'Na-22': [2.60 * AN, 'b+'], 'Na-24': [15.0 * HORA, 'b-'], 'Na-25': [59.1, 'b-'],
    'Mg-23': [11.3, 'b+'], 'Mg-27': [9.46 * MIN, 'b-'], 'Mg-28': [20.9 * HORA, 'b-'],
    'Al-25': [7.18, 'b+'], 'Al-26': [7.17e5 * AN, 'b+'], 'Al-28': [2.24 * MIN, 'b-'], 'Al-29': [6.56 * MIN, 'b-'],
    'Si-27': [4.15, 'b+'], 'Si-31': [2.62 * HORA, 'b-'], 'Si-32': [153 * AN, 'b-'],
    'P-30': [2.50 * MIN, 'b+'], 'P-32': [14.3 * DIA, 'b-', 0, 'El fósforo-32 sirve para seguir moléculas en biología'], 'P-33': [25.3 * DIA, 'b-'],
    'S-31': [2.57, 'b+'], 'S-35': [87.4 * DIA, 'b-'], 'S-37': [5.05 * MIN, 'b-'],
    'Cl-34': [1.53, 'b+'], 'Cl-36': [3.01e5 * AN, 'b-', 1], 'Cl-38': [37.2 * MIN, 'b-'],
    'Ar-37': [35.0 * DIA, 'ce'], 'Ar-39': [269 * AN, 'b-', 1], 'Ar-41': [1.83 * HORA, 'b-'], 'Ar-42': [32.9 * AN, 'b-'],
    'K-38': [7.64 * MIN, 'b+'], 'K-40': [1.25e9 * AN, [['b-', 0.893], ['ce', 0.107]], 1, 'El potasio-40 está en tu cuerpo y en los plátanos'], 'K-42': [12.4 * HORA, 'b-'], 'K-43': [22.3 * HORA, 'b-'],
    'Ca-39': [0.86, 'b+'], 'Ca-41': [9.94e4 * AN, 'ce'], 'Ca-45': [163 * DIA, 'b-'], 'Ca-47': [4.54 * DIA, 'b-'], 'Ca-49': [8.72 * MIN, 'b-'],
    'Sc-44': [4.04 * HORA, 'b+'], 'Sc-46': [83.8 * DIA, 'b-'], 'Sc-47': [3.35 * DIA, 'b-'], 'Sc-48': [1.82 * DIA, 'b-'], 'Sc-49': [57.2 * MIN, 'b-'],
    'Ti-44': [60 * AN, 'ce'], 'Ti-45': [3.08 * HORA, 'b+'], 'Ti-51': [5.76 * MIN, 'b-'],
    'V-48': [16.0 * DIA, 'b+'], 'V-49': [330 * DIA, 'ce'], 'V-50': [2.7e17 * AN, [['ce', 0.83], ['b-', 0.17]], 1], 'V-52': [3.74 * MIN, 'b-'],
    'Cr-48': [21.6 * HORA, 'ce'], 'Cr-49': [42.3 * MIN, 'b+'], 'Cr-51': [27.7 * DIA, 'ce'], 'Cr-55': [3.5 * MIN, 'b-'],
    'Mn-52': [5.59 * DIA, 'b+'], 'Mn-53': [3.7e6 * AN, 'ce'], 'Mn-54': [312 * DIA, 'ce'], 'Mn-56': [2.58 * HORA, 'b-'],
    'Fe-52': [8.28 * HORA, 'b+'], 'Fe-55': [2.74 * AN, 'ce'], 'Fe-59': [44.5 * DIA, 'b-'], 'Fe-60': [2.6e6 * AN, 'b-'],
    'Co-55': [17.5 * HORA, 'b+'], 'Co-56': [77.2 * DIA, 'b+'], 'Co-57': [272 * DIA, 'ce'], 'Co-58': [70.9 * DIA, 'b+'],
    'Co-60': [5.27 * AN, 'b-', 0, 'El cobalto-60 se usa en radioterapia y para esterilizar material médico'], 'Co-61': [1.65 * HORA, 'b-'],
    'Ni-56': [6.08 * DIA, 'ce'], 'Ni-57': [1.48 * DIA, 'b+'], 'Ni-59': [7.6e4 * AN, 'ce'], 'Ni-63': [101 * AN, 'b-'], 'Ni-65': [2.52 * HORA, 'b-'],
    'Cu-61': [3.34 * HORA, 'b+'], 'Cu-62': [9.67 * MIN, 'b+'], 'Cu-64': [12.7 * HORA, [['b+', 0.615], ['b-', 0.385]]], 'Cu-66': [5.12 * MIN, 'b-'], 'Cu-67': [2.58 * DIA, 'b-'],
    'Zn-62': [9.19 * HORA, 'b+'], 'Zn-63': [38.5 * MIN, 'b+'], 'Zn-65': [244 * DIA, 'ce'], 'Zn-69': [56.4 * MIN, 'b-'], 'Zn-72': [1.94 * DIA, 'b-'],
    'Ga-66': [9.49 * HORA, 'b+'], 'Ga-67': [3.26 * DIA, 'ce'], 'Ga-68': [67.7 * MIN, 'b+', 0, 'El galio-68 se usa en escáneres PET'], 'Ga-70': [21.1 * MIN, 'b-'], 'Ga-72': [14.1 * HORA, 'b-'],
    'Ge-68': [271 * DIA, 'ce'], 'Ge-69': [1.63 * DIA, 'b+'], 'Ge-71': [11.4 * DIA, 'ce'], 'Ge-75': [82.8 * MIN, 'b-'], 'Ge-77': [11.3 * HORA, 'b-'],
    'As-71': [2.72 * DIA, 'b+'], 'As-72': [1.08 * DIA, 'b+'], 'As-73': [80.3 * DIA, 'ce'], 'As-74': [17.8 * DIA, 'b+'], 'As-76': [1.09 * DIA, 'b-'], 'As-77': [1.62 * DIA, 'b-'],
    'Se-72': [8.4 * DIA, 'ce'], 'Se-73': [7.15 * HORA, 'b+'], 'Se-75': [120 * DIA, 'ce'], 'Se-79': [3.27e5 * AN, 'b-'], 'Se-81': [18.5 * MIN, 'b-'],
    'Br-76': [16.2 * HORA, 'b+'], 'Br-77': [2.38 * DIA, 'ce'], 'Br-80': [17.7 * MIN, 'b-'], 'Br-82': [1.47 * DIA, 'b-'],
    'Kr-79': [1.46 * DIA, 'b+'], 'Kr-81': [2.29e5 * AN, 'ce'], 'Kr-85': [10.7 * AN, 'b-'], 'Kr-87': [76.3 * MIN, 'b-'],
    'Rb-82': [1.26 * MIN, 'b+', 0, 'El rubidio-82 se usa en escáneres PET del corazón'], 'Rb-83': [86.2 * DIA, 'ce'], 'Rb-86': [18.6 * DIA, 'b-'],
    'Rb-87': [4.97e10 * AN, 'b-', 1], 'Rb-88': [17.8 * MIN, 'b-'],
    'Sr-82': [25.4 * DIA, 'ce'], 'Sr-85': [64.8 * DIA, 'ce'], 'Sr-89': [50.6 * DIA, 'b-', 0, 'El estroncio-89 alivia el dolor de los tumores en los huesos'],
    'Sr-90': [28.9 * AN, 'b-', 0, 'El estroncio-90, un residuo de la fisión, se acumula en los huesos'],
    'Y-86': [14.7 * HORA, 'b+'], 'Y-88': [107 * DIA, 'ce'], 'Y-90': [2.67 * DIA, 'b-', 0, 'El itrio-90 se usa para tratar tumores del hígado'], 'Y-91': [58.5 * DIA, 'b-'],
    'Zr-88': [83.4 * DIA, 'ce'], 'Zr-89': [3.27 * DIA, 'b+'], 'Zr-93': [1.61e6 * AN, 'b-'], 'Zr-95': [64.0 * DIA, 'b-'],
    'Nb-90': [14.6 * HORA, 'b+'], 'Nb-91': [680 * AN, 'ce'], 'Nb-92': [3.47e7 * AN, 'ce'], 'Nb-94': [2.04e4 * AN, 'b-'], 'Nb-95': [35.0 * DIA, 'b-'],
    'Mo-93': [4.0e3 * AN, 'ce'], 'Mo-99': [2.75 * DIA, 'b-', 0, 'Del molibdeno-99 se obtiene en los hospitales el tecnecio-99m'], 'Mo-101': [14.6 * MIN, 'b-'],
    'Tc-97': [4.21e6 * AN, 'ce'], 'Tc-98': [4.2e6 * AN, 'b-'], 'Tc-99': [2.11e5 * AN, 'b-', 0, 'Su forma excitada, el tecnecio-99m, es clave en imagen médica'], 'Tc-101': [14.2 * MIN, 'b-'],
    'Ru-97': [2.84 * DIA, 'ce'], 'Ru-103': [39.2 * DIA, 'b-'], 'Ru-105': [4.44 * HORA, 'b-'], 'Ru-106': [372 * DIA, 'b-'],
    'Rh-100': [20.8 * HORA, [['ce', 0.951], ['b+', 0.049]]], 'Rh-101': [4.07 * AN, 'ce'], 'Rh-104': [42.3, 'b-'], 'Rh-105': [35.3 * HORA, 'b-'], 'Rh-106': [30.1, 'b-'],
    'Pd-100': [3.63 * DIA, 'ce'], 'Pd-103': [17.0 * DIA, 'ce'], 'Pd-107': [6.5e6 * AN, 'b-'], 'Pd-109': [13.6 * HORA, 'b-'], 'Pd-112': [21.0 * HORA, 'b-'],
    'Ag-106': [24.0 * MIN, 'b+'], 'Ag-108': [2.38 * MIN, 'b-'], 'Ag-111': [7.43 * DIA, 'b-'], 'Ag-112': [3.13 * HORA, 'b-'],
    'Cd-107': [6.50 * HORA, 'ce'], 'Cd-109': [461 * DIA, 'ce'], 'Cd-113': [8.04e15 * AN, 'b-', 1], 'Cd-115': [2.23 * DIA, 'b-'],
    'In-111': [2.80 * DIA, 'ce'], 'In-114': [71.9, 'b-'], 'In-115': [4.41e14 * AN, 'b-', 1], 'In-117': [43.2 * MIN, 'b-'],
    'Sn-113': [115 * DIA, 'ce'], 'Sn-121': [27.0 * HORA, 'b-'], 'Sn-123': [129 * DIA, 'b-'], 'Sn-125': [9.63 * DIA, 'b-'], 'Sn-126': [2.3e5 * AN, 'b-'],
    'Sb-118': [3.6 * MIN, 'b+'], 'Sb-119': [38.2 * HORA, 'ce'], 'Sb-122': [2.72 * DIA, 'b-'], 'Sb-124': [60.2 * DIA, 'b-'], 'Sb-125': [2.76 * AN, 'b-'],
    'Sb-126': [12.4 * DIA, 'b-'], 'Sb-127': [3.85 * DIA, 'b-'],
    'Te-118': [6.0 * DIA, 'ce'], 'Te-119': [16.1 * HORA, 'b+'], 'Te-121': [19.2 * DIA, 'ce'], 'Te-127': [9.35 * HORA, 'b-'], 'Te-129': [69.6 * MIN, 'b-'], 'Te-131': [25 * MIN, 'b-'], 'Te-132': [3.2 * DIA, 'b-'],
    'I-123': [13.2 * HORA, 'ce', 0, 'El yodo-123 sirve para hacer imágenes del tiroides'], 'I-124': [4.18 * DIA, 'b+'], 'I-125': [59.4 * DIA, 'ce', 0, 'El yodo-125 se usa en braquiterapia contra el cáncer'],
    'I-126': [12.9 * DIA, [['ce', 0.53], ['b-', 0.47]]], 'I-129': [1.57e7 * AN, 'b-'], 'I-131': [8.02 * DIA, 'b-', 0, 'El yodo-131 se usa para tratar el tiroides'], 'I-132': [2.30 * HORA, 'b-'], 'I-133': [20.8 * HORA, 'b-'],
    'Xe-127': [36.3 * DIA, 'ce'], 'Xe-133': [5.25 * DIA, 'b-'], 'Xe-135': [9.14 * HORA, 'b-'],
    'Cs-131': [9.69 * DIA, 'ce'], 'Cs-134': [2.07 * AN, 'b-'], 'Cs-135': [1.33e6 * AN, 'b-'], 'Cs-136': [13.0 * DIA, 'b-'],
    'Cs-137': [30.0 * AN, 'b-', 0, 'El cesio-137 de Chernóbil y Fukushima aún contamina el suelo'],
    'Ba-131': [11.5 * DIA, 'ce'], 'Ba-133': [10.5 * AN, 'ce'], 'Ba-139': [82.9 * MIN, 'b-'], 'Ba-140': [12.8 * DIA, 'b-'],
    'La-137': [6e4 * AN, 'ce'], 'La-138': [1.03e11 * AN, [['ce', 0.655], ['b-', 0.345]], 1], 'La-140': [1.68 * DIA, 'b-'], 'La-141': [3.92 * HORA, 'b-'],
    'Ce-139': [138 * DIA, 'ce'], 'Ce-141': [32.5 * DIA, 'b-'], 'Ce-143': [33.0 * HORA, 'b-'], 'Ce-144': [285 * DIA, 'b-'],
    'Pr-140': [3.39 * MIN, [['ce', 0.513], ['b+', 0.487]]], 'Pr-142': [19.1 * HORA, 'b-'], 'Pr-143': [13.6 * DIA, 'b-'], 'Pr-144': [17.3 * MIN, 'b-'], 'Pr-145': [5.98 * HORA, 'b-'],
    'Nd-140': [3.37 * DIA, 'ce'], 'Nd-144': [2.29e15 * AN, 'a', 1], 'Nd-147': [11.0 * DIA, 'b-'], 'Nd-149': [1.73 * HORA, 'b-'],
    'Pm-143': [265 * DIA, 'ce'], 'Pm-144': [363 * DIA, 'ce'], 'Pm-145': [17.7 * AN, 'ce'], 'Pm-147': [2.62 * AN, 'b-'], 'Pm-149': [2.21 * DIA, 'b-'],
    'Sm-145': [340 * DIA, 'ce'], 'Sm-147': [1.07e11 * AN, 'a', 1], 'Sm-148': [6.3e15 * AN, 'a', 1], 'Sm-151': [94.6 * AN, 'b-'],
    'Sm-153': [1.93 * DIA, 'b-', 0, 'El samario-153 alivia el dolor de los tumores en los huesos'],
    'Eu-149': [93.1 * DIA, 'ce'], 'Eu-152': [13.5 * AN, [['ce', 0.721], ['b-', 0.279]]], 'Eu-154': [8.59 * AN, 'b-'], 'Eu-155': [4.74 * AN, 'b-'],
    'Gd-148': [71.3 * AN, 'a'], 'Gd-151': [124 * DIA, 'ce'], 'Gd-152': [1.08e14 * AN, 'a', 1], 'Gd-153': [241 * DIA, 'ce'], 'Gd-159': [18.5 * HORA, 'b-'],
    'Tb-155': [5.32 * DIA, 'ce'], 'Tb-157': [71 * AN, 'ce'], 'Tb-160': [72.3 * DIA, 'b-'], 'Tb-161': [6.95 * DIA, 'b-'],
    'Dy-159': [144 * DIA, 'ce'], 'Dy-165': [2.33 * HORA, 'b-'], 'Dy-166': [3.40 * DIA, 'b-'],
    'Ho-161': [2.48 * HORA, 'ce'], 'Ho-163': [4570 * AN, 'ce'], 'Ho-166': [26.8 * HORA, 'b-'], 'Ho-167': [3.1 * HORA, 'b-'],
    'Er-165': [10.4 * HORA, 'ce'], 'Er-169': [9.39 * DIA, 'b-'], 'Er-171': [7.52 * HORA, 'b-'], 'Er-172': [2.05 * DIA, 'b-'],
    'Tm-167': [9.25 * DIA, 'ce'], 'Tm-170': [129 * DIA, 'b-'], 'Tm-171': [1.92 * AN, 'b-'], 'Tm-172': [2.65 * DIA, 'b-'],
    'Yb-169': [32.0 * DIA, 'ce'], 'Yb-175': [4.19 * DIA, 'b-'], 'Yb-177': [1.91 * HORA, 'b-'],
    'Lu-173': [1.37 * AN, 'ce'], 'Lu-176': [3.70e10 * AN, 'b-', 1], 'Lu-177': [6.64 * DIA, 'b-', 0, 'El lutecio-177 se usa contra algunos tumores'],
    'Hf-174': [2.0e15 * AN, 'a', 1], 'Hf-175': [70.7 * DIA, 'ce'], 'Hf-181': [42.4 * DIA, 'b-'], 'Hf-182': [8.9e6 * AN, 'b-'],
    'Ta-179': [1.82 * AN, 'ce'], 'Ta-182': [115 * DIA, 'b-'], 'Ta-183': [5.1 * DIA, 'b-'],
    'W-181': [121 * DIA, 'ce'], 'W-185': [75.1 * DIA, 'b-'], 'W-187': [23.8 * HORA, 'b-'], 'W-188': [69.8 * DIA, 'b-'],
    'Re-183': [70.0 * DIA, 'ce'], 'Re-186': [3.72 * DIA, [['b-', 0.925], ['ce', 0.075]]], 'Re-187': [4.16e10 * AN, 'b-', 1], 'Re-188': [17.0 * HORA, 'b-'],
    'Os-184': [1.12e13 * AN, 'a', 1], 'Os-185': [93.0 * DIA, 'ce'], 'Os-186': [2.0e15 * AN, 'a', 1], 'Os-191': [15.0 * DIA, 'b-'], 'Os-194': [6.0 * AN, 'b-'],
    'Ir-188': [41.5 * HORA, 'ce'], 'Ir-189': [13.2 * DIA, 'ce'], 'Ir-190': [11.8 * DIA, 'ce'],
    'Ir-192': [73.8 * DIA, [['b-', 0.952], ['ce', 0.048]], 0, 'El iridio-192 se usa en braquiterapia y para revisar soldaduras'], 'Ir-194': [19.4 * HORA, 'b-'],
    'Pt-188': [10.2 * DIA, 'ce'], 'Pt-190': [6.5e11 * AN, 'a', 1], 'Pt-191': [2.83 * DIA, 'ce'], 'Pt-193': [50 * AN, 'ce'], 'Pt-197': [19.9 * HORA, 'b-'],
    'Au-194': [38.0 * HORA, 'b+'], 'Au-195': [186 * DIA, 'ce'], 'Au-196': [6.17 * DIA, [['ce', 0.93], ['b-', 0.07]]],
    'Au-198': [2.70 * DIA, 'b-', 0, 'El oro-198 se usa en medicina contra algunos tumores'], 'Au-199': [3.14 * DIA, 'b-'],
    'Hg-194': [444 * AN, 'ce'], 'Hg-197': [2.67 * DIA, 'ce'], 'Hg-203': [46.6 * DIA, 'b-'],
    'Tl-209': [2.16 * MIN, 'b-'], 'Pb-209': [3.24 * HORA, 'b-'], 'Bi-207': [31.2 * AN, 'ce'], 'Bi-213': [45.6 * MIN, 'b-'], 'Po-211': [0.516, 'a'], 'Po-213': [3.7e-6, 'a'],
    'At-217': [0.0326, 'a'], 'Rn-218': [0.0338, 'a'], 'Fr-221': [4.80 * MIN, 'a'], 'Ra-222': [33.6, 'a'],
    'Tl-201': [3.04 * DIA, 'ce', 0, 'El talio-201 sirve para ver cómo le llega la sangre al corazón'], 'Tl-204': [3.78 * AN, 'b-'], 'Tl-207': [4.77 * MIN, 'b-', 1], 'Tl-208': [3.05 * MIN, 'b-', 1],
    'Pb-210': [22.2 * AN, 'b-', 1], 'Pb-211': [36.1 * MIN, 'b-', 1], 'Pb-212': [10.6 * HORA, 'b-', 1], 'Pb-214': [26.8 * MIN, 'b-', 1],
    'Bi-210': [5.01 * DIA, 'b-', 1], 'Bi-211': [2.14 * MIN, 'a', 1], 'Bi-212': [60.6 * MIN, [['b-', 0.64], ['a', 0.36]], 1], 'Bi-214': [19.9 * MIN, 'b-', 1],
    'Po-210': [138 * DIA, 'a', 1], 'Po-212': [2.9e-7, 'a', 1], 'Po-214': [1.64e-4, 'a', 1], 'Po-215': [1.78e-3, 'a', 1], 'Po-216': [0.145, 'a', 1], 'Po-218': [3.10 * MIN, 'a', 1],
    'At-211': [7.21 * HORA, [['ce', 0.58], ['a', 0.42]]], 'Rn-219': [3.96, 'a', 1], 'Rn-220': [55.6, 'a', 1], 'Rn-222': [3.82 * DIA, 'a', 1, 'El radón-222 sale del suelo: hay que ventilar los sótanos'], 'Fr-223': [22 * MIN, 'b-', 1],
    'Ra-223': [11.4 * DIA, 'a'], 'Ra-224': [3.63 * DIA, 'a'], 'Ra-225': [14.9 * DIA, 'b-'], 'Ra-226': [1600 * AN, 'a', 1], 'Ra-228': [5.75 * AN, 'b-', 1],
    'Ac-225': [9.92 * DIA, 'a'], 'Ac-227': [21.8 * AN, 'b-', 1], 'Ac-228': [6.15 * HORA, 'b-', 1],
    'Th-226': [30.6 * MIN, 'a'], 'Th-227': [18.7 * DIA, 'a', 1], 'Th-228': [1.91 * AN, 'a', 1], 'Th-229': [7880 * AN, 'a'], 'Th-230': [7.54e4 * AN, 'a', 1],
    'Th-231': [25.5 * HORA, 'b-', 1], 'Th-232': [1.40e10 * AN, 'a', 1], 'Th-233': [21.8 * MIN, 'b-'], 'Th-234': [24.1 * DIA, 'b-', 1],
    'Pa-230': [17.4 * DIA, 'ce'], 'Pa-231': [3.28e4 * AN, 'a', 1], 'Pa-232': [1.31 * DIA, 'b-'], 'Pa-233': [27.0 * DIA, 'b-'], 'Pa-234': [6.70 * HORA, 'b-', 1],
    'U-230': [20.8 * DIA, 'a'], 'U-231': [4.2 * DIA, 'ce'], 'U-232': [68.9 * AN, 'a'], 'U-233': [1.59e5 * AN, 'a'], 'U-234': [2.45e5 * AN, 'a', 1],
    'U-235': [7.04e8 * AN, 'a', 1, 'El uranio-235 es el combustible de las centrales nucleares'], 'U-236': [2.34e7 * AN, 'a'], 'U-237': [6.75 * DIA, 'b-'],
    'U-238': [4.47e9 * AN, 'a', 1, 'El uranio-238 sirve para medir la edad de las rocas más antiguas'], 'U-239': [23.5 * MIN, 'b-'],
    'Np-237': [2.14e6 * AN, 'a'], 'Np-238': [2.10 * DIA, 'b-'], 'Np-239': [2.36 * DIA, 'b-'],
    'Pu-238': [87.7 * AN, 'a', 0, 'El plutonio-238 da energía a sondas espaciales como las Voyager'],
    'Pu-239': [2.41e4 * AN, 'a', 0, 'El plutonio-239 se forma en los reactores a partir del uranio-238'], 'Pu-240': [6560 * AN, 'a'],
};
// Abundancia natural de los radiactivos que la tienen
const ABUND_RADIACTIVOS = {
    'K-40': 0.012, 'V-50': 0.25, 'Rb-87': 27.83, 'Cd-113': 12.23, 'In-115': 95.72, 'La-138': 0.089, 'Nd-144': 23.8, 'Sm-147': 15,
    'Sm-148': 11.25, 'Gd-152': 0.2, 'Lu-176': 2.6, 'Hf-174': 0.16, 'Re-187': 62.6, 'Os-184': 0.02, 'Os-186': 1.59,
    'Pt-190': 0.01, 'U-234': 0.005, 'U-235': 0.72, 'U-238': 99.27, 'Th-232': 100,
};
// Isótopo de referencia de los elementos sin isótopos estables (para decir si le sobran neutrones)
const N_REF = { 43: 56, 61: 86, 84: 126, 85: 125, 86: 136, 87: 136, 88: 138, 89: 138, 90: 142, 91: 140, 92: 146, 93: 144, 94: 145 };

// Isótopo que se construye al pulsar una casilla de la tabla (el más abundante,
// contando los radiactivos naturales: el indio-115 y el renio-187 lo son);
// sin isótopos naturales, el de referencia
function aComun(Z) {
    const ab = Object.assign({}, ESTABLES[Z]);
    for (const k in ABUND_RADIACTIVOS) { const [s, A] = k.split('-'); if (s === elem(Z).sim) ab[A] = ABUND_RADIACTIVOS[k]; }
    const mas = Object.entries(ab).sort((a, b) => b[1] - a[1])[0];
    if (mas) return +mas[0];
    return { 88: 226, 89: 227, 91: 231 }[Z] || (N_REF[Z] != null ? Z + N_REF[Z] : Math.round(Z * (2 + Z / 140)));
}

// Clasificación de un núcleo: { tipo: 'estable' | 'radiactivo' | 'noexiste' | 'sindatos', … }
function nucleo(p, n) {
    const A = p + n, clave = (elem(p) ? elem(p).sim : '?') + '-' + A;
    if (p < 1) return { tipo: 'noexiste', A, clave };
    if (!Z_CON_DATOS(p)) return { tipo: 'sindatos', A, clave };
    const existe = p <= 10 ? NUC_LIGEROS[p].includes(n) : (A >= NUC_RANGO[p][0] && A <= NUC_RANGO[p][1]);
    if (!existe) return { tipo: 'noexiste', A, clave };
    const est = ESTABLES[p] || {};
    if (est[A] != null) return { tipo: 'estable', A, clave, ab: est[A], practica: !!EN_LA_PRACTICA[p + '-' + A] };
    const r = RADIACTIVOS[clave];
    const o = { tipo: 'radiactivo', A, clave };
    if (r) { o.semivida = r[0]; o.modos = Array.isArray(r[1]) ? r[1] : [[r[1], 1]]; o.nat = !!r[2] || ABUND_RADIACTIVOS[clave] != null; o.apl = r[3]; o.ab = ABUND_RADIACTIVOS[clave]; }
    // ¿le sobran o le faltan neutrones respecto a los estables?
    const ns = Object.keys(est).map(a => +a - p);
    const nRef = ns.length ? null : N_REF[p];
    if (ns.length) o.lado = n > Math.max(...ns) ? 'sobran' : n < Math.min(...ns) ? 'faltan' : 'medio';
    else if (nRef != null) o.lado = n > nRef ? 'sobran' : 'faltan';
    return o;
}
// Solo el tipo, memorizado (los datos no cambian): el mapa de núcleos lo pide celda a celda en cada fotograma
const _TIPO_NUC = new Map();
function tipoNucleo(p, n) {
    const k = p * 1024 + n;
    let t = _TIPO_NUC.get(k);
    if (t === undefined) { t = nucleo(p, n).tipo; _TIPO_NUC.set(k, t); }
    return t;
}
