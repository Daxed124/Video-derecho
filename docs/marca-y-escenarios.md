# Marca en los escenarios (despacho PLM, escuela CICAJU y logo del canal)

Logos en `public/logos/` (cópialos al `public/` del proyecto Remotion, igual que la carpeta `logos/`):

| Archivo | Dónde sale |
|---|---|
| `plm-3d.png` | Despacho: emblema plateado en relieve, al centro del muro de madera (bufete Patrocinio Legal de México) |
| `cicaju-3d.png` | Escuela CICAJU: emblema a color en relieve en la torre de concreto |
| `canal-sticker.png` | Calcomanía en la tapa de la laptop del despacho (logo del canal) |

`remotion/Root.tsx` llama a `fijarRutaPublica(staticFile)` (de `src/recursos.ts`) para que los escenarios encuentren esos archivos.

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
