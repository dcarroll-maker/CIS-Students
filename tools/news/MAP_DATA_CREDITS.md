# Basemap data and libraries

The built-in map uses the 240-feature country layer distributed with QGIS
(`resources/data/world_map.gpkg`), derived from Natural Earth 1:10m cultural
vectors, version 4.1.0. Natural Earth data is public domain:
https://www.naturalearthdata.com/about/terms-of-use/

The QGIS layer is generalised from administrative geometry; it includes
QGIS's published modifications to the source geometry. For this educational map
it was exported with OGR, simplified at 0.3 degrees, and rounded to two decimal
places with only the name property retained. Non-polygon remnants from simplification were removed. All 240 polygon features were retained. Broad reference points for additional unambiguous administrative names are derived from geometry surface points, not specific event sites. Boundaries are for orientation
only; they are not statements about sovereignty or legal status.

The local Leaflet 1.9.4 distribution comes from the official package via unpkg; its
included vendor license records its BSD license and
copyright notice. The base map does not send requests to external map servers.
The optional detailed view requests OpenStreetMap tiles interactively (no
prefetch, no offline caching, credited in map attribution). Service availability
is best-effort: https://operations.osmfoundation.org/policies/tiles/.
