"""Pack the page's illustration sources as verified, lossless assets.

Run from the repository root after adding or replacing illustration source
files. The manifest keeps their original paths as logical keys.
"""
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path

from PIL import Image


root = Path("illustrationer")
packed = root / "bilder"
manifest = Path("illustration-assets.js")
prefix = "const illustrationAssets = "
formats = {"JPEG": "jpg", "PNG": "png", "WEBP": "webp"}


def encode(source):
    raw = source.read_bytes()
    with Image.open(BytesIO(raw)) as original:
        original_format = original.format
        icc_profile = original.info.get("icc_profile", b"")
        rgba = original.convert("RGBA")
    mode = "RGB" if rgba.getextrema()[3] == (255, 255) else "RGBA"
    pixels = rgba.convert(mode)
    encoded = BytesIO()
    pixels.save(encoded, format="WEBP", lossless=True, quality=100, method=6,
                exact=True, icc_profile=icc_profile)
    webp = encoded.getvalue()
    payload, extension = min(
        ((raw, formats[original_format]), (webp, "webp")),
        key=lambda item: len(item[0]),
    )
    with Image.open(BytesIO(payload)) as result:
        if result.convert("RGBA").tobytes() != rgba.tobytes():
            raise ValueError(f"Pixels changed in {source}")
        if result.info.get("icc_profile", b"") != icc_profile:
            raise ValueError(f"Color profile changed in {source}")
    signature = sha256(rgba.tobytes()).digest()
    return source, (rgba.size, signature, icc_profile), payload, extension


def previous_assets(entries, using):
    keys = {}
    for name in {entry[0] for entry in entries.values()}:
        path = packed / name
        raw = path.read_bytes()
        with Image.open(BytesIO(raw)) as image:
            rgba = image.convert("RGBA")
            key = rgba.size, sha256(rgba.tobytes()).digest(), image.info.get("icc_profile", b"")
        if key in using:
            keys[name] = (key, raw, path.suffix[1:])
    return keys


def main():
    sources = sorted(
        path for path in root.rglob("*")
        if path.is_file() and packed not in path.parents
        and path.suffix.lower() in {".png", ".jpeg", ".jpg", ".webp"}
    )
    if not sources:
        return
    entries = json.loads(manifest.read_text().removeprefix(prefix).rstrip().removesuffix(";")) if manifest.exists() else {}
    packed.mkdir(exist_ok=True)
    by_pixels = {}
    written = {}
    with ThreadPoolExecutor(max_workers=8) as pool:
        for path, key, payload, extension in pool.map(encode, sources):
            by_pixels.setdefault(key, []).append(path)
            best = written.get(key)
            if best is None or len(payload) < len(best[0]):
                written[key] = (payload, extension)

    source_names = {path.as_posix() for path in sources}
    previous = previous_assets(entries, by_pixels)
    for logical, (name, _, _) in entries.items():
        if logical in source_names or name not in previous:
            continue
        key, payload, extension = previous[name]
        by_pixels[key].append(Path(logical))
        if len(payload) < len(written[key][0]):
            written[key] = (payload, extension)

    for key, paths in by_pixels.items():
        payload, extension = written[key]
        name = f"{sha256(payload).hexdigest()[:20]}.{extension}"
        output = packed / name
        if output.exists():
            if output.read_bytes() != payload:
                raise ValueError(f"Asset name collision at {output}")
        else:
            output.write_bytes(payload)
        for path in paths:
            entries[path.as_posix()] = [name, *key[0]]

    if any(not (packed / item[0]).is_file() for item in entries.values()):
        raise FileNotFoundError("The illustration manifest points to a missing asset")
    updated = manifest.with_suffix(".tmp")
    rows = (f"  {json.dumps(key)}: {json.dumps(value)}" for key, value in sorted(entries.items()))
    updated.write_text(prefix + "{\n" + ",\n".join(rows) + "\n};\n")
    updated.replace(manifest)
    for source in sources:
        source.unlink()
    used = {item[0] for item in entries.values()}
    for path in packed.iterdir():
        if path.is_file() and path.name not in used:
            path.unlink()
    print(f"{len(sources)} checked sources, {len(used)} unique packed assets.")


if __name__ == "__main__":
    main()
