# min-traningsbok
Träningsbok

## Bildmaterial på GitHub Pages

Illustrationerna finns i `illustrationer/bilder`. `illustration-assets.js` kopplar varje profil och övnings-ID till rätt bild. Identiskt bildmaterial delar fil. Appen hämtar bilder vid behov och sparar upp till 220 illustrationer i webbläsarens cache.

Lägg en ny källbild på motsvarande logiska sökväg i `illustrationer`. Kör `python _tools/pack_artwork.py` med Pillow installerat för att skapa ett bildpaket. Skriptet verifierar pixelvärden och färgprofil och behåller den minsta förlustfria representationen av källbilden. Äldre filer finns i Git-historiken.
