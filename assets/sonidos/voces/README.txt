Voces locales de personajes — La casa de perritos de Doozie
===========================================================

Esta carpeta guarda clips cortos de voz (0.4s a 1.8s) para que Doozie y los
perritos reaccionen con sus voces reales al saludarlos, darles comida o celebrar.

Cómo agregar voces desde tus episodios locales:
1. Abre `voces.json` o usa el script local `scripts/extraer-voces.py` (solo usa ffmpeg):

   python3 scripts/extraer-voces.py clip \
     --entrada "/ruta/al/episodio.mp4" \
     --personaje cremita \
     --categoria alegria \
     --nombre "cremita-que-rico" \
     --inicio 00:04:12.5 \
     --fin 00:04:14.1

2. El script recorta, normaliza el volumen, suaviza entrada/salida y lo registra
   automáticamente en `assets/sonidos/voces/voces.json`.

Personajes soportados:
  doozie, puggie, juntos, cremita, perricaja, ensueno,
  brillo-de-mar, musican, pixelin, hada-canina, cruton

Categorías soportadas:
  saludo, alegria, vamos, sorpresa
