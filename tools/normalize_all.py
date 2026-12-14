"""Normalize exercise illustrations in place (white background, standard arrow,
same person size, fixed 920x460 box). Run from the repo root:

    python3 tools/normalize_all.py illustrationer/sculpt/E088.png [more keys...]
    python3 tools/normalize_all.py --all

Each key is an entry in illustration-assets.js. The new picture is saved in
illustrationer/bilder/ under a new name and the entry is updated. Needs Pillow,
numpy, opencv-python and cairocffi (pip install ...). Rules: see AGENTS.md.
"""
import hashlib
import io
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
import normalize_images as N  # noqa: E402

ASSETS = 'illustration-assets.js'
FOLDER = 'illustrationer/bilder/'


def main(keys):
    src = open(ASSETS, encoding='utf-8').read()
    entries = dict(
        (k, f) for k, f in re.findall(r'"(illustrationer/[^"]+)":\s*\["([0-9a-f]+\.webp)"', src)
    )
    if keys == ['--all']:
        keys = [k for k in entries if re.search(r'/E\d{3}\.png$', k) and 'muskelkartor' not in k]
    cwd = os.getcwd()
    os.chdir(FOLDER)
    N.calibrate(entries['illustrationer/strength-build/E036.png'])
    os.chdir(cwd)
    failed = []
    for key in keys:
        parts = key.split('/')
        folder = parts[1] if len(parts) == 3 else 'balance'
        exercise = re.search(r'(E\d{3})', key).group(1)
        try:
            fn = N.normalize_compact if folder == 'active-life' else N.normalize
            im = fn(FOLDER + entries[key], folder, exercise)
        except Exception as error:  # leave the picture as it is
            failed.append((key, str(error)))
            continue
        buf = io.BytesIO()
        im.save(buf, 'WEBP', quality=84)
        data = buf.getvalue()
        name = hashlib.sha1(data).hexdigest()[:20] + '.webp'
        open(FOLDER + name, 'wb').write(data)
        src = re.sub(
            r'"%s": \[[^\]]*\]' % re.escape(key), f'"{key}": ["{name}", {im.width}, {im.height}]', src
        )
    open(ASSETS, 'w', encoding='utf-8').write(src)
    print(len(keys) - len(failed), 'normalized')
    for key, error in failed:
        print('not changed:', key, error)


if __name__ == '__main__':
    main(sys.argv[1:] or ['--all'])
