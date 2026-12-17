// El open box (Benja, 17/12/2026: «necesito que eso este publicado en la web y
// habria que acomodarlo para que salga de los primeros a modo de oferta. Su
// precio sellado esta en u$510»). ADVAPP lo carga como un usado de vitrina
// (Condicion "Usado", ID y SKU propios) con el Estado (Detalle) "Open Box.
// Sellado: USD 510". Como usados-web.js, la tanda le agrega a la respuesta de
// ADVAPP, ADENTRO de la pagina (fetch envuelto), filas de ejemplo y vuelve a
// cargar con actualizar(); al final carga otra vez sin ellas.
//   [0] con los usados apagados (USADOS_EN_LA_WEB en false) el open box entra
//       y el usado comun no; no aparece el rubro Usados (ni chip ni mundo) y
//       la pregunta "¿Los productos son nuevos?" queda como D14 A
//   [1] queda en su rubro (Lentes Inteligentes), en su propia tarjeta (no es
//       una pestaña del sellado) y, con stock, primero del rubro; en una
//       busqueda no se fuerza primero
//   [2] el rotulo dice "Open box" y no "Usado"; la linea chica de la tarjeta,
//       "Sellado USD 510"; la ficha, "Open box (nuevo, con la caja abierta)"
//   [3] la vidriera de arriba: primero, con "Sellado USD 510" sin tachar y
//       "Ahorras USD 40"
//   [4] el WhatsApp dice "open box" (no "usado") y el ID del equipo
//   [5] sin foto suya, la ilustrativa del sellado del mismo color
//   [6] sin stock: fuera de la vidriera y sin el primer lugar
//   [7] el precio del sellado: el que ADVAPP tiene hoy para el sellado del
//       mismo color (primero el que tiene stock, si no el de referencia; Benja,
//       17/12: «585 de ref (usa el actualizado)»); sin sellado cargado, el del
//       Estado, solo si lo dice claro
//   [8] la pagina suelta y la vista previa dicen "open box"
const R = []; let fallas = 0;
const ok = (c,t,x) => { R.push((c?'  OK  ':'FALLA ')+t+(x!==undefined?('  ['+x+']'):'')); if(!c) fallas++; };
const info = t => R.push('  --  ' + t);
const $$ = s => document.querySelectorAll(s);

const OB_HOY = new Date().toISOString();
const obFila = c => Object.assign({
  'ID': '', 'Categoría': 'Lentes Inteligentes', 'Marca': 'Ray-Ban', 'Modelo': 'RAY-BAN META GEN 2 — BLAYZER OPTICS',
  'Descripción completa': 'Ray-Ban Meta Gen 2 Blayzer Optics (Matte Black)',
  'Precio USD': '470', 'Color': 'Matte Black', 'Stock': 'Sí', 'Términos de búsqueda': '', 'Última actualización': OB_HOY,
  'Activo': 'Sí', 'Incluye': '', 'Teclado': '', 'Condición': 'Usado', 'Detalle': 'Open Box. Sellado: USD 510',
  'Imagen': '', 'Precio anterior': '', 'Grupo': '', 'SKU': '', 'SKU_COLOR': '', 'CODIGO': '',
  'CODIGO_VAR': '', 'SKU_MADRE': 'LIN-RBN-METAG2BLAYZERU0901', 'SKU_MADRE_SLUG': '',
  'SKU_VARIANTE': 'LIN-RBN-METAG2BLAYZERU0901-000-MBK-000', 'Promo': '', 'Orden': '',
  'Garantía': '3 meses de garantía con Advance', 'SKUS': []
}, c);
// Como lo carga ADVAPP: alta de usado con la madre del sellado y su numero
const OB_FILA = obFila({ 'ID': 'OB-PRUEBA-1' });
// Un usado comun, para ver que sigue afuera
const OB_USADO = obFila({ 'ID': 'OB-PRUEBA-2', 'Categoría': 'Celular', 'Marca': 'iPhone', 'Modelo': 'IPHONE 15',
  'Descripción completa': 'iPhone 15 128GB Sim (Blue)', 'Precio USD': '520', 'Color': 'Blue',
  'Detalle': 'Batería 91 %.', 'SKU_MADRE': 'CEL-APL-15U0902', 'SKU_VARIANTE': 'CEL-APL-15U0902-128-BLU-000', 'Garantía': '30 días' });
const OB_IDS = ['OB-PRUEBA-1', 'OB-PRUEBA-2'];
const OB_D14 = 'Sí, nuevos. Los de caja blanca vienen sin la caja original y lo dice la ficha.';
const OB_LLAVE = USADOS_EN_LA_WEB;
const obEsUsadoCrudo = p => RE_USADO.test(norm(p['Condición'] || '')) || RE_USADO.test(norm(p['Categoría'] || ''));

