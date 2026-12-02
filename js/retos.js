// RETOS Y ÁLBUM de «El átomo por dentro». Lo común está en js/retos-comun.js.
// Álbum: la propia tabla periódica. Cada elemento de la tabla que se construye
// como átomo neutro (cambiando protones con + y − o por una desintegración)
// deja una estrella en su casilla.
const RETOS_ESCENA = crearRetos({
    clave: 'simulaciencia-atomo-real-retos',
    retos: [
        { id: 'oxigeno', txt: 'Construye un átomo neutro de oxígeno.' },
        { id: 'iones', txt: 'Forma el ion Na⁺ y el ion Cl⁻.', n: 2 },
        { id: 'hidrogeno', txt: 'Encuentra los tres isótopos del hidrógeno.', n: 3 },
        { id: 'isobaros', txt: 'Construye átomos de dos elementos distintos con el mismo número másico.', pista: 'Por ejemplo, carbono-14 y nitrógeno-14.' },
        { id: 'oro', txt: 'Viaja hasta el núcleo del oro a escala real (aumento 10 000).' },
        { id: 'datar', txt: 'Construye el isótopo que sirve para datar restos arqueológicos y espera a que se transforme.' },
    ],
    progreso: (r, d) => {
        if (d.hechos[r.id]) return 1;
        const x = d.extra || {};
        if (r.id === 'iones') return ((x.iones && x.iones.na ? 1 : 0) + (x.iones && x.iones.cl ? 1 : 0)) / 2;
        if (r.id === 'hidrogeno') return Math.min(3, Object.keys(x.h || {}).length) / 3;
        return 0;
    },
    album: {
        ids: Z_TABLA.map(z => 'Z' + z),
        mini: (k, ok) => ({ txt: elem(+k.slice(1)).sim, col: '#9ec9ff', titulo: i18n.t(elem(+k.slice(1)).nom) }),
        celda: (k, ok) => ({ txt: elem(+k.slice(1)).sim, col: '#9ec9ff', nombre: i18n.t(elem(+k.slice(1)).nom), detalle: ok ? '★' : i18n.t('pendiente') }),
        nota: (nuevo) => nuevo ? i18n.t('¡Estrella nueva para {nom}!', { nom: i18n.t(elem(+nuevo.slice(1)).nom).toLowerCase() }) : i18n.t('Cada elemento que construyes como átomo neutro, cambiando protones con + y −, deja una estrella en su casilla.'),
    },
});
