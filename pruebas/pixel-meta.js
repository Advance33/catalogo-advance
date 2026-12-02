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
  const corre = (host, dnt, query = '') => {
    const puestos = [], cambios = []; let alCargar = null, espera = null;
    const doc = { createElement: () => ({}), getElementsByTagName: () => [{ parentNode: { insertBefore: (t) => puestos.push(t.src) } }] };
    const win = { doNotTrack: undefined, addEventListener: (t, f) => { if(t === 'load') alCargar = f; } };
    const loc = { hostname: host, href: 'https://' + host + '/' + query };
    const f = new Function('window', 'document', 'location', 'navigator', 'history', 'setTimeout', 'with(window){' + src + '}');
    f(win, doc, loc, { doNotTrack: dnt }, { state: 'x', replaceState: (a, b, c) => cambios.push(a + ' ' + c) }, (g, ms) => { espera = { g, ms }; });
    if(alCargar) alCargar();
    if(espera) espera.g();
    return { puestos, cambios, unaVisita: !!(win.fbq && win.fbq.disablePushState), cola: win.fbq ? win.fbq.queue.map(a => [...a].join(' ')) : null };
  };
  const si = corre('catalogo.advancetecno.com.ar', null);
  ok(si.puestos.join() === 'https://connect.facebook.net/en_US/fbevents.js' && si.cola.join('|') === 'init 1232784785019124|track PageView' && si.unaVisita, 'en el sitio publicado carga el de Meta y anota una visita por carga', JSON.stringify(si));
  ok(si.cambios.length === 0 && corre('catalogo.advancetecno.com.ar', null, '?cat=CEL&fbclid=ABC#p=X').cambios.join() === 'x /?cat=CEL#p=X', 'el fbclid sale de la dirección después; sin él, no la toca');
  ok(corre('localhost', null).puestos.length === 0 && corre('advance33.github.io', null).puestos.length === 0, 'en otra dirección, no');
  ok(corre('catalogo.advancetecno.com.ar', '1').puestos.length === 0, 'si el navegador pide no ser seguido, tampoco');
}
