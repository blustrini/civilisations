# Roman Mediterranean visual-aid pilot

Three **reference reconstructions**, not independent dating evidence. The app
shows a single optional comparison panel in the Rome chapter and reference atlas.
Images load locally only when the panel is opened and that year is selected. They
do not change answers, candidate ranges, saved progress, or share URLs.

## Sources and rights

- **Historical boundaries:** [Cliopatria v0.2.2](https://github.com/Seshat-Global-History-Databank/cliopatria/tree/v0.2.2),
  Seshat Global History Databank contributors.
  Licensed **[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)**.
  The original licence notice is in `cliopatria-LICENSE.md`.
- **Base land/coastlines:** [Natural Earth, 1:110m land, v5.1.2](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_110m_land.geojson),
  **public domain**. Made with Natural Earth. See `natural-earth-LICENSE.md`
  and the [official terms](https://www.naturalearthdata.com/about/terms-of-use/).
- `world-land.svg` is the reusable world SVG generated from that public-domain
  land geometry. The regional SVGs use the **same projection and coordinates**,
  but embed a viewport-filtered base so they also work directly via `file://`,
  without fetch, an external SVG-use dependency, or a mapping library.

### Adaptations

Selected Cliopatria `POLITY` records using **inclusive** `FromYear`/`ToYear`
lookup at 200, 400, and 500 CE. All other polities, alliances and `RELATION`
records are omitted, including nominal-subordination composites. Added editorial
colours, geographical labels and viewport cropping; rounded coordinates to
0.01 SVG unit (0.0025 degrees). Preserved polygon holes and multipart geometry;
no boundary smoothing. The SVGs carry their own source/rights descriptions.

`sources.json` records the exact included names, source intervals, Wikidata IDs,
source URLs and SHA-256 hashes. Do not treat each image as representative of
every year in an app date window. The 500 CE map deliberately includes only
**Salian** Franks, not all Frankish polities.

## Geography and limitations

Plate carrée: `x = 4 × (longitude + 180)`, `y = 4 × (90 − latitude)`.
World viewBox: `0 0 1440 720`. Regional viewBox: `656 120 272 152`
(16°W–52°E, 22°N–60°N). Every year uses this identical extent and scale.
This is not an equal-area map. There are no modern political borders.

Cliopatria is sampled at varying intervals and represents one reconstruction,
not undisputed precise control. Administrative divisions, alliances and nominal
overlordship are not equivalent to modern sovereignty. Natural Earth's
**modern**, generalized physical coastlines are not ancient coastlines and may
not perfectly match historical polygons. Uncoloured land means **not highlighted**,
not empty, independent, or absent from the underlying dataset. Labels and colours
aid recognition and do not constitute additional historical evidence.

## Rebuild (maintainer only)

The static site needs no build, Python, mapping dependencies, runtime API or
third-party request. Generated SVGs are committed. Full datasets are not.

To reproduce, place the two version-pinned input files listed in `sources.json`
in a local source directory, then run:

```sh
python3 scripts/build_visual_aids.py /path/to/chronoatlas-sources
```

The standard-library-only script has **no network access** and rejects unexpected
checksums. It only reads the named GeoJSON entry inside the Cliopatria ZIP, never
extracting or executing archive contents. Licence files are preserved separately,
unchanged from upstream. Extending the pilot should remain an explicit editorial
decision: a few useful snapshots, not a full historical GIS in the browser.
