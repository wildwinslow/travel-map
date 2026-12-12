# 🗺 Places I've Been

A personal map of every place you've been — for future reference. Pin a city, add a
date and a note, and the map fills in over the years.

**Live:** [wildwinslow.github.io/travel-map](https://wildwinslow.github.io/travel-map/)

## Why

Photos get lost, journals don't get written. A map with one line per place is the
lowest-effort record that still answers "where have I actually been, and when."

## How to use it

1. **Quick pick** a city (works offline), **tap the map** to drop coordinates, use
   **your location**, or **Search name** (needs wifi).
2. Give it a date and a note if you want — both optional.
4. **Add place.** A pin appears; the list below shows everything, newest first.
5. Click a name in the list to fly the map there.

## Editing

Tap **✎ edit** on any place and the form loads it — name, coordinates, date, note.
Change what you need and tap **Save changes**, or **Cancel** to throw the edit away.
The place keeps its original entry date, and nothing is added or duplicated. Deleting a
place you're currently editing exits edit mode cleanly.

## What it tracks

Places · countries · years, plus your own notes per place. Everything lives in
`localStorage` on the device you use.

## Backup

**Export JSON** writes a file you can keep anywhere. **Import JSON** merges a backup
in without duplicating places you've already added. Worth doing before clearing
browser data — your map is only as safe as your last export.

## How it's built

- **Single file.** All HTML/CSS/JS in `index.html`. No build step, no server, no accounts.
- **Leaflet 1.9.4** for the map, loaded from a CDN and pinned with Subresource Integrity
  hashes — if the CDN were ever compromised, the browser refuses to run it.
- **Tiles** come from OpenStreetMap's public servers, so the map needs a connection to
  draw. Adding places works offline; the pins just won't have streets under them.
- **Local-first.** Pure logic lives in `tests/core.js` and is tested without a browser:
  `npm test` (30 assertions).

## Provenance

Started on a flight to Manila, December 2026, by Winslow and Rook. Same shape as
[The Numismatist's Archive](https://github.com/wildwinslow/archive) and
[GBL Tracker](https://github.com/wildwinslow/gbl-tracker) — single file, local-first,
no server. Third time's a pattern.
