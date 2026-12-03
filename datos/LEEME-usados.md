# datos/usados.json — los valores de toma de usados

Este archivo es lo que usa **Cotizá tu usado**: el cliente entrega un equipo
usado como parte de pago y la web le dice en el momento cuánto vale (Pedro,
05/10/2026; eligió 1B 2A 3A 5A del muestrario de usados). Aparece en la
ficha de cada producto con stock (**🔁 Entregar mi usado**), en el pedido
(**¿Entregás un usado?**) y en Preguntas frecuentes (**¿Toman mi usado como
parte de pago?**, con "Cotizar mi usado"). En el resto de la portada no va
nada (Pedro eligió la G, 05/10).

## Reglas que no se discuten

1. **Los valores y las condiciones son los de Pedro, tal cual.** Él manda la
   lista y se sube sin redondear, sin completar huecos y sin agregar
   modelos ("pasamelo a mí siempre", 05/10). Un valor que no está en su
   lista no se inventa.
2. **Lo que no está en la lista no se toma.** El cotizador lo dice ("Por
   ahora tomamos solo estos modelos") y no ofrece nada más.
3. **El valor es "si cumple todas las condiciones".** La batería por debajo
   del umbral resta lo que dice `bateria.resta`. Si cualquier otra
   condición no se cumple, no se muestra ningún número: "Mandanos los
   detalles", el campo "¿Qué tiene?" y los botones "Enviar por WhatsApp" y
   "Enviar por Instagram". El mensaje lleva lo que escribió ("Detalles: …")
   o, si no escribió nada, termina en "Te paso los detalles:" (Pedro, 05/10;
   antes decía "Lo revisamos en persona").
6. **Para confirmar el valor, fotos y detalles** (Pedro, 06/10): debajo del
   valor, "Para confirmarlo, mandanos fotos y los detalles por WhatsApp o
   Instagram", y el mensaje termina en "Te paso fotos y los detalles:".
   Instagram no deja escribir un mensaje por link: su botón copia el mensaje
   y abre el chat de @advance.tecno (`INSTAGRAM_TECNO` en `index.html`).
4. Si el usado vale más que lo que compra, la web dice **"Te queda a favor
   USD X"** y se coordina por WhatsApp.
5. **Lo que Pedro toma pero todavía no tiene lista** (05/10: "lo de Apple,
   Samsung o MacBook") va en `USADOS_OTROS` de `index.html`: el cotizador
   ofrece **"Otro equipo"**, sin valor: el cliente completa qué es
   (`USADOS_OTROS_TIPOS`), el modelo, la memoria y cómo está, y eso arma el
   WhatsApp (desde el pedido, "Sumarlo al pedido" y va en su mensaje). La
   pregunta frecuente lo nombra. Pedro, 05/10: esos "los arreglan sí o sí
   con nosotros", así que pueden no tener lista nunca. Cuando llegue la lista de
   alguno, se carga acá como un equipo más y se saca de `USADOS_OTROS`.
7. **Samsung, lentes, cámaras y drones** (Benja, 06/11/2026). De Samsung
   solo se toman el Galaxy S25 Ultra y el S26 Ultra, con caja y cable USB-C a
   USB-C (el cargador no hace falta: el S25 Ultra no lo trae de fábrica).
   Ningún otro (ni la línea A, ni los que no son Ultra).
   Lentes, cámaras y drones no se toman. Va en `USADOS_OTROS` y en
   `USADOS_NO_SE_TOMAN` de `index.html` (la pregunta frecuente y «Otro
   equipo»), y es lo mismo que dice el bot (chatsell-propio, ADR-145).
8. **El iPhone 11 y el 12 ya no se toman** (Benja, 03/12/2026: «del 11 al
   12 ya no tomamos más»). Ningún modelo, tampoco Pro o Pro Max: salen de la
   lista y `USADOS_NO_SE_TOMAN` lo dice. El bot dice lo mismo
   (`CANJE_NO_SE_TOMA` en chatsell-propio): si no, como no están en la
   lista, juntaría los datos y pasaría la charla esperando un valor.

## Cómo lo usa la web

- Lo pide al arrancar, con un tope de 6 s (`USADOS_ESPERA_MS` en
  `index.html`). Si no llega o no cumple el formato, no aparece ni el botón
  ni la pregunta del pedido: la página sigue igual que antes.
- La cotización del cliente queda guardada en su navegador
  (`advtecno.usado`), aparte del pedido. Si Pedro saca un modelo o una
  memoria de la lista, la cotización guardada deja de valer sola.
- El mensaje de WhatsApp dice el modelo, la memoria (o la caja), la
  batería, si cumple todo o qué no cumple, y el valor.
- Una cotización guardada antes de que existiera la pregunta de la caja no
  la tiene: deja de valer y el cliente vuelve a cotizar (20/11/2026).

## El formato

```json
{
  "formato": "usados/1",
  "actualizado": "2026-10-05",
  "equipos": [
    {
      "id": "iphone",
      "nombre": "iPhone",
      "pregunta_opcion": "¿Cuánta memoria tiene?",
      "bateria": { "umbral": 80, "resta": 20 },
      "caja": { "suma": 10 },
      "condiciones": [ { "id": "pantalla", "texto": "Pantalla y vidrios sin roturas" } ],
      "grupos": [
        { "nombre": "iPhone 13", "modelos": [
          { "id": "iphone-13", "nombre": "iPhone 13", "opciones": [
            { "nombre": "128GB", "usd": 220 } ] } ] }
      ]
    }
  ]
}
```

- `equipos`: uno por botón del primer paso (hoy iPhone y PlayStation).
- `pregunta_opcion`: la pregunta del paso de las opciones (memoria, caja).
- `bateria`: opcional. Sin ella no hay paso de batería.
- `caja`: opcional, `{ "suma": 10 }` (Benja, 20/11/2026: iPhone «con caja
  +$10»). Con ella, después de la batería va «¿Tenés la caja?» y el Sí suma
  eso al valor. La caja queda en el nombre («iPhone 13 128GB con caja» /
  «sin caja»): así la dicen el resultado, el pedido y el mensaje. El bot
  (`cotizar_usado`) lee el mismo campo. La PS4 no la usa: ahí la caja es la
  opción, con su propio valor.
- `caja_no_suma`: opcional, en una opción, sólo `true` (Benja, 28/11/2026:
  iPhone 15 Pro Max y 16 Pro Max 256GB, «no suma si tiene la caja, pero sí se
  resta si están menos del 80%»). Esa opción vale lo mismo con o sin caja: el
  cotizador no pregunta la caja, no va en el nombre y no suma; la batería
  resta igual. Las otras memorias del mismo modelo siguen sumando. Lo leen
  también el bot (ADR-163) y ADVAPP (lo que se le paga a Yisus): cualquier
  campo nuevo se publica primero en el bot y en ADVAPP, y después acá.
- `condiciones`: cada una se contesta Sí / No. Con un No, sin número.
- `grupos`: los renglones del paso del modelo, en el orden en que se
  muestran (el más nuevo arriba).
- `opciones`: `usd` es un número entero en dólares (`220`, no `"220"` ni
  `"U$220"`). Una opción con un valor que no es un número no se muestra, y
  la prueba `pruebas/decision-usados.js` no deja publicarlo.
- Los `id` no se cambian una vez publicados: son los que quedan guardados
  en el navegador del cliente y los que llegan a la medición.

## Para cambiar un valor

1. Pedro pasa la lista nueva (una foto o el texto, como el 05/10).
2. Se cambia el número en este archivo, `actualizado` con la fecha y
   `vigente_desde` con la fecha y hora en que queda en la web
   (`"2026-11-28T15:00:00-03:00"`): ADVAPP le paga a Yisus cada usado con la
   lista del día en que se tomó, y sin la hora la hace regir desde que la ve.
3. Se corre `python3 pruebas/correr.py` (la tanda `decision-usados` revisa
   el archivo) y se publica.
