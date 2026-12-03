// Cotizá tu usado (Pedro, 05/10/2026). Muestrario de usados: eligio 1B 2A 3A
// 5A; en la portada no va nada (la G del muestrario de la seccion). Los
// valores los pasa el y se suben tal cual a datos/usados.json ("pasamelo a
// mi siempre").
//   datos  el archivo cumple usados/1, nada se saltea al leerlo, los valores
//          son numeros enteros en USD, ningun modelo repetido; iPhone con la
//          bateria (80 %, USD 20) y sus cuatro condiciones; PS4 y PS4 Pro.
//   1B     "🔁 Entregar mi usado" en la ficha con stock, al lado de "Agregar
//          al pedido" (y de "Quitar del pedido"); sin stock no esta.
//   2A     paso a paso: equipo, modelo, memoria (la caja en la PS4),
//          bateria, la caja del iPhone (Benja, 20/11: suma) y estado, con "Paso N de M"; Atras vuelve un paso; Escape,
//          la X y el Atras del navegador cierran solo el cotizador.
//   3A     el valor si cumple todo, la bateria que resta, "Mandanos los
//          detalles" por WhatsApp sin numero si algo no cumple (Pedro, 05/10;
//          antes "Lo revisamos en persona"), la cuenta con el producto ("Te
//          queda" / "Te queda a favor") y el mensaje de WhatsApp.
//   FAQ    "¿Toman mi usado como parte de pago?" con los equipos de la lista y
//          "Cotizar mi usado", que abre el cotizador sin producto.
//   otro   "Otro equipo" (MacBook, Samsung, otros de Apple): un formulario
//          (que es, modelo, memoria, como esta) que arma el WhatsApp; desde
//          el pedido se suma y va al final de su mensaje (Pedro, 05/10: "que
//          puedan poner los detalles en la landing").
//   det    lo que no cumple trae "¿Qué tiene?", que va en el mensaje.
//   ig     para confirmar, "mandanos fotos y los detalles por WhatsApp o
//          Instagram" y los dos botones: WhatsApp con el mensaje escrito e
//          Instagram, que copia el mensaje y abre el chat de @advance.tecno
//          (Pedro, 06/10; antes decia "Lo confirmamos al verlo").
//   anim.  tocar una opcion no repite la entrada de la ventana (el
//          "pestañazo negro" que vio Pedro el 05/10).
//   5A     "¿Entregás un usado?" en el pedido: el usado resta en el total, la
//          barra y el mensaje; "No" lo borra; sin usado el mensaje es el de
//          siempre. Si el usado paga todo, no se ofrecen cuotas.
//   360    en el celular los dos botones entran lado a lado en un renglon.
//   nocaja una opcion con "caja_no_suma" (Benja, 28/11: 15 Pro Max y 16 Pro
//          Max 256GB) vale lo mismo con o sin caja: no pregunta la caja, no
//          va en el nombre y la bateria sigue restando.
const R = []; let fallas = 0;
const ok = (c,t,x) => { R.push((c?'  OK  ':'FALLA ')+t+(x!==undefined?('  ['+x+']'):'')); if(!c) fallas++; };
const info = t => R.push('  --  ' + t);

const esperaUZ = setInterval(() => {
  if(!MODELOS.length || !FUENTE || !USADOS || !document.querySelectorAll('#cats .chip').length) return;
  clearInterval(esperaUZ);
  for(let i=1;i<5000;i++) clearInterval(i);
  correrPruebas()
    .catch(e => { R.push('EXCEPCION: '+(e&&e.stack||e)); fallas++; })
    .finally(() => {
      try{ uzCerrarTodo(); }catch(e){}
      try{ pararPaseos(); pararOfertas(); pararMundos(); }catch(e){}
      for(let i=1;i<5000;i++) clearInterval(i);
      const pre=document.createElement('pre'); pre.id='RESULTADO';
      pre.textContent='\n===== '+(fallas?fallas+' FALLA(S)':'TODO OK')+' =====\n'+R.join('\n');
      document.body.appendChild(pre);
    });
}, 150);

const uzDormir = ms => new Promise(r => setTimeout(r, ms));
async function uzEsperarA(cond, ms = 25000){
  const t0 = Date.now();
  while(Date.now() - t0 < ms){
    try{ if(cond()) return true; }catch(e){}
    await uzDormir(150);
  }
  return false;
}
const uzTxt = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
const uzPlata = n => Number(n).toLocaleString('es-AR', { maximumFractionDigits: 0 });
// searchParams ya lo decodifica: otro decodeURIComponent rompe con el "80 %"
const uzWA = a => { try{ return new URL(a.href).searchParams.get('text') || ''; }catch(e){ return ''; } };
// Los renglones de una cuenta (cada div, sus partes con espacio), separados por " / "
const uzFilas = el => el ? [...el.querySelectorAll(':scope > div')].map(d => [...d.children].map(uzTxt).join(' ')).join(' / ') : '';
// En cuantos renglones se parte el texto de un boton
const uzRenglones = el => { const r = el.ownerDocument.createRange(); r.selectNodeContents(el);
  return new Set([...r.getClientRects()].filter(x => x.width > 0).map(x => Math.round(x.top))).size; };
const uzCot = () => document.getElementById('usado');
const uzPreg = () => uzTxt(uzCot() && uzCot().querySelector('#us-preg'));
const uzPaso = () => uzTxt(uzCot() && uzCot().querySelector('.us-paso'));
function uzTocar(sel){
  const b = uzCot() && uzCot().querySelector(sel);
  if(b) b.click();
  return !!b;
}
function uzCerrarTodo(){
  if(cerrarUsadoDOM){ usadoEmpujado = false; const c = cerrarUsadoDOM; cerrarUsadoDOM = null; c(); }
  if(cerrarPedidoDOM){ pedidoEmpujado = false; const c = cerrarPedidoDOM; cerrarPedidoDOM = null; c(); }
  if(FICHA) quitarFicha();
  try{ history.replaceState(null, '', location.pathname); }catch(e){}
}
// Una cotizacion completa, por los botones: equipo, modelo, opcion, bateria, caja, condiciones
async function uzCotizar(e, m, o, bat, conds, caja = 'no'){
  if(uzCot().querySelector('.us-op[data-e]')) uzTocar(`.us-op[data-e="${e}"]`);
  uzTocar(`.us-op[data-m="${m}"]`);
  if(uzCot().querySelector('.us-op[data-o]')) uzTocar(`.us-op[data-o="${o}"]`);
  if(bat) uzTocar(`.us-op[data-bat="${bat}"]`);
  if(uzCot().querySelector('.us-op[data-caja]')) uzTocar(`.us-op[data-caja="${caja}"]`);
  for(const [id, v] of Object.entries(conds)) uzTocar(`.pd-chip[data-cond="${id}"][data-v="${v ? 1 : 0}"]`);
  uzTocar('#us-ver');
  await uzDormir(30);
}
const uzTodoSi = e => Object.fromEntries(equipoUsado(e).condiciones.map(c => [c.id, true]));
// Escribir en un campo como lo haria el cliente
function uzEscribir(sel, v){
  const el = uzCot() && uzCot().querySelector(sel);
  if(!el) return false;
  el.value = v; el.dispatchEvent(new Event('input', { bubbles: true }));
  return true;
}
// Tocar un link de WhatsApp sin que abra nada (su onclick corre igual)
function uzTocarSinIr(a){
  const frenar = e => e.preventDefault();
  document.addEventListener('click', frenar, true);
  try{ a.click(); } finally { document.removeEventListener('click', frenar, true); }
}
// Toca "Enviar por Instagram" sin abrir nada y devuelve lo que copio
// (06/10) Copia primero de forma sincronica (execCommand) y, si no puede, con
// el portapapeles asincronico: los dos de mentira, y se anota cual uso
async function uzTocarIG(a, sinExec){
  const copiado = [];
  const antes = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
  const exec = document.execCommand;
  document.execCommand = function(cmd){
    if(cmd !== 'copy') return exec.apply(document, arguments);
    if(sinExec) return false;
    const t = document.querySelector('#usado textarea[readonly]');
    copiado.push(t ? t.value : '');
    return true;
  };
  Object.defineProperty(navigator, 'clipboard', { configurable: true,
    value: { writeText: t => { copiado.push('ASYNC:' + t); return Promise.resolve(); } } });
  try{ uzTocarSinIr(a); await uzDormir(30); }
  finally{
    document.execCommand = exec;
    if(antes) Object.defineProperty(navigator, 'clipboard', antes); else delete navigator.clipboard;
  }
  return copiado;
}
// "‹ Atrás" ahora tambien vuelve en el historial (06/10), que es asincronico
async function uzAtras(){ uzTocar('.us-atras'); await uzDormir(80); }
// Completa "Otro equipo" (ya abierto)
function uzCompletarOtro(tipo, modelo, memoria, estado){
  uzTocar(`.pd-chip[data-tipo="${tipo}"]`);
  uzEscribir('#us-modelo', modelo); uzEscribir('#us-memoria', memoria); uzEscribir('#us-estado', estado);
}
// Los valores salen del archivo: si Pedro cambia uno, la prueba lo sigue
const uzVale = (e, m, o) => { const x = modeloUsado(equipoUsado(e), m); const op = x && x.opciones.find(y => y.nombre === o); return op ? op.usd : null; };
let V13, MAX, PSP, BAT;      // iPhone 13 128GB, 17 Pro Max 2TB, PS4 Pro sin caja, la bateria del iPhone

