/* Meta Pixel (Benja, 02/12/2026: lo pidió el equipo para la pauta). Es el código que da Meta, con estos
   cuidados:
   - sólo corre en el sitio publicado (ni en una copia local ni en las pruebas) y no corre si el navegador
     pide no ser seguido, la misma regla que la medición propia (MEDICIÓN, en index.html);
   - una visita por carga (disablePushState): la portada cambia la dirección con cada filtro, búsqueda y
     ficha, y Meta contaría cada cambio como otra visita;
   - sin la imagen para el que no tiene JavaScript: no mira ni la dirección ni el «no ser seguido».
   - cada toque a WhatsApp va como «Contact» (abajo, desde el 03/12/2026).
   Meta además anota solo los clics en botones, con su texto y la dirección de ese momento (es su
   configuración de siempre). Los utm_* de un aviso la web los saca de la dirección al cargar
   (CLAVES_DE_PAUTA, en index.html), así que Meta no los ve; el fbclid, que es con lo que atribuye, sí.
   Lo cargan la portada y las páginas que arma herramientas/paginas-producto.py. Para apagarlo, vaciar
   este archivo y publicar. */
(function () {
  if (location.hostname !== 'catalogo.advancetecno.com.ar') return;
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
  !function(f,b,e,v,n,t,s)
  {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};
  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
  n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];
  s.parentNode.insertBefore(t,s)}(window, document,'script',
  'https://connect.facebook.net/en_US/fbevents.js');
  fbq.disablePushState = true;
  fbq('init', '1232784785019124');
  fbq('track', 'PageView');

  // La consulta por WhatsApp (Benja, 03/12/2026): cada toque a un botón de WhatsApp va como «Contact»,
  // el evento de Meta para «quiere hablar con la tienda», con de dónde vino y el producto si está a la
  // vista. Nada de lo que escribe el cliente. Lo mismo que la medición propia anota como «whatsapp» y
  // «pedilo» (MEDICIÓN, en index.html), contado aparte.
  // `primero`: sólo el texto antes de la primera etiqueta (la marca lleva pegados «Usado» o «Destacado»).
  function texto(raiz, sel, primero) {
    var el = raiz && raiz.querySelector && raiz.querySelector(sel);
    if (!el) return '';
    var n = primero && el.childNodes && el.childNodes[0];
    var t = n && n.nodeType === 3 ? n.nodeValue : el.textContent;
    return String(t || '').replace(/\s+/g, ' ').trim();
  }
  function junto(marca, nombre) { return (marca && nombre.indexOf(marca) !== 0 ? marca + ' ' : '') + nombre; }
  function consulta(a) {
    var c, f;
    if (a.id === 'pedilo-btn' || a.id === 'pedilo-q' || a.hasAttribute('data-pedilo')) return { desde: 'pedilo' };
    if (a.id === 'wa-flotante') return { desde: 'flotante' };
    if (a.id === 'bp-enviar' || a.closest('#barra-pedido, #pedido')) return { desde: 'pedido' };
    if ((f = a.closest('#ficha'))) return { desde: 'ficha', content_name: junto(texto(f, '.fi-marca', true), texto(f, '.fi-nombre')) };
    if ((c = a.closest('.card'))) return { desde: 'tarjeta', content_name: junto(texto(c, '.marca', true), texto(c, '.nombre')) };
    if (a.closest('.nv-tarj')) return { desde: 'nuevos' };
    if (a.closest('#usado')) return { desde: 'usado' };
    if (a.closest('#encargo')) return { desde: 'encargo' };
    if (a.closest('#ayuda')) return { desde: 'preguntas' };
    if (a.classList && a.classList.contains('wa') && document.querySelector('h1')) {
      return { desde: 'producto', content_name: junto(texto(document, '.marca', true), texto(document, 'h1')) };
    }
    return { desde: a.closest('footer, #pie-id') ? 'pie' : 'otro' };
  }
  function avisar(a) {
    try {
      // «Avisame cuando entre» (un agotado) no es una consulta para comprar: no va.
      // En la tarjeta el botón es sólo el ícono: lo dice su title.
      if (/avisame/i.test([a.textContent, a.getAttribute && a.getAttribute('title'), a.getAttribute && a.getAttribute('aria-label')].join(' '))) return;
      var d = consulta(a);
      if (!d.content_name) delete d.content_name;
      fbq('track', 'Contact', d);
    } catch (e) {}
  }
  function alTocar(e) {
    if (e.type === 'auxclick' && e.button !== 1) return; // el botón del medio abre WhatsApp en otra pestaña
    var a = e.target && e.target.closest && e.target.closest('a[href*="wa.me/"], #pedilo-btn');
    if (a) avisar(a);
  }
  document.addEventListener('click', alTocar, true);
  document.addEventListener('auxclick', alTocar, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.repeat && !e.isComposing && e.target && e.target.id === 'pedilo-q' && String(e.target.value || '').trim().length >= 3) avisar(e.target);
  }, true);
})();
