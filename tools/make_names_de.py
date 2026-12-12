#!/usr/bin/env python3
"""
make_names_de.py – Entwickler-Werkzeug: erzeugt assets/maps/names.de.json (ISO-Code -> deutscher Ländername) für alle IDs
der SVG-Karten in assets/maps/. Quelle: pycountry (ISO 3166, deutsche Übersetzung) + kindgerechte Korrekturen unten.
Neue Karte hinzugefügt? Skript erneut ausführen:  pip install pycountry && python3 tools/make_names_de.py
Die Datei lässt sich auch von Hand bearbeiten (reine Daten, keine Länderlisten im JavaScript).
Steht ein Artikel davor ("die Schweiz"), nutzt das Spiel ihn in Sätzen ("Das ist die Schweiz.") und zeigt auf der Karte nur "Schweiz".
"""
import glob, gettext, json, re
import pycountry
t = gettext.translation('iso3166-1', pycountry.LOCALES_DIR, languages=['de'])
# kindgerechte Namen (ISO-Namen sind oft amtlich-sperrig)
OVERRIDES = {'RU': 'Russland', 'GB': 'Großbritannien', 'BY': 'Weißrussland', 'MD': 'Moldawien', 'MK': 'Nordmazedonien', 'XK': 'Kosovo', 'CZ': 'Tschechien',
             'KR': 'Südkorea', 'KP': 'Nordkorea', 'IR': 'der Iran', 'SY': 'Syrien', 'VN': 'Vietnam', 'LA': 'Laos', 'TZ': 'Tansania', 'BO': 'Bolivien',
             'VE': 'Venezuela', 'CD': 'die Demokratische Republik Kongo', 'CG': 'die Republik Kongo', 'CI': 'Elfenbeinküste', 'AX': 'Åland', 'FO': 'Färöer', 'SJ': 'Spitzbergen', 'TR': 'Türkei',
             'VA': 'Vatikanstadt', 'CH': 'die Schweiz', 'NL': 'die Niederlande', 'US': 'die USA', 'TR': 'die Türkei', 'UA': 'die Ukraine', 'SK': 'die Slowakei', 'AE': 'die Vereinigten Arabischen Emirate', 'PH': 'die Philippinen', 'NE': 'der Niger', 'SD': 'der Sudan', 'YE': 'der Jemen', 'LB': 'der Libanon', 'IQ': 'der Irak', 'CF': 'die Zentralafrikanische Republik', 'DO': 'die Dominikanische Republik', 'BS': 'die Bahamas', 'GG': 'Guernsey', 'JE': 'Jersey', 'IM': 'Isle of Man', 'GI': 'Gibraltar', 'FK': 'Falklandinseln', 'PS': 'Palästina', 'TW': 'Taiwan'}
ids = set()
for f in glob.glob('assets/maps/*.svg'):
    ids |= set(re.findall(r'<path id="([A-Za-z0-9_-]+)"', open(f, encoding='utf-8').read()))
names = {}
for i in sorted(ids):
    if i in OVERRIDES: names[i] = OVERRIDES[i]; continue
    c = pycountry.countries.get(alpha_2=i)
    if c: names[i] = t.gettext(c.name) if t.gettext(c.name) != c.name else c.name
json.dump(names, open('assets/maps/names.de.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1, sort_keys=True)
print(len(names), 'Namen für', len(ids), 'IDs; ohne Übersetzung:', sorted(ids - set(names)))