async function correrPruebas(){
  V13 = uzVale('iphone', 'iphone-13', '128GB'); MAX = uzVale('iphone', 'iphone-17-pro-max', '2TB');
  PSP = uzVale('playstation', 'ps4-pro', 'Sin caja'); BAT = equipoUsado('iphone') && equipoUsado('iphone').bateria;
  if(!V13 || !MAX || !PSP || !BAT){ ok(false, 'la lista tiene el iPhone 13 128GB, el 17 Pro Max 2TB, la PS4 Pro sin caja y la bateria del iPhone (los casos de esta tanda)'); return; }
  const crudo = await (await fetch('datos/usados.json', { cache: 'no-store' })).json();
  probarLosDatos(crudo);
  await probarLaPregunta();
  await probarLaFicha();
  await probarElPedido();
  await probarArreglos();
  await probarCajaNoSuma();
  await probarCelular();
}

/* ---- El archivo ---- */
function probarLosDatos(j){
  ok(j && j.formato === 'usados/1' && Array.isArray(j.equipos), 'datos/usados.json: formato usados/1', j && j.formato);
  const modelos = [], malas = [];
  (j.equipos || []).forEach(e => (e.grupos || []).forEach(g => (g.modelos || []).forEach(m => {
    modelos.push(m.id);
    (m.opciones || []).forEach(o => {
      if(typeof o.usd !== 'number' || !Number.isInteger(o.usd) || o.usd <= 0 || !String(o.nombre || '').trim())
        malas.push(m.id + ' ' + o.nombre + ': ' + JSON.stringify(o.usd));
    });
    if(!(m.opciones || []).length) malas.push(m.id + ' sin opciones');
  })));
  ok(!malas.length, 'cada opcion tiene nombre y un valor entero en USD (numero, no texto)', malas.slice(0, 3).join(' | ') || modelos.length + ' modelos');
  const rep = modelos.filter((x, i) => modelos.indexOf(x) !== i);
  ok(!rep.length, 'ningun modelo repetido', rep.join(', '));
  const leidos = USADOS.flatMap(e => e.grupos.flatMap(g => g.modelos));
  const opcionesCrudo = (j.equipos || []).flatMap(e => (e.grupos || []).flatMap(g => (g.modelos || []).flatMap(m => m.opciones || []))).length;
  ok(leidos.length === modelos.length && leidos.reduce((s, m) => s + m.opciones.length, 0) === opcionesCrudo,
     'la pagina lee el archivo entero: no se saltea ningun modelo ni opcion', leidos.length + ' modelos, ' + opcionesCrudo + ' opciones');
  const ip = equipoUsado('iphone');
  ok(ip && ip.bateria && ip.bateria.umbral > 0 && ip.bateria.umbral <= 100 && ip.bateria.resta >= 0, 'iPhone: la bateria tiene umbral y lo que resta', ip && JSON.stringify(ip.bateria));
  ok(ip && ip.condiciones.length > 0, 'iPhone: con condiciones', ip && ip.condiciones.map(c => c.texto).join(' | '));
  // La caja (Benja, 20/11): un entero en USD, como los valores; si no, la web deja de preguntarla sin aviso
  const cajasMal = (j.equipos || []).filter(e => e.caja !== undefined && !(e.caja && Number.isInteger(e.caja.suma) && e.caja.suma > 0)).map(e => e.id + ': ' + JSON.stringify(e.caja));
  ok(!cajasMal.length && ip && ip.caja, 'la caja suma un entero en USD (iPhone: con caja +10)', cajasMal.join(' | ') || (ip && JSON.stringify(ip.caja)));
  // caja_no_suma (Benja, 28/11): sólo true, y sólo en un equipo que suma la caja (si no, no dice nada)
  const noSuman = [], noSumanMal = [];
  (j.equipos || []).forEach(e => (e.grupos || []).forEach(g => (g.modelos || []).forEach(m => (m.opciones || []).forEach(o => {
    if(o.caja_no_suma === undefined) return;
    if(o.caja_no_suma === true && e.caja) noSuman.push(m.nombre + ' ' + o.nombre + ' ' + o.usd);
    else noSumanMal.push(m.id + ' ' + o.nombre + ': ' + JSON.stringify(o.caja_no_suma));
  }))));
  ok(!noSumanMal.length, '«caja_no_suma» es true y va en un equipo que suma la caja', noSumanMal.join(' | ') || noSuman.join(' · ') || 'ninguna');
  // Los de hoy, para leerlos en la salida (Pedro, 05/10: 13 128GB 220, 17 Pro Max 2TB 1220, PS4 Pro sin caja 130, bateria 80 % / USD 20)
  info(`valores de hoy: iPhone 13 128GB ${V13} · 17 Pro Max 2TB ${MAX} · PS4 Pro sin caja ${PSP} · bateria ${BAT.umbral} % / USD ${BAT.resta}`);
  const ps = equipoUsado('playstation');
  ok(ps && !ps.bateria && ps.condiciones.length > 0, 'PlayStation: sin bateria, con condiciones', ps && ps.condiciones.map(c => c.texto).join(' | '));
  // "Modelos que no figuren en lo escrito" no se toman: el 12 y el 12 mini no estan
  const nombres = leidos.map(m => m.nombre);
  ok(!nombres.includes('iPhone 12') && !nombres.includes('iPhone 12 mini'), 'lo que no esta en la lista no se ofrece (iPhone 12 y 12 mini)');
  // Benja, 03/12: «del 11 al 12 ya no tomamos más» (ningún 11 ni 12, tampoco Pro o Pro Max)
  ok(!nombres.some(n => /^iPhone 1[12]\b/.test(n)), 'el iPhone 11 y el 12 ya no se toman (Benja, 03/12)', nombres.filter(n => /^iPhone 1[12]\b/.test(n)).join(', ') || 'ninguno');
  // indiceUsados descarta lo que no sirve, sin romper
  const prueba = indiceUsados({ formato: 'usados/1', equipos: [{ id: 'x', nombre: 'X', grupos: [{ nombre: '', modelos: [
    { id: 'a', nombre: 'A', opciones: [{ nombre: '1', usd: '90' }, { nombre: '2', usd: 50 }] }, { id: 'b', nombre: 'B', opciones: [{ nombre: '1', usd: -3 }] }] }] }] });
  ok(prueba && prueba[0].grupos[0].modelos.length === 1 && prueba[0].grupos[0].modelos[0].opciones.length === 1,
     'un valor en texto o negativo no se muestra (ni el modelo que se queda sin opciones)');
  ok(indiceUsados({ formato: 'usados/2', equipos: [] }) === null && indiceUsados(null) === null, 'otro formato o nada: no hay cotizador');
}

