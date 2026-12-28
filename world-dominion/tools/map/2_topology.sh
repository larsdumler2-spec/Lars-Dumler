#!/bin/sh
# Schritt 2: Topologie bilden, Lücken schließen, vereinfachen (mapshaper, nur Build-Werkzeug)
cd "${MAP_TMP:-$(dirname "$0")/.cache/out}" && exec node --max-old-space-size=4000 "${MAPSHAPER:-mapshaper}" provinces.geojson \
  -clean gap-fill-area=70 sliver-control=0.5 snap-interval=0.3 -simplify weighted "${PCT:-15}%" keep-shapes -clean gap-fill-area=20 \
  -o "${TOPO:-topo.json}" format=topojson no-quantization precision=1
