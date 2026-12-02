/* Meta Pixel (Benja, 02/12/2026: lo pidió el equipo para la pauta). Es el código que da Meta, con estos
   cuidados:
   - sólo corre en el sitio publicado (ni en una copia local ni en las pruebas) y no corre si el navegador
     pide no ser seguido, la misma regla que la medición propia (MEDICIÓN, en index.html);
   - una visita por carga (disablePushState): la portada cambia la dirección con cada filtro, búsqueda y
     ficha, y Meta contaría cada cambio como otra visita, con lo que se buscó adentro;
   - el fbclid del aviso sale de la dirección después de que Meta lo leyó: si no, el link de la barra
     mandado a un amigo contaría como otro clic del aviso (lo mismo que CLAVES_DE_PAUTA con los demás);
   - sin la imagen para el que no tiene JavaScript: la web no muestra productos sin él, y esa imagen no
     mira ni la dirección ni el «no ser seguido».
   Meta además anota solo los clics en botones, con su texto (es su configuración de siempre).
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
  window.addEventListener('load', function () {
    setTimeout(function () {
      try {
        var u = new URL(location.href);
        if (!u.searchParams.has('fbclid')) return;
        u.searchParams.delete('fbclid');
        history.replaceState(history.state, '', u.pathname + u.search + u.hash);
      } catch (e) {}
    }, 5000);
  });
})();