// El sellado de verdad del mismo modelo y color (GAF-RAY-048): en la carga base
// va sin precio, para que manden los 510 del Estado; [7] le pone el que quiera.
const obSelladoReal = p => p['SKU_MADRE'] === 'LIN-RBN-METAG2BLAYZER' && norm(p['Color'] || '') === 'matte black';
async function obCargar(agregar, sellado = { 'Precio USD': '', 'Stock': 'No' }){
  const antes = window.fetch;
  if(agregar){
    window.fetch = (url, opts) => {
      const u = String(url);
      if(!ADVAPP_URL || !u.startsWith(ADVAPP_URL)) return antes(url, opts);
      return antes(url, opts).then(r => r.json()).then(j => {
        j.productos = j.productos.filter(p => !obEsUsadoCrudo(p))
          .map(p => obSelladoReal(p) && !obEsUsadoCrudo(p) ? Object.assign({}, p, sellado) : p).concat(agregar);
        j.filas = j.productos.length;
        if(Array.isArray(j.columnas) && !j.columnas.includes('Garantía')) j.columnas.push('Garantía');
        return new Response(JSON.stringify(j), { status: 200, headers: { 'Content-Type': 'application/json' } });
      });
    };
  }
  try{ await actualizar(false); } finally { window.fetch = antes; }
  for(let i=1;i<5000;i++) clearInterval(i);
  try{ pararPaseos(); pararOfertas(); pararNuevos(); pararMarcas(); pararMundos(); }catch(e){}
}
const obDormir = ms => new Promise(r => setTimeout(r, ms));
function obScript(src, vez = 1){
  return new Promise((si, no) => {
    const s = document.createElement('script');
    s.src = src + '?_=' + Date.now();
    s.onload = si; s.onerror = () => { s.remove(); no(new Error('no se pudo cargar ' + src)); };
    document.head.appendChild(s);
  }).catch(e => vez < 3 ? obDormir(500 * vez).then(() => obScript(src, vez + 1)) : Promise.reject(e));
}
const obFaq = () => {
  const i = PREGUNTAS.findIndex(q => q.p === '¿Los productos son nuevos?');
  const r = i >= 0 && document.getElementById('ay-r-' + i);
  return r ? [...r.querySelectorAll('p')].map(p => p.textContent.trim()).join(' ') : null;
};
function obGrilla(cambios){
  const antes = { ...filtros };
  Object.assign(filtros, { q: '', cat: '', marca: '', rango: '', soloStock: false, orden: ORDEN_DEF }, cambios);
  try{ return listaDeLaGrilla(); } finally { Object.assign(filtros, antes); }
}
// La grilla devuelve la vista de cada modelo: se lo reconoce por sus filas
const obEs = (x, id) => !!x && (x.variantes || [x]).some(v => v.id === id);
const obModelo = id => MODELOS.find(m => (m.variantes || [m]).some(v => v.id === id));
const obTexto = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent.replace(/\s+/g, ' ').trim(); };

const esperaOB = setInterval(() => {
  if(!MODELOS.length || !$$('#cats .chip').length) return;
  clearInterval(esperaOB);
  for(let i=1;i<5000;i++) clearInterval(i);
  correrOB()
    .catch(e => { R.push('EXCEPCION: '+(e&&e.stack||e)); fallas++; })
    .finally(async () => {
      USADOS_EN_LA_WEB = OB_LLAVE;
      try{ await obCargar(null); }catch(e){}
      try{ frenarReintentos(); }catch(e){}
      try{ pararPaseos(); pararOfertas(); pararNuevos(); pararMarcas(); pararMundos(); }catch(e){}
      for(let i=1;i<5000;i++) clearInterval(i);
      const pre=document.createElement('pre'); pre.id='RESULTADO';
      pre.textContent='\n===== '+(fallas?fallas+' FALLA(S)':'TODO OK')+' =====\n'+R.join('\n');
      document.body.appendChild(pre);
    });
}, 150);

