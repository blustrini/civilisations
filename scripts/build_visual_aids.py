"""Build the small Roman pilot from local, pinned source files (no network).

Usage: python3 scripts/build_visual_aids.py /path/to/chronoatlas-sources
The full source datasets stay outside the site. See assets/maps/README.md.
"""

import argparse
import hashlib
import html
import json
from pathlib import Path
import zipfile


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "assets" / "maps"
SOURCES = {
    "cliopatria.geojson.zip": {
        "url": "https://raw.githubusercontent.com/Seshat-Global-History-Databank/cliopatria/refs/tags/v0.2.2/cliopatria.geojson.zip",
        "sha256": "20d8e38baf8ea958d149883bc9b8e10f72c703bfdc79cb655b4fe16534c2f003",
    },
    "ne_110m_land.geojson": {
        "url": "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_110m_land.geojson",
        "sha256": "9e0729ee253ca7d7a5c4ae9395fb1902264c5377c52e224d13dd85010e2835d9",
    },
}
# The same colours follow the same polity across snapshots. Selection is
# deliberate, not an attempt to display every polity or a sovereignty hierarchy.
POLITIES = {
    200: [("Roman Empire", "#527963", "Roman Empire")],
    400: [
        ("Western Roman Empire", "#527963", "Western Rome"),
        ("Eastern Roman Empire", "#b57345", "Eastern Rome"),
    ],
    500: [
        ("Eastern Roman Empire", "#b57345", "Eastern Rome"),
        ("Ostrogothic Kingdom", "#83719e", "Ostrogoths"),
        ("Visigothic Kingdom", "#b59b41", "Visigoths"),
        ("Vandal Kingdom", "#578393", "Vandals"),
        ("Salian Franks", "#a46571", "Salian Franks"),
    ],
}
# Identical viewport for all three regional maps: 16W–52E, 22N–60N.
BBOX = (-16, 22, 52, 60)


def project(point):
    """Plate carree, 4 SVG units per degree, origin at 180W/90N."""
    lon, lat = point[:2]
    return (lon + 180) * 4, (90 - lat) * 4


def number(value):
    return f"{value:.2f}".rstrip("0").rstrip(".")


def polygons(geometry):
    if geometry["type"] == "Polygon":
        return [geometry["coordinates"]]
    if geometry["type"] == "MultiPolygon":
        return geometry["coordinates"]
    raise ValueError(f"Unsupported geometry: {geometry['type']}")


def intersects(polygon, bbox):
    points = polygon[0]
    west, south, east, north = bbox
    return (max(p[0] for p in points) >= west
            and min(p[0] for p in points) <= east
            and max(p[1] for p in points) >= south
            and min(p[1] for p in points) <= north)


def geometry_path(geometry, bbox=None):
    parts = []
    for polygon in polygons(geometry):
        if bbox and not intersects(polygon, bbox):
            continue
        # Keep interior rings; evenodd fill preserves lakes/holes. No geometric
        # simplification: only coordinate rounding to .01 SVG unit (.0025 deg).
        for ring in polygon:
            points = []
            for point in ring:
                text = ",".join(number(v) for v in project(point))
                if not points or text != points[-1]:
                    points.append(text)
            if len(points) >= 3:
                parts.append("M" + "L".join(points) + "Z")
    return "".join(parts)


def text(lon, lat, label, size=5, colour="#3c4c40", italic=False):
    x, y = project((lon, lat))
    return (f'<text x="{number(x)}" y="{number(y)}" text-anchor="middle" '
            f'font-size="{size}" fill="{colour}"'
            + (' font-style="italic"' if italic else '')
            + f'>{html.escape(label)}</text>')


def svg_start(viewbox, title, description):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{viewbox}" '
            'role="img" aria-labelledby="title description">\n'
            f'<title id="title">{html.escape(title)}</title>\n'
            f'<desc id="description">{html.escape(description)}</desc>\n')


