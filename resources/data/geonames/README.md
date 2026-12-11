# GeoNames Egypt place index

`EG-populated.tsv.gz` is derived from the daily `EG.zip` country export from
GeoNames. Only records with feature class `P` (populated places) are retained,
with these fields: GeoNames ID, name, ASCII name, alternate names, latitude,
longitude, feature code, first-level administrative code, and timezone.

- Source: https://download.geonames.org/export/dump/EG.zip
- Retrieved: 2026-12-10
- License: Creative Commons Attribution 4.0
- Attribution: GeoNames (https://www.geonames.org/)

The bundled index is an offline fallback for Egyptian villages that are not
indexed by OpenStreetMap/Nominatim. It supplies a candidate coordinate only;
the user must still confirm or move the map pin before the prayer location is
saved.
