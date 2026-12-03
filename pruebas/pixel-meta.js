// El pixel de Meta (02/12/2026): la portada lo carga una sola vez, con el número que pasó el equipo, y
// fuera de catalogo.advancetecno.com.ar (acá) no corre ni le pide nada a Meta.
const R = []; let fallas = 0;
const ok = (c,t,x) => { R.push((c?'  OK  ':'FALLA ')+t+(x!==undefined?('  ['+x+']'):'')); if(!c) fallas++; };
const esperar = setInterval(() => {
  if(!MODELOS.length || !document.querySelectorAll('#cats .chip').length) return;
  clearInterval(esperar);
  correr().catch(e => { R.push('EXCEPCION: '+(e&&e.stack||e)); fallas++; }).finally(() => {
    try{ pararPaseos(); pararOfertas(); }catch(e){}
    for(let i=1;i<5000;i++) clearInterval(i);
    const pre=document.createElement('pre'); pre.id='RESULTADO';
    pre.textContent='\n===== '+(fallas?fallas+' FALLA(S)':'TODO OK')+' =====\n'+R.join('\n');
    document.body.appendChild(pre);
  });
}, 150);

async function correr(){
  const tags = document.querySelectorAll('script[src="assets/pixel-meta.js"]');
  ok(tags.length === 1 && tags[0].defer, 'la portada carga assets/pixel-meta.js una vez, sin frenar la página', tags.length);
  const src = await (await fetch('assets/pixel-meta.js', { cache: 'no-cache' })).text();
  ok(typeof window.fbq === 'undefined' && !document.querySelector('script[src*="connect.facebook.net"]'), 'acá no corre ni le pide nada a Meta');
  if(!src.trim()){ R.push('  (apagado: el archivo está vacío)'); return; }
  ok((src.match(/fbq\('init', '1232784785019124'\)/g) || []).length === 1 && (src.match(/fbq\('track', 'PageView'\)/g) || []).length === 1, 'con el número del pixel y una visita');
  // El mismo archivo, con la dirección y el navegador de mentira: cuándo corre y cuándo no.
  const corre = (host, dnt) => {
    const puestos = [];
    const doc = { createElement: () => ({}), addEventListener() {}, getElementsByTagName: () => [{ parentNode: { insertBefore: (t) => puestos.push(t.src) } }] };
    const win = { doNotTrack: undefined };
    const f = new Function('window', 'document', 'location', 'navigator', 'with(window){' + src + '}');
    f(win, doc, { hostname: host }, { doNotTrack: dnt });
    return { puestos, unaVisita: !!(win.fbq && win.fbq.disablePushState), cola: win.fbq ? win.fbq.queue.map(a => [...a].join(' ')) : null };
  };
  const si = corre('catalogo.advancetecno.com.ar', null);
  ok(si.puestos.join() === 'https://connect.facebook.net/en_US/fbevents.js' && si.cola.join('|') === 'init 1232784785019124|track PageView' && si.unaVisita && src.indexOf('disablePushState = true') < src.indexOf("fbq('init'"), 'en el sitio publicado carga el de Meta y anota una visita por carga', JSON.stringify(si));
  // La consulta por WhatsApp (03/12): un DOM de mentira, con lo justo para cada botón.
  const tocar = (boton, extra = {}) => {
    const oyentes = {}, cola = [];
    const el = (x) => Object.assign({ id: '', getAttribute: (k) => (x.attrs || {})[k] || null, hasAttribute: (k) => !!(x.attrs || {})[k], classList: { contains: (c) => (x.clases || []).includes(c) },
      closest: (sel) => { const q = sel.split(/\s*,\s*/).find((k) => (x.arriba || {})[k]); return q ? el(x.arriba[q]) : null; }, querySelector: (q) => (x.adentro || {})[q] || null }, x);
    const doc = { createElement: () => ({}), getElementsByTagName: () => [{ parentNode: { insertBefore() {} } }],
      addEventListener: (t, f) => { oyentes[t] = f; }, querySelector: (q) => (extra.pagina || {})[q] || null };
    const win = {};
    new Function('window', 'document', 'location', 'navigator', 'with(window){' + src + '}')(win, doc, { hostname: 'catalogo.advancetecno.com.ar' }, {});
    const a = el(boton);
    if (boton.tecla) oyentes.keydown({ key: 'Enter', repeat: !!boton.repetida, target: Object.assign(a, { value: boton.valor || '' }) });
    else oyentes[boton.medio ? 'auxclick' : 'click']({ type: boton.medio ? 'auxclick' : 'click', button: boton.medio ? 1 : 0, target: { closest: (sel) => (sel.includes('wa.me') ? a : null) } });
    return win.fbq.queue.filter((q) => q[1] === 'Contact').map((q) => JSON.stringify(q[2]));
  };
  const t = (n, resto = '') => ({ textContent: n + resto, childNodes: [{ nodeType: 3, nodeValue: n }] });
  const ficha = { adentro: { '.fi-marca': t('Apple', 'Usado'), '.fi-nombre': t('iPhone 17 Pro') } };
  const tarjeta = { adentro: { '.marca': t('Sony', '🔥 Destacado'), '.nombre': t('Sony A7 IV') } };
  const casos = [
    [tocar({ arriba: { '#ficha': ficha } }), '{"desde":"ficha","content_name":"Apple iPhone 17 Pro"}'],
    [tocar({ arriba: { '.card': tarjeta } }), '{"desde":"tarjeta","content_name":"Sony A7 IV"}'],
    [tocar({ id: 'wa-flotante' }), '{"desde":"flotante"}'],
    [tocar({ id: 'bp-enviar' }), '{"desde":"pedido"}'],
    [tocar({ arriba: { '#usado': {} } }), '{"desde":"usado"}'],
    [tocar({ clases: ['wa'] }, { pagina: { 'h1': t('iPhone 17 Pro'), '.marca': t('Apple') } }), '{"desde":"producto","content_name":"Apple iPhone 17 Pro"}'],
    [tocar({ id: 'pedilo-btn' }), '{"desde":"pedilo"}'],
    [tocar({ id: 'pedilo-q', tecla: true, valor: 'un drone' }), '{"desde":"pedilo"}'],
    [tocar({ arriba: { 'footer': {} } }), '{"desde":"pie"}'],
    [tocar({ id: 'wa-flotante', medio: true }), '{"desde":"flotante"}'],
  ];
  ok(casos.every(([v, e]) => v.length === 1 && v[0] === e), 'cada toque a WhatsApp va como Contact, con de dónde vino y el producto si está a la vista', JSON.stringify(casos.map((c) => c[0])));
  ok(tocar({ id: 'pedilo-q', tecla: true, valor: 'ab' }).length === 0 && tocar({ id: 'pedilo-q', tecla: true, valor: 'un drone', repetida: true }).length === 0, 'el Enter de «¿Buscás algo?» con menos de 3 letras, o dejado apretado, no');
  ok(tocar({ arriba: { '.card': tarjeta }, attrs: { title: 'Avisame cuando entre' } }).length === 0 && tocar({ clases: ['wa'], textContent: 'Avisame cuando entre' }, { pagina: { 'h1': t('X') } }).length === 0, '«Avisame cuando entre» (agotado) no es una consulta: no va, ni en la tarjeta (ícono) ni en la página');
  ok(corre('localhost', null).puestos.length === 0 && corre('advance33.github.io', null).puestos.length === 0, 'en otra dirección, no');
  ok(corre('catalogo.advancetecno.com.ar', '1').puestos.length === 0, 'si el navegador pide no ser seguido, tampoco');
}
