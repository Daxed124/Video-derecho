# Marca en los escenarios (despacho PLM, escuela CICAJU y logo del canal)

Logos en `public/logos/` (cópialos al `public/` del proyecto Remotion, igual que la carpeta `logos/`):

| Archivo | Dónde sale |
|---|---|
| `plm-3d.png` | Despacho: emblema plateado en relieve, al centro del muro de madera (bufete Patrocinio Legal de México) |
| `cicaju-3d.png` | Escuela CICAJU: emblema a color en relieve en la torre de concreto |
| `canal-sticker.png` | Calcomanía en la tapa de la laptop del despacho (logo del canal) |

Los escenarios usan `src/logos.ts`, con los logos **incrustados** (data URI): así el render nunca deja un hueco de imagen rota si no alcanza a cargar un archivo. Si cambias un logo en `public/logos/`, regenera `src/logos.ts`.

## Despacho (`tipo="despacho"`)
- Muro de madera café de piso a techo, con listones, y el emblema de PLM al centro; dos ventanas altas a los lados.
- Sillón ejecutivo de piel de tamaño real detrás de Lex (capitonado, cabecera, brazos).
- Escritorio ejecutivo: cubierta con canto, dos pedestales de cajones con jaladeras de latón, panel central, carpeta de piel, placa con balanza, portaplumas, papeles y lámpara de banquero.
- La laptop se ve **por detrás** (la pantalla mira a Lex): tapa de aluminio con el logo del canal.

## Exteriores: colonia
- `lugar="colonia"`: a la derecha, la **escuela CICAJU**, edificio industrial de 3 pisos en concreto gris, vigas de acero, ventanales de fábrica, puerta doble de vidrio, lámparas de cuello de ganso y 3 estudiantes en la entrada. De noche los ventanales y el emblema se iluminan.
- `lugar="coloniaB"`: la misma calle vista del otro lado, con tiendas a la izquierda (farmacia, abarrotes, tacos, papelería). Úsala para variar escenas del mismo caso.

## Acercamiento por escena
En `guion.json`, `"zoom": [escalaInicial, escalaFinal, yCentro]` acerca la cámara (pasa en 5 s). Para ganchos: `[1.55, 1.4, 1500]` deja a los personajes en primer plano.

## Fiscalía (`tipo="fiscalia"`)
- Letrero institucional: placa azul marino con filete dorado y balanza (sin nombre de institución).
- Ventana de aluminio con persianas y cordón detrás del escritorio del MP; silla de oficina de malla.
- Escritorio metálico con cubierta, pedestal de cajones y expedientes color manila con pestañas encima.
- El monitor (aquí y en cualquier escritorio) se ve **por detrás**: la pantalla mira a quien está sentado.

## Sala de audiencias (`tipo="sala"`)
- Muro de madera con paneles moldurados detrás del estrado, escudo de madera con aro dorado y balanza.
- Cámaras de videograbación en las esquinas (las audiencias se graban), con luz roja que parpadea.
- Ventanas con cortinas, pantalla en el muro derecho, puerta con jaladera, duela de madera y alfombra con cenefa.
- Estrado con escalón, sillón alto del juez, micrófono, monitor chico visto por detrás y expedientes.
- Mesas de FISCALÍA y DEFENSA con paneles, laptops vistas por detrás, micrófonos y vasos de agua; estrado del testigo con barandal.

## Aula (`tipo="aula"`)
- Duela, lámparas de techo, ventanales con luz que entra (muro izquierdo), tablero de avisos y puerta con letrero de salida (muro derecho).

## Exteriores: ambiente
- Parque: fuente de cantera con chorros animados y bote de basura junto a la banca.
- Juzgado: macetones a los lados de la escalinata y dos personas llegando (respiran y parpadean).
- Cruce: un auto que pasa de vez en cuando por la calle transversal (sale de detrás de los edificios).