/* ---- La pregunta frecuente (05/10) ---- */
async function probarLaPregunta(){
  const i = PREGUNTAS.findIndex(q => q.usados);
  ok(i !== -1 && PREGUNTAS[i].p === '¿Toman mi usado como parte de pago?' && (PREGUNTAS[i].r || []).length > 0,
     '[FAQ] «¿Toman mi usado como parte de pago?» esta en Preguntas frecuentes', i);
  const r = i === -1 ? null : document.querySelector(`#ayuda .ay-r[data-ay="${i}"]`);
  if(!r){ info('[FAQ] la ayuda no esta a la vista: no se probo el boton'); return; }
  const n = USADOS.map(e => e.nombre);
  const lista = n.length > 1 ? n.slice(0, -1).join(', ') + ' y ' + n[n.length - 1] : n[0];
  ok(uzTxt(r).includes('Hoy el cotizador tiene ' + lista + '.'), '[FAQ] dice los equipos del cotizador, de la lista', uzTxt(r.querySelector('.ay-usados p')));
  ok(!USADOS_OTROS || uzTxt(r).includes('También tomamos ' + USADOS_OTROS + ': elegí «Otro equipo»'),
     '[FAQ] y los que se toman sin lista todavia (Apple, Samsung, MacBook: Pedro, 05/10), por «Otro equipo»', USADOS_OTROS);
  // Benja, 06/11: de Samsung solo S25 Ultra y S26 Ultra completos; lentes,
  // cámaras y drones no. Lo mismo que el bot (chatsell-propio, ADR-145).
  ok(/Samsung Galaxy S25 Ultra o S26 Ultra, con caja y cable USB-C a USB-C$/.test(USADOS_OTROS) && !/cargador/.test(USADOS_OTROS),
     '[06/11] de Samsung solo el S25 Ultra y el S26 Ultra, con caja y cable USB-C a USB-C (el cargador no hace falta)', USADOS_OTROS);
  ok(uzTxt(r).includes('No tomamos iPhone 11 ni 12, ni otros modelos de Samsung, ni lentes, cámaras ni drones.'),
     '[06/11 · 03/12] la FAQ dice que no tomamos iPhone 11 ni 12, otros Samsung, ni lentes, cámaras ni drones', uzTxt(r.querySelector('.ay-usados p')));
  ok((USADOS_OTROS_TIPOS.find(([t]) => t === 'Samsung') || [])[1] === 'Galaxy S25 Ultra',
     '[06/11] el ejemplo del modelo Samsung es uno que se toma (antes Galaxy S24 Ultra)');
  const b = r.querySelector('.ay-cotizar');
  ok(b && uzTxt(b) === 'Cotizar mi usado' && b.tagName === 'BUTTON', '[FAQ] con el boton «Cotizar mi usado»');
  if(!b) return;
  USADO = null; guardarUsado();
  b.click();
  await uzDormir(40);
  ok(!!uzCot() && !FICHA && uzPreg() === '¿Qué equipo entregás?', '[FAQ] abre el cotizador sin producto, en el primer paso');
  // "Otro equipo": sin valor, los detalles por WhatsApp, y no se guarda nada
  const fuera = uzCot().querySelector('.us-op[data-fuera]');
  ok(!USADOS_OTROS || (fuera && uzTxt(fuera.querySelector('b')) === 'Otro equipo' && uzTxt(fuera.querySelector('small')) === USADOS_OTROS[0].toUpperCase() + USADOS_OTROS.slice(1)),
     '[otro] el primer paso ofrece «Otro equipo» con lo que se toma sin lista');
  if(fuera){
    fuera.click();
    await uzDormir(30);
    const env = () => uzCot().querySelector('#us-enviar');
    ok(!uzCot().querySelector('#us-enviar-ig').hasAttribute('href'), '[ig] incompleto, Instagram tampoco se puede tocar');
    ok(uzPreg() === 'Otro equipo' && env() && uzTxt(env()) === 'Enviar por WhatsApp' && !env().hasAttribute('href') && !/USD/.test(uzTxt(uzCot().querySelector('.caja'))) &&
       uzTxt(uzCot().querySelector('#us-falta')) === 'Falta qué es, el modelo y cómo está.',
       '[otro] un formulario sin valor: hasta completarlo el WhatsApp no se puede tocar y dice qué falta', uzTxt(uzCot().querySelector('#us-falta')));
    ok([...uzCot().querySelectorAll('.pd-chip[data-tipo]')].map(uzTxt).join(',') === USADOS_OTROS_TIPOS.map(t => t[0]).join(','),
       '[otro] «¿Qué es?» con los botones de la lista', USADOS_OTROS_TIPOS.map(t => t[0]).join(','));
    ok(uzTxt(uzCot().querySelector('.us-intro')).endsWith('No tomamos iPhone 11 ni 12, ni otros modelos de Samsung, ni lentes, cámaras ni drones.'),
       '[06/11 · 03/12] «Otro equipo» avisa que no tomamos iPhone 11 ni 12, otros Samsung, ni lentes, cámaras ni drones', uzTxt(uzCot().querySelector('.us-intro')));
    uzTocar('.pd-chip[data-tipo="MacBook"]');
    ok(uzCot().querySelector('#us-modelo').placeholder === 'Por ejemplo: MacBook Air M2 13"' &&
       document.activeElement === uzCot().querySelector('.pd-chip[data-tipo="MacBook"]'),
       '[otro] elegir qué es cambia el ejemplo del modelo y deja el foco en el botón', uzCot().querySelector('#us-modelo').placeholder);
    uzEscribir('#us-modelo', 'MacBook Air M2 13"');
    uzEscribir('#us-memoria', '8/256GB');
    ok(!env().hasAttribute('href') && uzTxt(uzCot().querySelector('#us-falta')) === 'Falta cómo está.', '[otro] sin «¿Cómo está?» todavía no sale');
    uzEscribir('#us-estado', 'batería al 85 %,   sin golpes,\ncon cargador');
    const mf = env().hasAttribute('href') ? uzWA(env()) : '';
    ok(mf === 'Hola! Quiero entregar mi usado como parte de pago.\n\nMi usado (no está en el cotizador):\nQué es: MacBook\nModelo: MacBook Air M2 13"\nMemoria: 8/256GB\nCómo está: batería al 85 %, sin golpes, con cargador\n\n¿Cuánto me lo toman?',
       '[otro] completo: el WhatsApp sale con todo lo que escribió', mf.replace(/\n/g, ' / '));
    ok(!uzTxt(uzCot().querySelector('#us-falta')), '[otro] y ya no dice que falta nada');
    const envIg = uzCot().querySelector('#us-enviar-ig');
    ok(envIg && uzTxt(envIg) === 'Enviar por Instagram' && envIg.getAttribute('href') === 'https://ig.me/m/advance.tecno',
       '[ig] «Otro equipo» completo: «Enviar por Instagram» abre el chat de @advance.tecno', envIg && envIg.getAttribute('href'));
    const copiaOtro = await uzTocarIG(envIg);
    ok(copiaOtro.length === 1 && copiaOtro[0] === mf && /Copiamos el mensaje/.test(uzTxt(uzCot().querySelector('.us-ig-nota'))),
       '[ig] y copia el mismo mensaje que WhatsApp, y avisa que lo pegue', (copiaOtro[0] || '').slice(0, 60));
    USADO = null; guardarUsado();
    ok(USADO === null, '[otro] escribir no guarda nada todavia');
    uzTocarSinIr(env());
    ok(USADO && USADO.e === 'otro' && USADO.tipo === 'MacBook' && USADO.modelo === 'MacBook Air M2 13"' &&
       (JSON.parse(localStorage.getItem(USADO_KEY) || '{}').estado || '') === 'batería al 85 %, sin golpes, con cargador',
       '[otro] al tocar «Enviar por WhatsApp» queda guardado (el pedido lo sabe)', JSON.stringify(USADO).slice(0, 90));
    await uzAtras();
    await uzDormir(20);
    ok(uzPreg() === '¿Qué equipo entregás?' && uzCot().querySelector('.us-op[data-fuera]').getAttribute('aria-pressed') === 'true',
       '[otro] «Atrás» vuelve al primer paso, con «Otro equipo» marcado');
    uzTocar('.us-op[data-fuera]');
    await uzDormir(20);
    ok(uzCot().querySelector('#us-modelo').value === 'MacBook Air M2 13"' && uzCot().querySelector('#us-estado').value.startsWith('batería al 85 %'),
       '[otro] y al volver, lo escrito sigue ahí');
    await uzAtras();
    await uzDormir(20);
  }
  await uzCotizar('iphone', 'iphone-13', '128GB', 'si', uzTodoSi('iphone'));
  const a = uzCot().querySelector('.botones a.pri'), m = a ? uzWA(a) : '';
  ok(a && uzTxt(a) === 'Enviar por WhatsApp' && m.startsWith('Hola! Quiero entregar mi usado como parte de pago.') && !uzCot().querySelector('.us-cuenta') &&
     m.endsWith('\n\nTe paso fotos y los detalles:'),
     '[FAQ] sin producto: el valor y «Enviar por WhatsApp», sin cuenta, pidiendo las fotos', m.split('\n')[0]);
  uzCerrarTodo();
  USADO = null; guardarUsado();
}

