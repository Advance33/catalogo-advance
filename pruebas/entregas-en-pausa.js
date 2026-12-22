// Entregas en pausa por las fiestas (Benja, 22/12/2026): «Hay que modificar
// para que en estas fechas diga que no estaremos haciendo entregas de ese
// estilo de producto». Del 24/12 a las 13:30 al 5/1, ADVAPP manda en el sobre
// entregas_en_pausa = { categorias, texto, vuelve }. Las cámaras, los lentes,
// los accesorios de cámara y las filmadoras no se esconden: la tarjeta y la
// ficha dicen el texto («Por las fiestas, la entrega y el precio se confirman
// el martes 5/1»).
//
// Se prueba: que el dato se lea y se valide, que sólo lo diga en esas
// categorías y con stock, sólo con el dato de ADVAPP y antes de `vuelve`, la
// tarjeta, la ficha (también si el dato llega o se va con la ficha abierta), y
// que a 390 y a 1280 la tarjeta no desborde. Pasa cualquier día: las fechas
// de los casos son fijas.
const R = [];
let fallas = 0;
const ok = (c, t, x) => { R.push((c ? '  OK  ' : 'FALLA ') + t + (x !== undefined ? ('  [' + x + ']') : '')); if(!c) fallas++; };
const reportarEP = () => {
  const pre = document.createElement('pre');
  pre.id = 'RESULTADO';
  pre.textContent = '\n===== ' + (fallas ? fallas + ' FALLA(S)' : 'TODO OK') + ' =====\n' + R.join('\n');
  document.body.appendChild(pre);
};

const TEXTO_EP = 'Por las fiestas, la entrega y el precio se confirman el martes 5/1';
const PAUSA_EP = { categorias: ['Cámara', 'Lente', 'Accesorio Cámara', 'Filmadora'], texto: TEXTO_EP, vuelve: '2099-01-05' };
const conPausa = (pausa, fuente = 'advapp') => { FUENTE = { fuente, manifiesto: { congelados: null, pausa: pausaDe(pausa) } }; };
const textoDe = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent; };

function unidadEP(){
  const p = pausaDe(PAUSA_EP);
  ok(p && p.texto === TEXTO_EP && p.vuelve === '2099-01-05', 'pausaDe lee { categorias, texto, vuelve }', JSON.stringify(p));
  ok(p && p.categorias.includes('camara') && p.categorias.includes('accesorio camara'), 'y guarda las categorías sin tildes ni mayúsculas', p && p.categorias.join('|'));
  ok(p && p.excepto instanceof Set && p.excepto.size === 0, 'sin `excepto`: ninguno', p && p.excepto && p.excepto.size);
  ok(pausaDe(null) === null && pausaDe({}) === null && pausaDe({ ...PAUSA_EP, categorias: [] }) === null
     && pausaDe({ ...PAUSA_EP, texto: ' ' }) === null && pausaDe({ ...PAUSA_EP, vuelve: '5/1' }) === null,
     'sin dato o con un dato roto: null (no se muestra nada)');
  const antes = FUENTE;
  try{
    conPausa(PAUSA_EP);
    ok(textoPausa({ cat: 'Cámara', stock: true }) === TEXTO_EP, 'una cámara con stock: el texto');
    ok(['Lente', 'Accesorio Cámara', 'Filmadora'].every(c => textoPausa({ cat: c, stock: true }) === TEXTO_EP), 'lentes, accesorios de cámara y filmadoras: también');
    ok(['Drone', 'Cámara de Acción', 'Celular'].every(c => textoPausa({ cat: c, stock: true }) === ''), 'drones, cámaras de acción y celulares: no');
    ok(textoPausa({ cat: 'Objetivo', catPlanilla: 'Lente', stock: true }) === TEXTO_EP, 'un lente, que la web muestra como «Objetivo»: sí (mira la categoría de ADVAPP)');
    ok(textoPausa({ cat: 'Cámara', stock: false }) === '', 'una cámara sin stock: no (no hay nada que entregar)');
    conPausa({ ...PAUSA_EP, excepto: ['CAM-CAN-002'] });
    ok(textoPausa({ id: 'CAM-CAN-002', cat: 'Cámara', stock: true }) === '' && textoPausa({ id: 'CAM-SON-001', cat: 'Cámara', stock: true }) === TEXTO_EP,
       'una cámara del local (en `excepto`): no; otra cámara: sí');
    const modelo = (...vs) => ({ id: vs[0].id, cat: 'Cámara', stock: true, variantes: vs });
    const A = { id: 'CAM-CAN-002', cat: 'Cámara', stock: true }, B = { id: 'CAM-CAN-003', cat: 'Cámara', stock: true };
    ok(textoPausa(modelo(A, B)) === TEXTO_EP, '[modelo] la de adelante está en el local y otra no: la tarjeta avisa');
    ok(textoPausa(modelo(B, A)) === TEXTO_EP, '[modelo] al revés, también');
    ok(textoPausa(modelo(A, { ...B, stock: false })) === '', '[modelo] la única con stock está en el local: sin aviso');
    conPausa({ ...PAUSA_EP, excepto: ['CAM-CAN-002', 'CAM-CAN-003'] });
    ok(textoPausa(modelo(A, B)) === '', '[modelo] todas en el local: sin aviso');
    conPausa({ ...PAUSA_EP, vuelve: '2000-01-05' });
    ok(textoPausa({ cat: 'Cámara', stock: true }) === '', 'desde el día en que vuelve, no, aunque el dato haya quedado guardado');
    conPausa(PAUSA_EP, 'copia');
    ok(textoPausa({ cat: 'Cámara', stock: true }) === '', 'con la copia de este navegador, no: sólo ADVAPP lo prende');
    conPausa(null);
    ok(textoPausa({ cat: 'Cámara', stock: true }) === '', 'sin el dato (un día común), no');
  }finally{ FUENTE = antes; }
}