def build(source_dir, output=OUTPUT):
    for filename, source in SOURCES.items():
        actual = hashlib.sha256((source_dir / filename).read_bytes()).hexdigest()
        if actual != source["sha256"]:
            raise ValueError(f"Unexpected source checksum for {filename}: {actual}")
    with zipfile.ZipFile(source_dir / "cliopatria.geojson.zip") as archive:
        # Read only the named inert data file; never extract archive paths.
        history = json.loads(archive.read("cliopatria.geojson"))["features"]
    land = json.loads((source_dir / "ne_110m_land.geojson").read_text())["features"]
    output.mkdir(parents=True, exist_ok=True)
    world_path = "".join(geometry_path(f["geometry"]) for f in land)
    world = svg_start("0 0 1440 720", "World land, without political borders",
                      "Natural Earth 1:110m land v5.1.2, public domain. Plate carree projection; coordinates rounded for SVG.")
    world += f'<path fill="#e3e5d8" stroke="#9da895" stroke-width=".5" fill-rule="evenodd" d="{world_path}"/>\n</svg>\n'
    (output / "world-land.svg").write_text(world)
    regional_land = "".join(geometry_path(f["geometry"], BBOX) for f in land)
    manifest = {
        "sources": SOURCES,
        "projection": "Plate carree; x = 4 * (longitude + 180); y = 4 * (90 - latitude)",
        "bbox": list(BBOX),
        "changes": "Selected POLITY records by inclusive year; omitted other polities and RELATION records; rounded coordinates; SVG viewport crop; editorial colours and labels. Modern physical coastline, not reconstructed ancient shorelines.",
        "snapshots": [],
    }
    for year, choices in POLITIES.items():
        records = []
        svg = svg_start("656 120 272 152", f"Roman Mediterranean, {year} CE",
                        "Selected historical polities only. Cliopatria v0.2.2, Seshat Global History Databank contributors, CC BY 4.0; adapted to SVG with editorial colours and labels. Base: Natural Earth v5.1.2, public domain. Uncoloured land is not necessarily uninhabited or independent.")
        svg += '<rect x="656" y="120" width="272" height="152" fill="#eaf0ed"/>\n'
        svg += '<g fill="none" stroke="#cedbd4" stroke-width=".35">'
        for lon in range(-10, 53, 10):
            x, _ = project((lon, 0))
            svg += f'<path d="M{x} 120V272"/>'
        for lat in range(30, 61, 10):
            _, y = project((0, lat))
            svg += f'<path d="M656 {y}H928"/>'
        svg += '</g>\n'
        svg += f'<path fill="#e3e5d8" stroke="#aab3a1" stroke-width=".35" fill-rule="evenodd" d="{regional_land}"/>\n'
        for name, colour, label in choices:
            matches = [f for f in history if f["properties"]["Name"] == name
                       and f["properties"]["Type"] == "POLITY"
                       and f["properties"]["FromYear"] <= year <= f["properties"]["ToYear"]]
            if len(matches) != 1:
                raise ValueError(f"Expected one POLITY record for {name} in {year}, found {len(matches)}")
            feature = matches[0]
            p = feature["properties"]
            records.append({"name": name, "label": label, "colour": colour,
                            "fromYear": p["FromYear"], "toYear": p["ToYear"], "wikidata": p["Wikidata"]})
            path = geometry_path(feature["geometry"], BBOX)
            svg += f'<path fill="{colour}" stroke="#fffdf6" stroke-width=".45" stroke-linejoin="round" fill-rule="evenodd" d="{path}"><title>{html.escape(name)}</title></path>\n'
        svg += '<g font-family="Georgia,serif">'
        svg += text(3, 35, "M E D I T E R R A N E A N", 4.3, "#55766f", True)
        svg += text(-3, 57, "BRITAIN", 4)
        svg += text(-4, 39, "IBERIA", 4, "#ffffff")
        svg += text(15, 41, "ITALY", 4, "#ffffff")
        svg += text(15, 27, "NORTH AFRICA", 4)
        svg += text(38, 47, "BLACK SEA", 3.8, "#55766f", True)
        svg += '</g>\n</svg>\n'
        filename = f"rome-{year}.svg"
        (output / filename).write_text(svg)
        manifest["snapshots"].append({"year": year, "file": filename, "records": records})
    (output / "sources.json").write_text(json.dumps(manifest, indent=2) + "\n")
    for path in sorted(output.glob("*.svg")):
        print(f"{path.name}: {path.stat().st_size:,} bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source_dir", type=Path)
    args = parser.parse_args()
    build(args.source_dir)