/* ---- La ficha y el cotizador ---- */
async function probarLaFicha(){
  const conStock = PRODUCTOS.filter(p => p.stock && typeof p.precio === 'number' && p.precio > 0 && buscarModelo(clave(p)));
  const caro = conStock.find(p => p.precio > 400) || conStock[0];
  if(!caro){ info('no hay un producto con stock y precio: nada que probar'); return; }
  USADO = null; guardarUsado();
  PEDIDO = PEDIDO.filter(l => l.k !== clave(caro)); guardarPedido();
  abrirFicha(clave(caro), true);
  await uzDormir(60);
  let d = document.getElementById('ficha');
  const bu = d.querySelector('#fi-pedido-caja > #fi-usado'), bp = d.querySelector('#fi-pedido-caja > #fi-pedido');
  ok(!!bu && uzTxt(bu) === '🔁 Entregar mi usado' && bu.tagName === 'BUTTON' && bu.type === 'button',
     '[1B] la ficha con stock tiene «🔁 Entregar mi usado»', caro.desc);
  if(!bu){ quitarFicha(); return; }
  ok(bp && Math.abs(bp.getBoundingClientRect().top - bu.getBoundingClientRect().top) < 1 && bp.getBoundingClientRect().right <= bu.getBoundingClientRect().left,
     '[1B] al lado de «Agregar al pedido», en el mismo renglon', bp && uzTxt(bp));
  ok(bu.closest('.fi-botones') && !bu.classList.contains('pri'), '[1B] en el pie de botones de la ficha, sin competir con WhatsApp (no es el violeta lleno)');
  // Con el producto en el pedido: al lado de "Quitar del pedido"
  togglePedido(clave(caro));
  await uzDormir(20);
  const q = d.querySelector('#fi-pedido-caja > #fi-pedido'), u2 = d.querySelector('#fi-pedido-caja > #fi-usado');
  ok(q && u2 && uzTxt(q) === 'Quitar del pedido' && Math.abs(q.getBoundingClientRect().top - u2.getBoundingClientRect().top) < 1,
     '[1B] con el producto cargado, al lado de «Quitar del pedido»');
  togglePedido(clave(caro));
  await uzDormir(20);

  // 2A: el camino entero
  d.querySelector('#fi-usado').click();
  await uzDormir(40);
  ok(!!uzCot() && !!document.getElementById('ficha') && FICHA === clave(caro), '[2A] el cotizador se abre encima de la ficha, que queda abierta');
  ok(history.state && history.state.usado === true, '[2A] suma una entrada al historial (el Atras del celular lo cierra)');
  ok(uzPreg() === '¿Qué equipo entregás?' && uzPaso() === 'Paso 1 de 6', '[2A] primero el equipo: «Paso 1 de 6»', uzPreg() + ' · ' + uzPaso());
  ok([...uzCot().querySelectorAll('.us-op[data-e]')].map(uzTxt).join(',') === 'iPhone,PlayStation', '[2A] los equipos de la lista: iPhone y PlayStation');
  // Ya entro: tocar una opcion rehace la ventana sin repetir la entrada (05/10)
  await uzDormir(500);
  uzTocar('.us-op[data-e="iphone"]');
  const anim = c => { try{ return c.getAnimations().length; }catch(e){ return 0; } };
  ok(uzCot().classList.contains('montada') && anim(uzCot().querySelector('.caja')) === 0,
     '[anim.] tocar una opcion no repite la entrada de la ventana (sin «pestañazo negro»)', anim(uzCot().querySelector('.caja')));
  ok(uzPreg() === '¿Qué modelo es?' && uzPaso() === 'Paso 2 de 6', '[2A] tocar avanza solo: el modelo', uzPaso());
  const grupos = [...uzCot().querySelectorAll('.us-grupo-rot')].map(uzTxt);
  ok(grupos[0] === 'iPhone 17' && grupos[grupos.length - 1] === 'iPhone 13', '[2A] los modelos por generacion, del 17 al 13 (el 11 y el 12 ya no: Benja, 03/12)', grupos.join(','));
  const b13 = uzCot().querySelector('.us-op[data-m="iphone-13-pro"]');
  ok(b13 && uzTxt(b13) === '13 Pro' && b13.getAttribute('aria-label') === 'iPhone 13 Pro', '[2A] adentro del grupo, «13 Pro» (el lector lee «iPhone 13 Pro»)');
  ok(/tomamos solo estos modelos/.test(uzTxt(uzCot())), '[2A] dice que lo que no esta no se toma');
  uzTocar('.us-op[data-m="iphone-13"]');
  ok(uzPreg() === '¿Cuánta memoria tiene?' && [...uzCot().querySelectorAll('.us-op[data-o]')].map(uzTxt).join(',') === '128GB,256GB,512GB',
     '[2A] la memoria, con las del iPhone 13 de la lista');
  uzTocar('.us-op[data-o="128GB"]');
  ok(uzPreg() === '¿Cuánto marca la salud de la batería?' && [...uzCot().querySelectorAll('.us-op[data-bat]')].map(uzTxt).join(',') === `${BAT.umbral} % o más,Menos de ${BAT.umbral} %,No sé`,
     '[2A] la bateria: 80 % o mas, menos de 80 %, no se');
  // Atras vuelve un paso, con lo elegido marcado
  await uzAtras();
  ok(uzPreg() === '¿Cuánta memoria tiene?' && uzCot().querySelector('.us-op[data-o="128GB"]').getAttribute('aria-pressed') === 'true',
     '[2A] «Atrás» vuelve un paso con lo elegido marcado');
  uzTocar('.us-op[data-o="128GB"]');
  uzTocar('.us-op[data-bat="si"]');
  // La caja (Benja, 20/11/2026: "con caja +$10")
  const CAJA = equipoUsado('iphone').caja;
  ok(CAJA && CAJA.suma > 0 && uzPreg() === '¿Tenés la caja?' && uzPaso() === 'Paso 5 de 6' &&
     [...uzCot().querySelectorAll('.us-op[data-caja]')].map(uzTxt).join(',') === 'Sí,No' &&
     uzTxt(uzCot().querySelector('.us-ayuda')) === `Con la caja te lo tomamos USD ${uzPlata(CAJA && CAJA.suma)} más.`,
     '[caja] despues de la bateria: «¿Tenés la caja?», Sí o No, y cuanto suma', uzPreg() + ' · ' + uzPaso());
  uzTocar('.us-op[data-caja="no"]');
  ok(uzPreg() === '¿Cumple todo esto?' && uzPaso() === 'Paso 6 de 6', '[2A] el estado, ultimo paso');
  const ver = uzCot().querySelector('#us-ver');
  ok(ver && ver.disabled && /Respondé las 4 que faltan/.test(uzTxt(uzCot())), '[2A] «Ver cuánto vale» espera las cuatro respuestas');
  uzTocar('.pd-chip[data-cond="pantalla"][data-v="1"]');
  ok(document.activeElement && document.activeElement.dataset.cond === 'pantalla' && document.activeElement.getAttribute('aria-pressed') === 'true',
     '[2A] el Si queda marcado y con el foco');
  ['faceid', 'piezas', 'icloud'].forEach(id => uzTocar(`.pd-chip[data-cond="${id}"][data-v="1"]`));
  ok(!uzCot().querySelector('#us-ver').disabled, '[2A] con todo respondido se puede ver');
  ok(USADO === null, '[2A] hasta el resultado no se guarda nada (cerrar a mitad no cambia la cotizacion)');
  uzTocar('#us-ver');
  await uzDormir(30);

  // 3A
  const res = uzCot().querySelector('.us-res');
  ok(uzPreg() === 'Tu iPhone 13 128GB sin caja' && res && new RegExp('Te lo tomamos a\\s*USD ' + uzPlata(V13) + '\\b').test(uzTxt(res)) && /si cumple todas las condiciones/.test(uzTxt(res)),
     '[3A] el valor de la lista si cumple todo', uzTxt(res));
  ok(uzTxt(res).includes(`Con la caja serían USD ${uzPlata(CAJA.suma)} más.`), '[caja] sin la caja: el valor de la lista, y cuanto seria con caja', uzTxt(res));
  const n = caro.precio - V13;
  const cuenta = uzFilas(uzCot().querySelector('.us-cuenta'));
  ok(cuenta.includes('USD ' + uzPlata(caro.precio)) && cuenta.includes('Tu iPhone 13 128GB sin caja − USD ' + uzPlata(V13)) && cuenta.includes('Te queda USD ' + uzPlata(n)),
     '[3A] la cuenta: el producto, menos el usado, lo que queda', cuenta.slice(0, 120));
  const a = uzCot().querySelector('.botones a.pri');
  const msj = a ? uzWA(a) : '';
  ok(!/Lo confirmamos al verlo/.test(uzTxt(uzCot().querySelector('.caja'))) &&
     uzTxt(uzCot().querySelector('.us-confirmar')) === 'Para confirmarlo, mandanos fotos y los detalles por WhatsApp o Instagram.',
     '[ig] debajo del valor: «Para confirmarlo, mandanos fotos y los detalles por WhatsApp o Instagram» (Pedro, 06/10)',
     uzTxt(uzCot().querySelector('.us-confirmar')));
  ok(msj.endsWith('\n\nTe paso fotos y los detalles:'), '[ig] y el mensaje de WhatsApp termina pidiéndolas', msj.split('\n').pop());
  const ig = uzCot().querySelector('#us-ig');
  ok(ig && uzTxt(ig) === 'Enviar por Instagram' && ig.getAttribute('href') === 'https://ig.me/m/advance.tecno' && ig.target === '_blank' &&
     ig.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_PRECEDING,
     '[ig] «Enviar por Instagram», debajo de WhatsApp, abre el chat de @advance.tecno', ig && ig.getAttribute('href'));
  const copiado = await uzTocarIG(ig);
  ok(copiado.length === 1 && copiado[0] === msj && /Copiamos el mensaje: pegalo en el chat de Instagram/.test(uzTxt(uzCot().querySelector('.us-ig-nota'))),
     '[ig] tocarlo copia el mismo mensaje que WhatsApp y avisa que lo pegue', uzTxt(uzCot().querySelector('.us-ig-nota')));
  const copiado2 = await uzTocarIG(ig, true);
  ok(copiado2.length === 1 && copiado2[0] === 'ASYNC:' + msj && /Copiamos el mensaje/.test(uzTxt(uzCot().querySelector('.us-ig-nota'))),
     '[ig] si no se puede copiar de una, usa el portapapeles (06/10)', (copiado2[0] || '').slice(0, 30));
  ok(a && uzTxt(a) === 'Enviar por WhatsApp' && msj.includes('quiero entregar mi usado como parte de pago') &&
     msj.includes(`Mi usado: iPhone 13 128GB sin caja, batería ${BAT.umbral} % o más, cumple todas las condiciones: USD ${uzPlata(V13)}`) &&
     msj.includes('Me queda: USD ' + uzPlata(n)), '[3A] el mensaje de WhatsApp con el usado y la cuenta', msj.replace(/\n/g, ' / ').slice(0, 160));
  ok(USADO && USADO.m === 'iphone-13' && JSON.parse(localStorage.getItem(USADO_KEY) || 'null')?.o === '128GB', '[3A] al llegar al resultado queda guardada');

  // Con la caja: suma lo de la lista, lo dice y va en el nombre
  await uzAtras(); await uzAtras();
  ok(uzPreg() === '¿Tenés la caja?' && uzCot().querySelector('.us-op[data-caja="no"]').getAttribute('aria-pressed') === 'true',
     '[caja] «Atrás» vuelve a la caja con lo elegido marcado');
  uzTocar('.us-op[data-caja="si"]'); uzTocar('#us-ver'); await uzDormir(20);
  const resCaja = uzTxt(uzCot().querySelector('.us-res')), msjCaja = uzWA(uzCot().querySelector('.botones a.pri'));
  ok(uzPreg() === 'Tu iPhone 13 128GB con caja' && resCaja.includes('USD ' + uzPlata(V13 + CAJA.suma) + ' ') &&
     resCaja.includes(`Incluye USD ${uzPlata(CAJA.suma)} por la caja.`) &&
     msjCaja.includes(`Mi usado: iPhone 13 128GB con caja, batería ${BAT.umbral} % o más, cumple todas las condiciones: USD ${uzPlata(V13 + CAJA.suma)}`) &&
     USADO && USADO.caja === 'si',
     '[caja] con la caja: el valor mas lo que suma, en el resultado y en el mensaje', resCaja.slice(0, 90));
  await uzAtras(); await uzAtras();
  uzTocar('.us-op[data-caja="no"]'); uzTocar('#us-ver'); await uzDormir(20);
  // Bateria por debajo: resta 20; "no se": el valor y lo que seria con la bateria baja
  await uzAtras(); await uzAtras(); await uzAtras();
  uzTocar('.us-op[data-bat="no"]'); uzTocar('.us-op[data-caja="no"]'); uzTocar('#us-ver'); await uzDormir(20);
  ok(uzTxt(uzCot().querySelector('.us-res')).includes('USD ' + uzPlata(V13 - BAT.resta) + ' ') && uzTxt(uzCot()).includes(`Ya le restamos USD ${uzPlata(BAT.resta)} por la batería`),
     '[3A] bateria por debajo del umbral: el valor menos lo que resta, y lo dice', uzTxt(uzCot().querySelector('.us-res')).slice(0, 80));
  await uzAtras(); await uzAtras(); await uzAtras();
  uzTocar('.us-op[data-bat="nose"]'); uzTocar('.us-op[data-caja="no"]'); uzTocar('#us-ver'); await uzDormir(20);
  const msjNs = uzWA(uzCot().querySelector('.botones a.pri'));
  ok(uzTxt(uzCot().querySelector('.us-res')).includes('USD ' + uzPlata(V13) + ' ') && msjNs.includes('no sé cómo está la batería') &&
     msjNs.includes(`USD ${uzPlata(V13)} (USD ${uzPlata(V13 - BAT.resta)} si la batería está por debajo del ${BAT.umbral} %)`), '[3A] bateria sin saber: el valor, y cuanto si esta baja', msjNs.split('\n')[2]);

  // Algo no cumple: sin numero
  await uzAtras();
  uzTocar('.pd-chip[data-cond="pantalla"][data-v="0"]'); uzTocar('#us-ver'); await uzDormir(20);
  const rev = uzCot().querySelector('.us-res');
  const msjRev = uzWA(uzCot().querySelector('.botones a.pri'));
  ok(rev && rev.classList.contains('rev') && /Mandanos los detalles/.test(uzTxt(rev)) && /mandanos los detalles por WhatsApp/.test(uzTxt(rev)) &&
     !/USD/.test(uzTxt(uzCot().querySelector('.caja'))) && !/en persona/.test(uzTxt(rev)),
     '[3A] si algo no cumple: «Mandanos los detalles» por WhatsApp, sin ningun numero (Pedro, 05/10)', uzTxt(rev).slice(0, 90));
  ok(uzTxt(uzCot().querySelector('.botones a.pri')) === 'Enviar por WhatsApp' && uzTxt(uzCot().querySelector('#us-ig')) === 'Enviar por Instagram' &&
     /mandanos los detalles por WhatsApp o Instagram/.test(uzTxt(rev)),
     '[3A] con «Enviar por WhatsApp» y «Enviar por Instagram»');
  ok(msjRev.includes('Marqué que no cumple: «Pantalla y vidrios sin roturas». Te paso los detalles:') && msjRev.endsWith('Te paso los detalles:') &&
     !/USD \d/.test(msjRev.split('\n\n')[1] || ''),
     '[3A] y el mensaje dice lo que no cumple y termina en «Te paso los detalles:», sin valor', (msjRev.split('\n\n')[1] || '').slice(0, 120));
  // "¿Qué tiene?" (05/10): lo que escribe va en el mensaje y queda guardado
  ok(!!uzCot().querySelector('#us-det') && uzCot().querySelector('#us-det').tagName === 'TEXTAREA',
     '[det] lo que no cumple trae «¿Qué tiene?» para escribir los detalles');
  uzEscribir('#us-det', 'la pantalla tiene una rayita');
  const msjDet = uzWA(uzCot().querySelector('.botones a.pri'));
  ok(msjDet.endsWith('Marqué que no cumple: «Pantalla y vidrios sin roturas». Detalles: la pantalla tiene una rayita') &&
     USADO && USADO.det === 'la pantalla tiene una rayita' && JSON.parse(localStorage.getItem(USADO_KEY) || '{}').det === 'la pantalla tiene una rayita',
     '[det] lo que escribe va en el mensaje y queda guardado', (msjDet.split('\n\n')[1] || '').slice(-80));

  // "Cotizar otro equipo": PS4 Pro sin caja, sin el paso de la bateria
  uzTocar('#us-otro');
  ok(uzPreg() === '¿Qué equipo entregás?', '[3A] «Cotizar otro equipo» vuelve al principio');
  uzTocar('.us-op[data-e="playstation"]');
  ok(uzPaso() === 'Paso 2 de 4', '[2A] la PlayStation tiene 4 pasos (sin bateria)', uzPaso());
  // Un Atrás del historial a un paso del iPhone, ya con la PlayStation elegida: al primero, sin romper (20/11)
  let rompio = '';
  // (con el n de ahora: si no, el cotizador cuenta mal sus entradas del historial al cerrarse)
  try{ irUsadoDesdeHistorial({ usado: true, paso: 'caja', n: usadoEmpujado }); }catch(e){ rompio = String(e); }
  ok(!rompio && uzPreg() === '¿Qué equipo entregás?', '[caja] un Atrás a la caja con la PlayStation elegida vuelve al primer paso', rompio || uzPreg());
  await uzCotizar('playstation', 'ps4-pro', 'Sin caja', '', uzTodoSi('playstation'));
  ok(uzPreg() === 'Tu PS4 Pro sin caja' && uzTxt(uzCot().querySelector('.us-res')).includes('USD ' + uzPlata(PSP) + ' '), '[3A] PS4 Pro sin caja: su valor de la lista', uzPreg());

  // A favor: un usado que vale mas que lo que mira
  const barato = conStock.filter(p => p.precio < MAX).sort((x, y) => x.precio - y.precio)[0];
  // Escape cierra solo el cotizador; la ficha sigue
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  await uzEsperarA(() => !uzCot(), 3000);
  ok(!uzCot() && !!document.getElementById('ficha') && FICHA === clave(caro), '[2A] Escape cierra solo el cotizador: la ficha sigue abierta');
  await uzEsperarA(() => !(history.state && history.state.usado), 3000);
  ok(!(history.state && history.state.usado), '[2A] y saca su entrada del historial');
  if(barato){
    abrirFicha(clave(barato), false);
    await uzDormir(60);
    document.querySelector('#ficha #fi-usado').click();
    await uzDormir(30);
    ok(uzPreg() === 'Tu PS4 Pro sin caja', '[3A] con una cotizacion guardada, otra ficha abre directo en el resultado');
    uzTocar('#us-otro');
    await uzCotizar('iphone', 'iphone-17-pro-max', '2TB', 'si', uzTodoSi('iphone'));
    const c2 = uzFilas(uzCot().querySelector('.us-cuenta')) + ' ' + uzTxt(uzCot().querySelector('.us-cuenta .us-ayuda'));
    const msjF = uzWA(uzCot().querySelector('.botones a.pri'));
    ok(c2.includes('Te queda a favor USD ' + uzPlata(MAX - barato.precio)) && /coordinamos por WhatsApp/.test(c2) &&
       msjF.includes('Me queda a favor: USD ' + uzPlata(MAX - barato.precio)), '[3A] si el usado vale mas: «Te queda a favor USD X»', barato.desc + ' · ' + c2.slice(-70));
    // La X y el Atras del navegador
    uzTocar('.us-cerrar');
    await uzEsperarA(() => !uzCot(), 3000);
    ok(!uzCot() && !!document.getElementById('ficha'), '[2A] la X cierra el cotizador y deja la ficha');
    document.querySelector('#ficha #fi-usado').click();
    await uzDormir(30);
    history.back();
    await uzEsperarA(() => !uzCot(), 3000);
    ok(!uzCot() && !!document.getElementById('ficha'), '[2A] el Atras del navegador cierra el cotizador y deja la ficha');
  }
  quitarFicha();
  // Sin stock: no hay boton
  const agot = PRODUCTOS.find(p => !p.stock && buscarModelo(clave(p)) && buscarModelo(clave(p)).variantes.every(v => !v.stock));
  if(agot){
    abrirFicha(clave(agot), false);
    await uzDormir(40);
    ok(!document.querySelector('#ficha #fi-usado'), '[1B] sin stock no esta (solo «Avisame cuando entre»)', agot.desc);
    quitarFicha();
  }
  uzCerrarTodo();
}