function pantallaEP(){
  const antes = FUENTE;
  const cam = MODELOS.find(m => m.stock && norm(String(m.cat || '')) === 'camara');
  const cel = MODELOS.find(m => m.stock && norm(String(m.cat || '')) === 'celular');
  ok(!!cam && !!cel, 'hay una cámara y un celular con stock para probar', (cam && cam.cat) + ' / ' + (cel && cel.cat));
  if(!cam || !cel) return;
  try{
    conPausa(PAUSA_EP);
    const tc = tarjeta(cam), tl = tarjeta(cel);
    const nota = tc.querySelector('.pausa-entrega');
    ok(nota && nota.textContent === '🎄 ' + TEXTO_EP && nota.getAttribute('role') === 'note', '[tarjeta] la cámara lo dice abajo del precio', nota && nota.textContent);
    ok(!tl.querySelector('.pausa-entrega'), '[tarjeta] el celular, no');
    const len = MODELOS.find(m => m.stock && norm(String(m.catPlanilla || '')) === 'lente');
    ok(!len || !!tarjeta(len).querySelector('.pausa-entrega'), '[tarjeta] un objetivo de verdad (Lente en ADVAPP) lo dice', len ? len.cat + ' / ' + len.catPlanilla : 'hoy no hay');
    ok(tc.querySelector('.pausa-entrega').nextElementSibling === tc.querySelector('.pie'), '[tarjeta] va arriba del precio (el precio sigue abajo de todo)');
    ok(!!tc.querySelector('.wa') || !!tc.querySelector('.mas'), '[tarjeta] la cámara se sigue pudiendo consultar o agregar');
    conPausa(null);
    ok(!tarjeta(cam).querySelector('.pausa-entrega'), '[tarjeta] un día común, la cámara sale como siempre');
    ok(textoDe(htmlPausaFicha({ cat: 'Cámara', stock: true })) === '', '[ficha] un día común, nada');
    conPausa(PAUSA_EP);
    ok(textoDe(htmlPausaFicha({ cat: 'Cámara', stock: true })) === '🎄 ' + TEXTO_EP && /class="fi-pausa" role="note"/.test(htmlPausaFicha({ cat: 'Cámara', stock: true })),
       '[ficha] con la pausa, la ficha lo dice');
    // Una ficha ya abierta sigue al dato, sin redibujarse (como el de precios)
    conPausa(null);
    abrirFicha(clave(cam.rep || cam), true);
    const fi = () => document.querySelector('#ficha .fi-pausa');
    ok(!!document.getElementById('ficha') && !fi(), '[ficha] abierta un día común, sin aviso');
    conPausa(PAUSA_EP);
    pintarCongelados();
    ok(fi() && fi().textContent === '🎄 ' + TEXTO_EP, '[ficha] si el dato llega con la ficha abierta, aparece', fi() && fi().textContent);
    pintarCongelados();
    ok(document.querySelectorAll('#ficha .fi-pausa').length === 1, '[ficha] refrescar no lo repite');
    conPausa(null);
    pintarCongelados();
    ok(!fi(), '[ficha] y si el dato se va, se va');
    quitarFicha();
    conPausa(PAUSA_EP);
    abrirFicha(clave(cam.rep || cam), true);
    ok(fi() && fi().textContent === '🎄 ' + TEXTO_EP, '[ficha] abierta con la pausa ya puesta, lo dice de entrada', fi() && fi().textContent);
    quitarFicha();
  }finally{
    FUENTE = antes;
    pintarCongelados();
  }
}

