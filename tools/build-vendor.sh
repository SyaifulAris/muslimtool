#!/bin/bash
# Bina pustaka dan data statik. Guna: build-vendor.sh <folder kerja dengan node_modules> <folder site>
set -e
B=$1; S=$2; mkdir -p $S/vendor $S/fonts $S/data/quran
cat > $B/lib-entry.js <<'X'
export { Coordinates, CalculationMethod, PrayerTimes, Madhab, HighLatitudeRule } from 'adhan';
import g from 'geomagnetism';
export const declination = (lat, lon, d = new Date()) => g.model(d, { allowOutOfBoundsModel: true }).point([lat, lon]).decl;
X
(cd $B && npx esbuild lib-entry.js --bundle --minify --format=esm --target=es2020 --legal-comments=none --outfile=$S/vendor/solat-lib.js --log-level=error)
cp $B/node_modules/pdfjs-dist/legacy/build/pdf.min.mjs $S/vendor/pdf.min.js
cp $B/node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs $S/vendor/pdf.worker.min.js
cp $B/node_modules/@fontsource/amiri-quran/files/amiri-quran-arabic-400-normal.woff2 $S/fonts/amiri-quran.woff2
cp $B/node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2 $S/fonts/jakarta.woff2
cp $B/node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-ext-wght-normal.woff2 $S/fonts/jakarta-ext.woff2