/* ---- El pedido ---- */
async function probarElPedido(){
  const conStock = PRODUCTOS.filter(p => p.stock && typeof p.precio === 'number' && p.precio > 300 && buscarModelo(clave(p)));
  const p1 = conStock[0];
  if(!p1){ info('[5A] sin productos para el pedido'); return; }
  const antes = { pedido: PEDIDO.map(l => ({ ...l })), usado: USADO, cuotas: CUOTAS_PEDIDO };
  try{
    // Sin usado: el mensaje de siempre
    USADO = null; guardarUsado(); USADO_DIJO_NO = false;
    PEDIDO = [{ k: clave(p1), n: 1, color: '' }]; guardarPedido(); pintarPedido();
    const sin = mensajePedido();
    ok(!/usado/i.test(sin) && sin.includes('Total: USD ' + uzPlata(p1.precio)), '[5A] sin usado, el mensaje es el de siempre', sin.split('\n').slice(-1)[0]);
    abrirPedido();
    await uzDormir(30);
    let d = document.getElementById('pedido');
    const bloque = d.querySelector('.pd-usado');
    ok(bloque && uzTxt(bloque.querySelector('.pd-rot')) === '¿Entregás un usado? opcional' &&
       [...bloque.querySelectorAll('.pd-chip')].map(uzTxt).join(',') === 'No,Sí, cotizarlo' && bloque.nextElementSibling === d.querySelector('.pd-entrega'),
       '[5A] el pedido pregunta «¿Entregás un usado?» con No / Sí, cotizarlo, antes de «¿Cómo lo recibís?»');
    // "Sí, cotizarlo" abre el cotizador encima del pedido
    // Tocar un boton del pedido tampoco repite la entrada de la ventana (05/10)
    await uzDormir(500);
    d.querySelector('[data-usado="no"]').click();
    await uzDormir(30);
    d = document.getElementById('pedido');
    ok(d.classList.contains('montada') && (() => { try{ return d.querySelector('.caja').getAnimations().length; }catch(e){ return 0; } })() === 0,
       '[anim.] en el pedido, tocar un boton no repite la entrada de la ventana');
    USADO_DIJO_NO = false;
    d.querySelector('[data-usado="si"]').click();
    await uzDormir(30);
    ok(!!uzCot() && !!document.getElementById('pedido'), '[5A] «Sí, cotizarlo» abre el cotizador encima del pedido');
    await uzCotizar('iphone', 'iphone-13', '128GB', 'si', uzTodoSi('iphone'));
    const cuentaP = uzFilas(uzCot().querySelector('.us-cuenta'));
    ok(cuentaP.startsWith('Tu pedido USD ' + uzPlata(p1.precio)) && cuentaP.includes('Te queda USD ' + uzPlata(p1.precio - V13)),
       '[3A] desde el pedido, la cuenta es con el total del pedido', cuentaP.slice(0, 90));
    ok(uzTxt(uzCot().querySelector('#us-listo')) === 'Listo: volver al pedido' && !uzCot().querySelector('a[href*="wa.me"]'),
       '[5A] y vuelve al pedido (el WhatsApp es el del pedido)');
    uzTocar('#us-listo');
    await uzEsperarA(() => !uzCot(), 3000);
    d = document.getElementById('pedido');
    ok(!uzCot() && !!d, '[5A] «Listo» cierra el cotizador y deja el pedido');
    const subs = uzFilas(d.querySelector('.pd-subs')), tot = uzTxt(d.querySelector('.pd-total'));
    ok(subs.includes('Productos USD ' + uzPlata(p1.precio)) && subs.includes('Tu iPhone 13 128GB sin caja − USD ' + uzPlata(V13)) && tot.startsWith('Total USD ' + uzPlata(p1.precio - V13)),
       '[5A] el usado resta en el total del pedido', subs + ' · ' + tot.slice(0, 30));
    ok(d.querySelector('[data-usado="si"]').getAttribute('aria-pressed') === 'true' && uzTxt(d.querySelector('.pd-usado')).includes(`iPhone 13 128GB sin caja: USD ${uzPlata(V13)} si cumple todas las condiciones`),
       '[5A] la pregunta queda en «Sí» con el usado y su valor', uzTxt(d.querySelector('.pd-usado .pd-ayuda')));
    ok(document.activeElement === d.querySelector('[data-usado="si"]'), '[5A] el foco vuelve a la pregunta del pedido');
    ok($('bp-usd').textContent === 'USD ' + uzPlata(p1.precio - V13), '[5A] la barra de abajo dice lo que queda', $('bp-usd').textContent);
    const msj = mensajePedido();
    ok(msj.includes(`Subtotal: USD ${uzPlata(p1.precio)}\nMi usado (iPhone 13 128GB sin caja, batería ${BAT.umbral} % o más, cumple todas las condiciones): − USD ${uzPlata(V13)}\nTotal: USD ${uzPlata(p1.precio - V13)}`),
       '[5A] el mensaje: subtotal, el usado restando y el total', msj.split('\n\n')[2]);
    // Las cuotas, sobre lo que queda
    if(CUOTAS.length && TC){
      const c = CUOTAS[CUOTAS.length - 1];
      CUOTAS_PEDIDO = c.cuotas;
      const x = cuentaCuotasPedido(), e = cuentaCuotas(p1.precio - V13, c.cuotas);
      ok(x && e && x.total === e.total, '[5A] las cuotas, sobre lo que queda por pagar', x && x.total);
      CUOTAS_PEDIDO = antes.cuotas;
    }
    // "No" lo borra
    d.querySelector('[data-usado="no"]').click();
    await uzDormir(20);
    d = document.getElementById('pedido');
    ok(USADO === null && !localStorage.getItem(USADO_KEY) && !d.querySelector('.pd-subs') && d.querySelector('[data-usado="no"]').getAttribute('aria-pressed') === 'true' &&
       uzTxt(d.querySelector('.pd-total')).startsWith('Total USD ' + uzPlata(p1.precio)), '[5A] «No» borra el usado y el total vuelve');
    // Revision en persona: el total no cambia y el mensaje lo cuenta
    USADO = { e: 'iphone', m: 'iphone-13', o: '128GB', bat: 'si', caja: 'no', cond: { pantalla: true, faceid: false, piezas: true, icloud: true } };
    guardarUsado(); pintarPedido(); redibujarPedido();
    d = document.getElementById('pedido');
    ok(uzTxt(d.querySelector('.pd-total')).includes('menos tu usado, que vemos por WhatsApp') && !d.querySelector('.pd-subs') &&
       /el valor lo vemos por WhatsApp/.test(uzTxt(d.querySelector('.pd-usado'))),
       '[5A] un usado que no cumple todo no resta: el total lo aclara y el valor sale por WhatsApp');
    const msjR = mensajePedido();
    ok(msjR.includes('Total: USD ' + uzPlata(p1.precio)) &&
       msjR.endsWith(`\n\nMi usado: iPhone 13 128GB sin caja, batería ${BAT.umbral} % o más. Marqué que no cumple: «${equipoUsado('iphone').condiciones.find(c => c.id === 'faceid').texto}». Te paso los detalles:`),
       '[5A] y el mensaje lo dice al final, sin valor, terminando en «Te paso los detalles:»', msjR.split('\n\n').pop().slice(0, 110));
    // "Otro equipo" en el pedido (05/10): no resta y va al final del mensaje
    USADO = { e: 'otro', tipo: 'Samsung', modelo: 'Galaxy S23', memoria: '', estado: 'anda perfecto, con un rayón atrás' };
    guardarUsado(); pintarPedido(); redibujarPedido();
    d = document.getElementById('pedido');
    const msjO = mensajePedido();
    ok(msjO.endsWith('\n\nMi usado: Galaxy S23 (Samsung, no está en el cotizador). Cómo está: anda perfecto, con un rayón atrás. ¿Cuánto me lo toman?') &&
       uzTxt(d.querySelector('.pd-total')).includes('menos tu usado, que vemos por WhatsApp') &&
       /Galaxy S23: el valor lo vemos por WhatsApp\. Lo que escribiste va en el mensaje\./.test(uzTxt(d.querySelector('.pd-usado'))),
       '[otro] en el pedido: no resta y va al final del mensaje con lo que escribió', msjO.split('\n\n').pop().slice(0, 100));
    // Desde el pedido: "Sumarlo al pedido"
    USADO = null; guardarUsado(); redibujarPedido();
    document.querySelector('#pedido [data-usado="si"]').click();
    await uzDormir(30);
    uzTocar('.us-op[data-fuera]');
    await uzDormir(20);
    const sumar = uzCot().querySelector('#us-sumar');
    ok(sumar && sumar.disabled && !uzCot().querySelector('a[href*="wa.me"]') && uzTxt(uzCot().querySelector('#us-listo')) === 'Volver al pedido',
       '[otro] desde el pedido: «Sumarlo al pedido» (apagado hasta completarlo) y «Volver al pedido»');
    uzCompletarOtro('iPad', 'iPad Air M2 11"', '128GB', 'como nuevo');
    ok(!uzCot().querySelector('#us-sumar').disabled, '[otro] completo se puede sumar');
    uzTocar('#us-sumar');
    await uzEsperarA(() => !uzCot(), 3000);
    d = document.getElementById('pedido');
    ok(!uzCot() && !!d && USADO && USADO.e === 'otro' && USADO.modelo === 'iPad Air M2 11"' &&
       mensajePedido().endsWith('Mi usado: iPad Air M2 11" 128GB (iPad, no está en el cotizador). Cómo está: como nuevo. ¿Cuánto me lo toman?') &&
       d.querySelector('[data-usado="si"]').getAttribute('aria-pressed') === 'true',
       '[otro] «Sumarlo al pedido» cierra el cotizador y el usado va en el mensaje del pedido');
    // A favor: el usado paga todo, sin cuotas
    const barato = PRODUCTOS.filter(p => p.stock && typeof p.precio === 'number' && p.precio > 0 && p.precio < MAX && buscarModelo(clave(p))).sort((x, y) => x.precio - y.precio)[0];
    if(barato){
      PEDIDO = [{ k: clave(barato), n: 1, color: '' }]; guardarPedido();
      USADO = { e: 'iphone', m: 'iphone-17-pro-max', o: '2TB', bat: 'si', caja: 'no', cond: uzTodoSi('iphone') };
      guardarUsado(); pintarPedido(); redibujarPedido();
      d = document.getElementById('pedido');
      const fav = MAX - barato.precio;
      ok(uzTxt(d.querySelector('.pd-total')).startsWith('Te queda a favor USD ' + uzPlata(fav)) && !d.querySelector('.pd-cuotas'),
         '[5A] si el usado vale mas: «Te queda a favor» y no se ofrecen cuotas', uzTxt(d.querySelector('.pd-total')));
      ok(mensajePedido().includes('Me queda a favor: USD ' + uzPlata(fav)) && !/tarjeta/.test(mensajePedido()) && $('bp-usd').textContent === 'A favor USD ' + uzPlata(fav),
         '[5A] el mensaje y la barra dicen lo que queda a favor', $('bp-usd').textContent);
    }
    // "Cambiar" arranca del primer paso con lo de antes marcado
    USADO = { e: 'iphone', m: 'iphone-13', o: '128GB', bat: 'si', caja: 'no', cond: uzTodoSi('iphone') };
    guardarUsado(); redibujarPedido();
    document.querySelector('#pedido .pd-cambiar-usado').click();
    await uzDormir(30);
    ok(uzPreg() === '¿Qué equipo entregás?' && uzCot().querySelector('.us-op[data-e="iphone"]').getAttribute('aria-pressed') === 'true',
       '[5A] «Cambiar» arranca del primer paso, con lo de antes marcado');
    // Escape: solo el cotizador
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await uzEsperarA(() => !uzCot(), 3000);
    ok(!uzCot() && !!document.getElementById('pedido'), '[5A] Escape cierra el cotizador y el pedido sigue abierto');
  } finally {
    uzCerrarTodo();
    PEDIDO = antes.pedido; guardarPedido();
    USADO = antes.usado; guardarUsado(); CUOTAS_PEDIDO = antes.cuotas;
    pintarPedido();
  }
}