// A 390 (el celular, en un iframe: el headless no baja de ~500) y a 1280:
// la tarjeta de la cámara con el renglón no desborda.
const ANCHOS_EP = [390, 1280];
function anchosEP(i){
  if(i >= ANCHOS_EP.length){ reportarEP(); return; }
  const w = ANCHOS_EP[i];
  const f = document.createElement('iframe');
  f.style.cssText = `width:${w}px;height:900px;border:0;position:absolute;left:-9999px`;
  f.src = 'index.html';
  document.body.appendChild(f);
  f.onload = () => {
    const win = f.contentWindow;
    const listo = setInterval(() => {
      let n = 0;
      try{ n = win.eval('MODELOS.length'); }catch{}
      if(!n) return;
      clearInterval(listo);
      try{ win.pararOfertas?.(); win.pararPaseos?.(); }catch{}
      try{
        const d = f.contentDocument;
        win.eval(`FUENTE = { fuente: 'advapp', manifiesto: { congelados: null, pausa: pausaDe(${JSON.stringify(PAUSA_EP)}) } };
          const cam = MODELOS.find(m => m.stock && norm(String(m.cat || '')) === 'camara');
          const t = tarjeta(cam); t.id = 'tarjeta-ep'; t.style.maxWidth = '100%';
          const g = document.querySelector('.grid') || document.body; g.prepend(t);`);
        const t = d.getElementById('tarjeta-ep'), nota = t && t.querySelector('.pausa-entrega');
        const r = nota ? nota.getBoundingClientRect() : null, c = t ? t.getBoundingClientRect() : null;
        ok(d.documentElement.clientWidth === w, `${w}px: el iframe mide lo que tiene que medir (sin barra)`, d.documentElement.clientWidth);
        ok(r && r.height > 8 && r.left >= c.left - 0.5 && r.right <= c.right + 0.5, `${w}px: el renglón se ve y entra en la tarjeta`,
           r ? `${Math.round(r.left)}-${Math.round(r.right)} en ${Math.round(c.left)}-${Math.round(c.right)}` : 'sin renglón');
        ok(d.documentElement.scrollWidth <= d.documentElement.clientWidth, `${w}px: sin desborde horizontal en la página`,
           d.documentElement.scrollWidth + ' vs ' + d.documentElement.clientWidth);
      }catch(e){ R.push('EXCEPCION ' + w + 'px: ' + (e && e.stack || e)); fallas++; }
      f.remove();
      anchosEP(i + 1);
    }, 150);
  };
}

const esperarEP = setInterval(() => {
  if(!MODELOS.length || !document.querySelectorAll('#cats .chip').length) return;
  clearInterval(esperarEP);
  try{ pararOfertas?.(); pararPaseos?.(); }catch{}
  try{ unidadEP(); pantallaEP(); }
  catch(e){ R.push('EXCEPCION: ' + (e && e.stack || e)); fallas++; }
  anchosEP(0);
}, 150);