async function correrOB(){
  // [7] primero lo que no depende de los datos
  const sell = d => selladoDe({ variantes: [{ condicion: 'Usado', detalle: d }] });
  ok(sell('Open Box. Sellado: USD 510') === 510, '[7] "Sellado: USD 510"');
  ok(sell('open box · sellado u$510') === 510, '[7] "sellado u$510"');
  ok(sell('Open Box. Sellado USD 1.050') === 1050, '[7] "Sellado USD 1.050"');
  ok(sell('Open Box') === null, '[7] sin precio del sellado, nada');
  ok(sell('Open Box, sellado 20% más caro') === null, '[7] un porcentaje no es un precio');
  ok(sell('Open Box. Sellado en 2025') === null, '[7] un año no es un precio');
  ok(selladoDe({ variantes: [{ condicion: 'Usado', detalle: 'Batería 90 %. Sellado: USD 510' }] }) === null,
     '[7] un usado que no es open box: nada');
  ok(!esOpenBox({ condicion: 'Nuevo', detalle: 'Open Box' }), '[7] sin "Usado" de ADVAPP no es un equipo de vitrina');
  ok(esOpenBox({ condicion: 'Usado', detalle: 'Open-Box' }) && esOpenBox({ condicion: 'Usado', detalle: 'openbox' }),
     '[7] "Open-Box" y "openbox" tambien');
  ok(!esOpenBox({ condicion: 'Usado', detalle: 'Batería 88 %. Caja original, no es open box' }), '[7] "no es open box" no lo es');

  USADOS_EN_LA_WEB = false;
  await obCargar([OB_FILA, OB_USADO]);
  const m = obModelo('OB-PRUEBA-1');

  // [0]
  ok(!!m, '[0] con los usados apagados, el open box entra');
  ok(!obModelo('OB-PRUEBA-2'), '[0] el usado comun sigue afuera');
  ok(!MODELOS.some(x => x.cat === CAT_USADO), '[0] no hay rubro Usados');
  ok(![...$$('#cats .chip')].some(c => /usado/i.test(c.textContent)), '[0] ni chip de Usados');
  ok(obFaq() === null || obFaq() === OB_D14, '[0] la pregunta queda como D14 A', obFaq());
  if(!m){ info('sin el open box no se puede seguir'); return; }

  // [1]
  // El rubro del sellado del mismo modelo (ADVAPP dice "Lentes Inteligentes"; la web lo renombra)
  const selladoMod = MODELOS.find(x => (x.variantes || [x]).some(v => v.id === 'GAF-RAY-048'));
  ok(m.cat !== CAT_USADO && (!selladoMod || m.cat === selladoMod.cat), '[1] en su rubro, el del sellado', m.cat);
  ok((m.variantes || [m]).length === 1 && m.variantes.every(v => v.id === 'OB-PRUEBA-1'), '[1] su propia tarjeta, sin el sellado');
  const rubro = obGrilla({ cat: m.cat });
  ok(obEs(rubro[0], 'OB-PRUEBA-1'), '[1] primero de su rubro', rubro.slice(0, 3).map(x => x.rep && x.rep.id).join(', '));
  // Con "Menor precio", lo que tiene stock va de menor a mayor, open box incluido
  const precios = obGrilla({ cat: m.cat, orden: 'asc' }).filter(x => x.stock).map(x => x.precio);
  ok(precios.every((p, i) => i === 0 || precios[i - 1] <= p), '[1] con "Menor precio" manda el orden que eligio el cliente', precios.join(', '));
  const todo = obGrilla({});
  ok(!obEs(todo[0], 'OB-PRUEBA-1'), '[1] en todo el catalogo no encabeza');
  const porOB = obGrilla({ q: 'open box' });
  ok(porOB.some(x => obEs(x, 'OB-PRUEBA-1')), '[1] buscar "open box" lo encuentra');
  const busca = obGrilla({ q: 'wayfarer' });
  ok(!busca.length || !obEs(busca[0], 'OB-PRUEBA-1'), '[1] en una busqueda que no lo nombra, no va primero');

  // [2]
  ok(/^Open box$/.test(obTexto(htmlUsado(m))), '[2] el rotulo dice Open box', obTexto(htmlUsado(m)));
  ok(/Sellado USD 510/.test(obTexto(htmlTecnicaTarjeta(m))), '[2] la tarjeta dice Sellado USD 510', obTexto(htmlTecnicaTarjeta(m)));
  ok(/Condición\s*Open box \(nuevo, con la caja abierta\)/.test(obTexto(htmlDatosFicha(m, m.rep))), '[2] la ficha lo dice entero',
     obTexto(htmlDatosFicha(m, m.rep)).slice(0, 120));
  ok(ahorroSellado(m) === 40, '[2] ahorra USD 40', ahorroSellado(m));

  // [3]
  const of = ofertas();
  ok(obEs(of[0], 'OB-PRUEBA-1'), '[3] primero en la vidriera', of.slice(0, 3).map(x => x.rep && x.rep.id).join(', '));
  const pieza = obTexto(htmlOferta(m));
  ok(/Open box/.test(pieza) && /Sellado USD 510/.test(pieza) && /Ahorrás USD 40/.test(pieza), '[3] la pieza dice todo', pieza.slice(0, 160));
  ok(!/<s>/.test(htmlOferta(m)), '[3] el sellado no va tachado');

  // [4]
  const wa = mensajeWA(m.rep);
  ok(/open box/i.test(wa) && !/\busado\b/i.test(wa) && wa.includes('OB-PRUEBA-1'), '[4] el WhatsApp dice open box y el ID', wa);

  // [5]
  ok(!!m.imagen && !!m.rep.fotoIlustrativa, '[5] la foto ilustrativa del sellado', m.imagen);
  ok(/Foto ilustrativa/.test(htmlOferta(m)), '[5] la vidriera lo dice: Foto ilustrativa');

  // [8]
  try{
    await obScript('herramientas/vista-previa.js');
    const vp = vpLinea(m, m.rep, m.titulo || m.desc);
    ok(/Open box/.test(vp) && !/Usado/.test(vp), '[8] la vista previa dice Open box', vp);
  }catch(e){ info('[8] vista previa: ' + e.message); }

  // [7] con un sellado del mismo modelo y color con stock, manda su precio de hoy
  await obCargar([OB_FILA, OB_USADO, obFila({ 'ID': 'OB-PRUEBA-3', 'Condición': 'Nuevo', 'Detalle': '',
    'Precio USD': '465', 'SKU_MADRE': 'LIN-RBN-METAG2BLAYZER', 'SKU_VARIANTE': 'LIN-RBN-METAG2BLAYZER-000-MBK-000' })]);
  const conSellado = obModelo('OB-PRUEBA-1');
  ok(!!conSellado && selladoDe(conSellado) === 465 && ahorroSellado(conSellado) === 0,
     '[7] el sellado de hoy (465) manda: sin ahorro falso', conSellado && selladoDe(conSellado));
  ok(!!conSellado && !/Ahorrás/.test(obTexto(htmlOferta(conSellado))), '[7] la vidriera no anuncia ahorro');

  // [7] el sellado sin stock: manda su precio de referencia de ADVAPP, no el del Estado
  await obCargar([OB_FILA, OB_USADO], { 'Precio USD': '585', 'Stock': 'No' });
  const conRef = obModelo('OB-PRUEBA-1');
  ok(!!conRef && selladoDe(conRef) === 585 && ahorroSellado(conRef) === 115,
     '[7] el sellado sin stock (585 de referencia) manda: ahorra 115', conRef && selladoDe(conRef));
  const piezaRef = conRef ? obTexto(htmlOferta(conRef)) : '';
  ok(/Sellado USD 585/.test(piezaRef) && /Ahorrás USD 115/.test(piezaRef), '[7] la vidriera dice Sellado USD 585', piezaRef.slice(0, 160));
  ok(!!conRef && /Sellado USD 585/.test(obTexto(htmlTecnicaTarjeta(conRef))), '[7] la tarjeta tambien');

  // [7] con uno con stock y otro sin: manda el que tiene stock
  await obCargar([OB_FILA, OB_USADO, obFila({ 'ID': 'OB-PRUEBA-3', 'Condición': 'Nuevo', 'Detalle': '',
    'Precio USD': '540', 'SKU_MADRE': 'LIN-RBN-METAG2BLAYZER', 'SKU_VARIANTE': 'LIN-RBN-METAG2BLAYZER-000-MBK-000' })],
    { 'Precio USD': '585', 'Stock': 'No' });
  const ambos = obModelo('OB-PRUEBA-1');
  ok(!!ambos && selladoDe(ambos) === 540 && ahorroSellado(ambos) === 70,
     '[7] con stock (540) le gana al de referencia (585)', ambos && selladoDe(ambos));

  // [7] el sellado de otro color no cuenta
  await obCargar([OB_FILA, OB_USADO, obFila({ 'ID': 'OB-PRUEBA-3', 'Condición': 'Nuevo', 'Detalle': '', 'Color': 'Shiny Transparent Black',
    'Precio USD': '700', 'SKU_MADRE': 'LIN-RBN-METAG2BLAYZER', 'SKU_VARIANTE': 'LIN-RBN-METAG2BLAYZER-000-STB-000' })]);
  const otroColor = obModelo('OB-PRUEBA-1');
  ok(!!otroColor && selladoDe(otroColor) === 510, '[7] el de otro color no cuenta: queda el del Estado', otroColor && selladoDe(otroColor));

  // [6]
  await obCargar([obFila({ 'ID': 'OB-PRUEBA-1', 'Stock': 'No' }), OB_USADO]);
  const sin = obModelo('OB-PRUEBA-1');
  ok(!!sin && !ofertas().some(x => obEs(x, 'OB-PRUEBA-1')), '[6] sin stock, fuera de la vidriera');
  ok(!!sin && !obEs(obGrilla({ cat: sin.cat })[0], 'OB-PRUEBA-1'), '[6] sin stock, sin el primer lugar');
  ok(!!sin && ahorroSellado(sin) === 0, '[6] sin stock, sin ahorro');
}