/* ---- Los arreglos de la auditoria (06/10) ---- */
async function probarArreglos(){
  const antes = { pedido: PEDIDO.map(l => ({ ...l })), usado: USADO };
  try{
    let roto = null;
    try{ roto = linkWA('Hola \uD83D'); }catch(e){ roto = 'EXCEPCION ' + e.name; }
    ok(typeof roto === 'string' && roto.startsWith('https://wa.me/'), '[arreglos] un emoji cortado no rompe el link de WhatsApp', String(roto).slice(-24));
    // Productos "a consultar" + un usado que vale mas: lo que sobra queda a favor
    const conPrecio = PRODUCTOS.filter(p => p.stock && typeof p.precio === 'number' && p.precio > 0 && p.precio < V13 && buscarModelo(clave(p))).sort((x, y) => x.precio - y.precio)[0];
    // Si hoy no hay ninguno "a consultar", uno con stock pasa a serlo un momento
    let aConsultar = PRODUCTOS.find(p => p.stock && p.precio === null && buscarModelo(clave(p)));
    let precioOriginal;
    if(!aConsultar){
      aConsultar = PRODUCTOS.find(p => p.stock && typeof p.precio === 'number' && p !== conPrecio && buscarModelo(clave(p)));
      if(aConsultar){ precioOriginal = aConsultar.precio; aConsultar.precio = null; }
    }
    try{ if(conPrecio && aConsultar){
      PEDIDO = [{ k: clave(conPrecio), n: 1, color: '' }, { k: clave(aConsultar), n: 1, color: '' }]; guardarPedido();
      USADO = { e: 'iphone', m: 'iphone-13', o: '128GB', bat: 'si', caja: 'no', cond: uzTodoSi('iphone') }; guardarUsado(); pintarPedido();
      const fav = V13 - conPrecio.precio, m = mensajePedido();
      ok(aFavorPedido() && m.includes(`Me queda a favor: USD ${uzPlata(fav)}, más los productos a consultar`) && $('bp-usd').textContent === `A favor USD ${uzPlata(fav)} +`,
         '[arreglos] con productos a consultar, lo que sobra del usado queda a favor (antes daba USD 0)', $('bp-usd').textContent);
    } else info('[arreglos] no hay productos para armar el caso "a consultar": no se probo'); }
    finally{ if(precioOriginal !== undefined) aConsultar.precio = precioOriginal; }
    // Todo sin stock + usado: va en el mensaje
    const sinStock = PRODUCTOS.find(p => !p.stock && buscarModelo(clave(p)));
    if(sinStock){
      PEDIDO = [{ k: clave(sinStock), n: 1, color: '' }]; guardarPedido();
      USADO = { e: 'otro', tipo: 'Samsung', modelo: 'Galaxy S23', memoria: '', estado: 'impecable' }; guardarUsado(); pintarPedido();
      ok(mensajePedido().includes('Mi usado: Galaxy S23 (Samsung, no está en el cotizador). Cómo está: impecable.'),
         '[arreglos] con todo sin stock, el usado igual va en el mensaje', mensajePedido().split('\n\n').pop().slice(0, 80));
    }
    // La pregunta frecuente sin la lista
    const u0 = USADOS; USADOS = null; const faq = htmlAyudaUsados(); USADOS = u0;
    ok(/Escribinos por WhatsApp/.test(faq) && !/ay-cotizar/.test(faq), '[arreglos] sin la lista, la pregunta no promete el boton');
    // Corregir una respuesta y cerrar: no sigue la vieja
    PEDIDO = antes.pedido.slice(); guardarPedido();
    USADO = { e: 'iphone', m: 'iphone-13', o: '128GB', bat: 'si', caja: 'no', cond: uzTodoSi('iphone') }; guardarUsado(); pintarPedido();
    abrirCotizador(); await uzDormir(40);
    ok(uzPreg() === 'Tu iPhone 13 128GB sin caja', '[arreglos] con una cotizacion guardada abre en el resultado', uzPreg());
    await uzAtras();
    ok(uzPreg() === '¿Cumple todo esto?', '[arreglos] «Atrás» al estado', uzPreg());
    uzTocar('.pd-chip[data-cond="pantalla"][data-v="0"]');
    ok(USADO === null && !localStorage.getItem(USADO_KEY), '[arreglos] corregir una respuesta suelta la cotizacion vieja: el pedido no sigue restando');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await uzEsperarA(() => !uzCot(), 3000);
    ok(!uzCot() && USADO === null, '[arreglos] y al cerrar sin terminar no vuelve la vieja');
    // El Atras del navegador vuelve un paso
    await uzEsperarA(() => !(history.state && history.state.usado), 3000);
    abrirCotizador(); await uzDormir(40);
    uzTocar('.us-op[data-e="iphone"]'); uzTocar('.us-op[data-m="iphone-13"]');
    ok(uzPreg() === '¿Cuánta memoria tiene?', '[arreglos] paso 3', uzPreg());
    history.back(); await uzEsperarA(() => uzPreg() === '¿Qué modelo es?', 3000);
    ok(!!uzCot() && uzPreg() === '¿Qué modelo es?', '[arreglos] el Atras del navegador vuelve un paso y no cierra el cotizador (antes cerraba todo)', uzPreg());
    history.back(); await uzEsperarA(() => uzPreg() === '¿Qué equipo entregás?', 3000);
    ok(!!uzCot() && uzPreg() === '¿Qué equipo entregás?', '[arreglos] otro Atras, otro paso', uzPreg());
    history.back(); await uzEsperarA(() => !uzCot(), 3000);
    ok(!uzCot(), '[arreglos] y desde el primer paso, el Atras lo cierra');
    // Cerrar desde un paso avanzado no deja entradas del cotizador
    abrirCotizador(); await uzDormir(40);
    uzTocar('.us-op[data-e="iphone"]'); uzTocar('.us-op[data-m="iphone-13"]');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await uzEsperarA(() => !uzCot() && !(history.state && history.state.usado), 3000);
    ok(!uzCot() && !(history.state && history.state.usado), '[arreglos] cerrar desde un paso avanzado vuelve todas sus entradas del historial');
  } finally {
    uzCerrarTodo();
    PEDIDO = antes.pedido; guardarPedido(); USADO = antes.usado; guardarUsado(); pintarPedido();
  }
}

