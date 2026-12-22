# Builds dark-mode versions of every exercise illustration and muscle map
# into illustrationer/dark/ (same file names). Run after adding new images.
import cv2, json, os, re, sys
from multiprocessing import Pool
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
src = open(root + 'tools/dark_mat.py').read().split('for src,cls in jobs.items():')[0]
src = src.replace("data=json.load(open('/tmp/darkimgs.json'))", "data={}")
ns = {}
exec(src, ns)
assets = re.findall(r'"([^"]+)": \["([^"]+)"', open(root + 'illustration-assets.js').read())
jobs = {}
for key, file in assets:
    if '-mask' in key or 'hero' in key: continue
    if '/muskelkartor/' in key: jobs[file] = 'map'
    elif re.search(r'/E\d{3}', key): jobs.setdefault(file, 'ex')
force = '--force' in sys.argv
def run(item):
    file, kind = item
    out = root + 'illustrationer/dark/' + file
    if os.path.exists(out) and not force: return 0
    im = cv2.imread(root + 'illustrationer/bilder/' + file, cv2.IMREAD_COLOR)
    if im is None: return 0
    if kind == 'ex':
        o = ns['illus'](im)
        o = cv2.resize(o, (im.shape[1], im.shape[0]), interpolation=cv2.INTER_AREA)
    else:
        o = ns['mmap'](im)
        o = cv2.resize(o, (im.shape[1] * 2, im.shape[0] * 2), interpolation=cv2.INTER_AREA)
    cv2.imwrite(out, o, [cv2.IMWRITE_WEBP_QUALITY, 88])
    return 1
if __name__ == '__main__':
    os.makedirs(root + 'illustrationer/dark', exist_ok=True)
    with Pool(2) as p: n = sum(p.map(run, sorted(jobs.items()), chunksize=8))
    print(len(jobs), 'jobs,', n, 'written')
