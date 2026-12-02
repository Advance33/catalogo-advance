/* Meta Pixel (Benja, 02/12/2026: lo pidió el equipo para la pauta). Es el código que da Meta, tal cual,
   con dos cuidados: sólo corre en el sitio publicado (ni en una copia local ni en las pruebas) y no corre
   si el navegador pide no ser seguido, la misma regla que la medición propia (MEDICIÓN, en index.html).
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
  fbq('init', '1232784785019124');
  fbq('track', 'PageView');
})();