/* ---- La caja que no suma (Benja, 28/11/2026) ----
   "En estos casos no suma si tiene la caja, pero sí se resta si están menos
   del 80 %": la opción con caja_no_suma no pregunta la caja y vale lo mismo. */
async function probarCajaNoSuma(){
  const antes = { pedido: PEDIDO.map(l => ({ ...l })), usado: USADO };
  try{
    // Sin depender de la lista de hoy: una lista de mentira con las dos opciones
    const fake = indiceUsados({ formato: 'usados/1', equipos: [{ id: 'iphone', nombre: 'iPhone', bateria: { umbral: 80, resta: 20 }, caja: { suma: 10 },
      condiciones: [{ id: 'pantalla', texto: 'Pantalla' }], grupos: [{ nombre: '', modelos: [{ id: 'x', nombre: 'iPhone X', opciones: [
        { nombre: '256GB', usd: 600, caja_no_suma: true }, { nombre: '512GB', usd: 750 }, { nombre: '1TB', usd: 800, caja_no_suma: 'si' }] }] }] }] });
    const u0 = USADOS; USADOS = fake;
    try{
      const ops = fake[0].grupos[0].modelos[0].opciones;
      ok(ops[0].cajaNoSuma === true && !ops[1].cajaNoSuma && !ops[2].cajaNoSuma, '[nocaja] se lee sólo «caja_no_suma: true» (un texto no cuenta)');
      const cot = (o, bat, caja) => cotizacionUsado({ e: 'iphone', m: 'x', o, bat, caja, cond: { pantalla: true } });
      const a = cot('256GB', 'si', ''), b = cot('256GB', 'si', 'si'), c = cot('256GB', 'no', 'si'), d = cot('512GB', 'si', 'si'), e = cot('512GB', 'si', '');
      ok(a && a.valor === 600 && a.nombre === 'iPhone X 256GB' && b && b.valor === 600 && b.nombre === 'iPhone X 256GB',
         '[nocaja] sin preguntar la caja vale lo de la lista, y una caja guardada de antes no suma ni va en el nombre', [a && a.valor, b && b.valor, b && b.nombre].join(' · '));
      ok(c && c.valor === 580, '[nocaja] la batería por debajo del 80 % sí resta', c && c.valor);
      ok(d && d.valor === 760 && d.nombre === 'iPhone X 512GB con caja' && e === null, '[nocaja] la otra memoria sigue igual: pide la caja y suma', [d && d.valor, d && d.nombre, e].join(' · '));
      ok(!pasosUsado({ e: 'iphone', m: 'x', o: '256GB', cond: {} }).includes('caja') && pasosUsado({ e: 'iphone', m: 'x', o: '512GB', cond: {} }).includes('caja') &&
         pasosUsado({ e: 'iphone', m: 'x', o: '', cond: {} }).includes('caja'),
         '[nocaja] el paso de la caja no está en esa opción (sí en las otras y antes de elegir)');
    } finally { USADOS = u0; }

    // Con la lista de hoy, por los botones
    let ns = null;
    for(const g of equipoUsado('iphone').grupos) for(const m of g.modelos) for(const o of m.opciones) if(!ns && o.cajaNoSuma) ns = { m, o };
    if(!ns){ info('[nocaja] la lista de hoy no tiene ninguna opción con caja_no_suma: no se probó en pantalla'); return; }
    USADO = null; guardarUsado(); pintarPedido();
    await uzEsperarA(() => !(history.state && history.state.usado), 3000);
    abrirCotizador(); await uzDormir(40);
    uzTocar('.us-op[data-e="iphone"]'); uzTocar(`.us-op[data-m="${ns.m.id}"]`);
    if(uzCot().querySelector('.us-op[data-o]')) uzTocar(`.us-op[data-o="${ns.o.nombre}"]`);
    uzTocar('.us-op[data-bat="si"]');
    ok(uzPreg() === '¿Cumple todo esto?' && /^Paso (\d+) de \1$/.test(uzPaso()),
       `[nocaja] ${ns.m.nombre} ${ns.o.nombre}: de la batería pasa al estado, sin la caja`, uzPreg() + ' · ' + uzPaso());
    for(const id of Object.keys(uzTodoSi('iphone'))) uzTocar(`.pd-chip[data-cond="${id}"][data-v="1"]`);
    uzTocar('#us-ver'); await uzDormir(30);
    const res = uzTxt(uzCot().querySelector('.us-res')), msj = uzWA(uzCot().querySelector('.botones a.pri'));
    ok(uzPreg() === `Tu ${ns.m.nombre} ${ns.o.nombre}` && res.includes('USD ' + uzPlata(ns.o.usd) + ' ') && !/caja/i.test(res) &&
       msj.includes(`Mi usado: ${ns.m.nombre} ${ns.o.nombre}, batería`) && msj.includes(`: USD ${uzPlata(ns.o.usd)}`) && !/con caja|sin caja/.test(msj),
       '[nocaja] el valor de la lista, sin «con/sin caja» en el resultado ni en el mensaje', res.slice(0, 90));
    ok(USADO && USADO.o === ns.o.nombre && USADO.caja === '', '[nocaja] la cotización guardada no lleva caja', USADO && JSON.stringify({ o: USADO.o, caja: USADO.caja }));
    await uzAtras(); await uzAtras();
    uzTocar('.us-op[data-bat="no"]');
    for(const id of Object.keys(uzTodoSi('iphone'))) uzTocar(`.pd-chip[data-cond="${id}"][data-v="1"]`);
    uzTocar('#us-ver'); await uzDormir(30);
    ok(uzTxt(uzCot().querySelector('.us-res')).includes('USD ' + uzPlata(ns.o.usd - BAT.resta) + ' ') && uzTxt(uzCot()).includes(`Ya le restamos USD ${uzPlata(BAT.resta)} por la batería`),
       '[nocaja] con la batería por debajo, resta igual', uzTxt(uzCot().querySelector('.us-res')).slice(0, 80));
  } finally {
    uzCerrarTodo();
    PEDIDO = antes.pedido; guardarPedido(); USADO = antes.usado; guardarUsado(); pintarPedido();
  }
}

/* ---- En el celular ---- */
async function probarCelular(){
  const p = PRODUCTOS.find(x => x.stock && typeof x.precio === 'number' && buscarModelo(clave(x)));
  if(!p) return;
  // El iframe lee la cotizacion de este navegador: sin ninguna, arranca del primer paso
  USADO = null; guardarUsado();
  for(const ancho of [360, 390]){
    const f = document.createElement('iframe');
    f.style.cssText = `width:${ancho}px;height:740px;border:0;position:absolute;left:-9999px;top:0`;
    f.src = 'index.html';
    document.body.appendChild(f);
    try{
      const listo = await uzEsperarA(() => f.contentWindow.eval('MODELOS.length && FUENTE && USADOS'), 40000);
      ok(listo, `[${ancho}] el celular carga, con la lista de usados`);
      if(!listo) continue;
      const w = f.contentWindow, doc = f.contentDocument;
      try{ w.pararOfertas?.(); w.pararPaseos?.(); w.pararMundos?.(); }catch(e){}
      w.eval(`abrirFicha(${JSON.stringify(clave(p))}, null)`);
      await uzDormir(400);
      const a = doc.querySelector('#ficha #fi-pedido'), u = doc.querySelector('#ficha #fi-usado');
      const ra = a && a.getBoundingClientRect(), ru = u && u.getBoundingClientRect();
      ok(ra && ru && Math.abs(ra.top - ru.top) < 1 && uzRenglones(a) === 1 && uzRenglones(u) === 1 && Math.abs(ra.height - ru.height) < 1,
         `[1B · ${ancho}] «Agregar al pedido» y «Entregar mi usado» lado a lado, en un renglon cada uno`, ra && ru && `${Math.round(ra.width)}x${Math.round(ra.height)} / ${Math.round(ru.width)}x${Math.round(ru.height)}`);
      ok(u && u.scrollWidth <= u.clientWidth + 1 && a.scrollWidth <= a.clientWidth + 1, `[1B · ${ancho}] el texto entra sin cortarse`);
      /* Con otra version del modelo en el pedido ("Ya tenés en el pedido",
         5.2): el del usado va debajo del pie, aparte de los dos botones del
         aviso, y el pie no crece (las guardas de la 5.2 y del pie) */
      const par = w.eval(`(() => { const m = MODELOS.find(x => x.variantes.filter(v => v.stock && typeof v.precio === 'number').length > 1);
        if(!m) return null; const vs = m.variantes.filter(v => v.stock && typeof v.precio === 'number'); return [clave(vs[0]), clave(vs[1])]; })()`);
      if(par){
        w.eval(`quitarFicha(); abrirFicha(${JSON.stringify(par[0])}, null)`);
        await uzDormir(400);
        const cta = doc.querySelector('#ficha .fi-botones .cta').getBoundingClientRect().height;
        w.eval(`togglePedido(${JSON.stringify(par[1])})`);
        await uzDormir(150);
        const pie = doc.querySelector('#ficha .fi-botones'), abajoU = doc.querySelector('#ficha .fi-usado-abajo');
        const ub = doc.querySelector('#ficha #fi-usado');
        ok(!!doc.getElementById('fi-ya') && abajoU && ub && ub.parentNode === abajoU && !pie.contains(ub) &&
           abajoU.previousElementSibling === doc.querySelector('#ficha .fi-ya-abajo') && doc.querySelectorAll('#ficha .fi-ya-abajo button').length === 2,
           `[1B · ${ancho}] con «Ya tenés en el pedido», el del usado va debajo del pie, despues de los dos del aviso`);
        ok(pie.getBoundingClientRect().height <= cta + 9 + 42 + 26 + 1, `[1B · ${ancho}] y el pie no crece`, Math.round(pie.getBoundingClientRect().height) + ' px');
        ok(ub && uzRenglones(ub) === 1, `[1B · ${ancho}] en un renglon`, ub && uzTxt(ub));
        ub && ub.click();
        await uzDormir(60);
        ok(!!doc.getElementById('usado'), `[1B · ${ancho}] y abre el cotizador`);
        w.eval('if(cerrarUsadoDOM){ usadoEmpujado = false; const c = cerrarUsadoDOM; cerrarUsadoDOM = null; c(); }');
        w.eval(`togglePedido(${JSON.stringify(par[1])})`);
        await uzDormir(150);
        ok(!doc.querySelector('#ficha .fi-usado-abajo') && doc.querySelectorAll('#ficha #fi-usado').length === 1 && doc.querySelector('#ficha #fi-pedido-caja > #fi-usado'),
           `[1B · ${ancho}] sin el aviso vuelve a su lugar, uno solo`);
        w.eval(`quitarFicha(); abrirFicha(${JSON.stringify(clave(p))}, null)`);
        await uzDormir(400);
      }
      doc.querySelector('#ficha #fi-usado').click();
      await uzDormir(100);
      const caja = doc.querySelector('#usado .caja');
      ok(caja && caja.scrollWidth <= caja.clientWidth + 1, `[2A · ${ancho}] el cotizador no se sale de costado`, caja && caja.scrollWidth + ' / ' + caja.clientWidth);
      w.eval(`document.querySelector('#usado .us-op[data-e="iphone"]').click()`);
      await uzDormir(60);
      const ops = [...doc.querySelectorAll('#usado .us-op[data-m]')];
      ok(ops.length && ops.every(b => b.getBoundingClientRect().height >= 44), `[2A · ${ancho}] los botones de los modelos se tocan con el dedo (44 px o mas)`, ops[0] && Math.round(ops[0].getBoundingClientRect().height));
      w.eval('if(cerrarUsadoDOM){ usadoEmpujado = false; const c = cerrarUsadoDOM; cerrarUsadoDOM = null; c(); } quitarFicha()');
    } catch(e){ ok(false, `[${ancho}] excepcion`, String(e).slice(0, 80)); }
    finally { f.remove(); }
  }
}
