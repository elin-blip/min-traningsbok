"""Normalize exercise illustrations: white background, two figures with a capped gap,
one standard arrow centred in the gap, fixed output box. Pure functions + CLI test."""
import io, math, sys
import numpy as np
from PIL import Image
import cairocffi as cairo

BOX_W, BOX_H = 920, 460
PAD = 14
GAP_MIN, GAP_MAX = 124, 230          # final px between the figures' outer edges
GAP_MAX_MULTI = 118                  # tighter when there are three figures
MIN_OUTER = 56                       # minimum px between the figures' outer edges
BODY_K = None                        # body-size target, set by calibrate()
ARROW_LEN, ARROW_W, HEAD = 64, 9, 20  # final px

COLORS = {  # arrow colour per folder
    'strength-build': (58, 168, 116),
    'performance': (52, 120, 196),
    'sculpt': (140, 96, 200),
    'active-life': (196, 140, 40),
    'gemensamt': (226, 92, 130),
    'balance': (226, 92, 130),
}


def ink_mask(arr, thr=28):
    diff = 255 - arr.min(axis=2)
    return diff > thr


def whiten(arr, thr=12):
    out = arr.copy()
    diff = 255 - arr.min(axis=2)
    out[diff <= thr] = 255
    return out


def segments(cols, min_gap):
    """Runs of True in a 1-D bool array, merging runs separated by < min_gap."""
    runs, start = [], None
    for i, v in enumerate(cols):
        if v and start is None:
            start = i
        elif not v and start is not None:
            runs.append([start, i]); start = None
    if start is not None:
        runs.append([start, len(cols)])
    merged = []
    for r in runs:
        if merged and r[0] - merged[-1][1] < min_gap:
            merged[-1][1] = r[1]
        else:
            merged.append(r)
    return merged


def split(arr):
    """Find arrows and the figure groups between them.
    Returns (figure boxes left to right, arrow boxes) in source px."""
    import cv2
    H, W = arr.shape[:2]
    ink = ink_mask(arr).astype(np.uint8)
    n, labels, stats, cent = cv2.connectedComponentsWithStats(ink, 8)
    comps = [(i, *stats[i][:4], stats[i][4]) for i in range(1, n) if stats[i][4] > 20]
    arrows = []
    for i, x, y, w, h, area in comps:
        if not (W * 0.025 < w < W * 0.2 and h < H * 0.3 and w > h * 1.2):
            continue
        sat = arr[labels == i]
        chroma = (sat.max(axis=1).astype(int) - sat.min(axis=1)).mean()
        if chroma < 40:  # arrows are coloured
            continue
        if area > w * h * 0.6:  # not a filled blob
            continue
        # isolated: little other ink close around it
        mx, my = max(4, w // 4), max(4, h // 2)
        x0, y0, x1, y1 = max(0, x - mx), max(0, y - my), min(W, x + w + mx), min(H, y + h + my)
        around = ink[y0:y1, x0:x1].sum() - (labels[y0:y1, x0:x1] == i).sum()
        if around > area * 0.15:
            continue
        if x < W * 0.08 or x + w > W * 0.92:
            continue
        arrows.append((x, y, x + w, y + h, i))
    if not arrows:
        raise ValueError('no arrow found')
    arrows.sort()
    cuts = [(a[0] + a[2]) / 2 for a in arrows]
    arrow_ids = {a[4] for a in arrows}
    groups = [[] for _ in range(len(arrows) + 1)]
    for i, x, y, w, h, area in comps:
        if i in arrow_ids:
            continue
        cx = x + w / 2
        k = sum(cx > c for c in cuts)
        groups[k].append((x, y, x + w, y + h))
    boxes = []
    for g in groups:
        if not g:
            raise ValueError('empty figure group')
        boxes.append((min(b[0] for b in g), min(b[1] for b in g), max(b[2] for b in g), max(b[3] for b in g)))
    for a, b in zip(boxes, boxes[1:]):
        if b[0] < a[2]:
            raise ValueError('figures overlap horizontally')
    return boxes, [a[:4] for a in arrows], labels, arrow_ids


def draw_arrow(surface_arr, cx, cy, color):
    h, w = surface_arr.shape[:2]
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h)
    ctx = cairo.Context(surf)
    r, g, b = [c / 255 for c in color]
    ctx.set_source_rgb(r, g, b)
    ctx.set_line_width(ARROW_W)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    x0, x1 = cx - ARROW_LEN / 2, cx + ARROW_LEN / 2
    ctx.move_to(x0, cy); ctx.line_to(x1, cy); ctx.stroke()
    ctx.move_to(x1 - HEAD, cy - HEAD); ctx.line_to(x1, cy); ctx.line_to(x1 - HEAD, cy + HEAD); ctx.stroke()
    buf = np.frombuffer(surf.get_data(), np.uint8).reshape(h, surf.get_stride() // 4, 4)[:, :w]
    alpha = buf[:, :, 3:4].astype(np.float32) / 255
    rgb = buf[:, :, [2, 1, 0]].astype(np.float32)
    rgb = np.where(alpha > 0, rgb / np.maximum(alpha, 1e-6), 0)
    out = surface_arr.astype(np.float32) * (1 - alpha) + rgb * alpha
    return out.clip(0, 255).astype(np.uint8)


def body_size(part):
    """Rough body size: sqrt of the coloured (skin/clothes/hair) pixels. Grey
    equipment and dark shorts are left out, so machines and bars do not count."""
    a = part.astype(int)
    chroma = a.max(axis=2) - a.min(axis=2)
    light = a.min(axis=2) < 245
    return math.sqrt(((chroma > 28) & light).sum())


def near_edges(part_left, part_right, cy_rel, band):
    """Distance from each figure's facing side to its nearest content in the rows
    around the arrow (cy_rel ± band), in part px."""
    def rows(p):
        h = p.shape[0]
        return p[max(0, int(cy_rel - band)):min(h, int(cy_rel + band) + 1)]
    lm = ink_mask(rows(part_left)); rm = ink_mask(rows(part_right))
    lcols = np.where(lm.any(axis=0))[0]; rcols = np.where(rm.any(axis=0))[0]
    lgap = part_left.shape[1] - 1 - lcols[-1] if len(lcols) else part_left.shape[1]
    rgap = rcols[0] if len(rcols) else part_right.shape[1]
    return lgap, rgap


# Exercises whose pictures have a light grey wall panel behind the figure: whiten harder.
WHITEN_HARD = {'E026': 40}


def layout(path, exercise=''):
    src = np.array(Image.open(path).convert('RGB'))
    arr = whiten(src, WHITEN_HARD.get(exercise, 12))
    boxes, arrows, labels, arrow_ids = split(arr)
    for i in arrow_ids:
        arr[labels == i] = 255
    top, bottom = min(b[1] for b in boxes), max(b[3] for b in boxes)
    parts = [arr[top:bottom, b[0]:b[2]] for b in boxes]
    return arr, boxes, arrows, parts, top, bottom


def body_diag(part):
    """Rough person size in a figure: the diagonal of the box around skin, clothes
    and hair (coloured or very dark pixels), so grey machines and bars count less.
    A standing, bent, lunging or lying person gives about the same value."""
    a = part.astype(int)
    chroma = a.max(axis=2) - a.min(axis=2)
    bright = a.max(axis=2)
    body = ((chroma > 30) & (a.min(axis=2) < 240)) | (bright < 60)
    ys, xs = np.where(body)
    if len(ys) < 50:
        return math.hypot(*part.shape[:2])
    y0, y1 = np.percentile(ys, [1, 99]); x0, x1 = np.percentile(xs, [1, 99])
    return math.hypot(y1 - y0, x1 - x0)


def calibrate(path):
    """Person size of the reference (a standing figure filling the box height)."""
    global BODY_K
    arr, boxes, arrows, parts, top, bottom = layout(path)
    s = (BOX_H - 2 * PAD) / (bottom - top)
    BODY_K = max(body_diag(p) for p in parts) * s


ARROW_MARGIN = 24
# Per exercise factors: below 1 for poses that look too big (front views, bent,
# lunging, kneeling), up to 1/0.9 for those that look too small.
DEFAULT_SIZE = 1.0
# Same person size in every image: for each exercise, how tall the highest figure
# (with its equipment) is drawn compared with the person standing straight
# (1.0 = standing, 1.2 = arms or a bar overhead, 0.75 = squat, 0.6 = sitting on the
# floor). 'L' = lying or on all fours: the person's length is the figure's width.
# Each person, if standing, is drawn at PERSON_H px (a little under the box height).
PERSON_H = 0.92 * (BOX_H - 2 * PAD)
POSE = {
    'E001': 0.95, 'E002': 1.0, 'E003': 1.0, 'E004': 0.7, 'E005': 'L', 'E006': 1.05,
    'E007': 0.6, 'E008': 0.75, 'E009': 0.85, 'E010': 'L', 'E011': 'L', 'E012': 1.0,
    'E013': 1.2, 'E014': 'L', 'E015': 'L', 'E016': 0.68, 'E017': 1.0, 'E018': 1.1,
    'E019': 1.0, 'E020': 1.0, 'E021': 1.03, 'E022': 'L', 'E023': 'L', 'E024': 0.85,
    'E025': 'L', 'E026': 1.2, 'E027': 0.8, 'E028': 1.0, 'E029': 1.03, 'E030': 0.55,
    'E031': 'L', 'E032': 0.55, 'E033': 1.0, 'E034': 0.75, 'E035': 1.1, 'E036': 1.0,
    'E037': 1.0, 'E038': 1.15, 'E039': 1.1, 'E040': 'L', 'E041': 1.0, 'E042': 'L',
    'E043': 1.0, 'E044': 0.8, 'E045': 'L', 'E046': 1.2,
    'E080': 'L', 'E081': 0.97, 'E082': 1.0, 'E083': 1.0, 'E084': 1.0, 'E085': 1.0,
    'E086': 0.97, 'E087': 1.1, 'E088': 1.25, 'E089': 0.85, 'E090': 'L', 'E091': 'L',
    'E092': 0.95, 'E093': 1.2, 'E094': 0.7, 'E095': 0.8, 'E096': 1.25, 'E097': 1.1,
    'E098': 0.7, 'E099': 1.0, 'E100': 1.0, 'E101': 1.0, 'E102': 1.0, 'E103': 0.85,
    'E104': 1.3, 'E105': 'L', 'E106': 1.0, 'E107': 'L', 'E108': 1.0, 'E109': 'L',
    'E110': 1.0, 'E111': 0.8, 'E118': 1.1, 'E119': 1.0, 'E120': 0.8, 'E121': 1.0,
    'E122': 'L', 'E123': 0.6, 'E124': 'L', 'E125': 0.98, 'E126': 1.0, 'E127': 0.85,
    'E128': 1.25, 'E129': 1.0, 'E130': 0.95, 'E131': 1.25, 'E132': 'L', 'E133': 1.0,
    'E134': 0.8, 'E135': 1.0, 'E136': 0.8,
    'E137': 1.0, 'E138': 0.8, 'E139': 1.0, 'E140': 0.72, 'E141': 1.0, 'E142': 1.25, 'E143': 1.4, 'E144': 'L',
    'E049': 'L',
    'E145': 0.45, 'E146': 1.0, 'E147': 1.0, 'E148': 1.0, 'E149': 1.0, 'E150': 1.25, 'E151': 1.25,
    'E152': 0.75, 'E157': 1.0, 'E158': 1.0, 'E159': 1.0, 'E160': 1.2, 'E161': 1.0, 'E162': 1.0, 'E153': 1.0, 'E154': 1.0, 'E155': 1.0, 'E156': 1.05,
}
# Images with many frames get tighter gaps so the figures can be larger.
TIGHT = {'E013', 'E018', 'E094', 'E023'}
SIZE_BY_EXERCISE = {'E023': 1.35,   # machine pictures: the machine is the tallest thing, so match head size by hand (Elin 2026-12-15)
    'E030': 1.4, 'E032': 1.29, 'E034': 1.18, 'E035': 0.9, 'E040': 1.29, 'E033': 1.07, 'E153': 1.15, 'E097': 0.87, 'E094': 1.25,
}


def free_space(part, side, y0, y1):
    """How far a figure's facing side is from its outer edge, as the eye sees it:
    per row the distance to the nearest content, over rows y0..y1, then a low
    percentile (close parts count most, but one stray foot or knee does not decide)."""
    rows = part[max(0, int(y0)):max(int(y0) + 1, int(y1))]
    m = ink_mask(rows)
    W = part.shape[1]
    dists = []
    for row in m:
        cols = np.where(row)[0]
        if len(cols):
            dists.append(W - 1 - cols[-1] if side == 'right' else cols[0])
    if not dists:
        return W
    return float(np.percentile(dists, 15))


def normalize(path, folder, exercise=''):
    """Same scale for every figure in one image. The arrow is equally far from the
    figures at its own height, and no part of a figure reaches above or below it."""
    hard = exercise if folder not in ('balance', 'gemensamt') else ''  # Balance's wall is part of the drawing
    arr, boxes, arrows, parts, top, bottom = layout(path, hard)
    h = bottom - top
    widths = sum(p.shape[1] for p in parts)
    n = len(parts) - 1
    vmax = GAP_MAX if n == 1 else GAP_MAX_MULTI
    mm = 8 if exercise in TIGHT else (ARROW_MARGIN if n == 1 else 16)
    vmin = GAP_MIN if n == 1 and exercise not in TIGHT else ARROW_LEN + 2 * mm
    if exercise in TIGHT:
        vmax = ARROW_LEN + 2 * mm
    gaps_src = [b[0] - a[2] for a, b in zip(boxes, boxes[1:])]
    # arrow height: the visual centre (centre of mass of the ink) of the two
    # figures it joins, not where the old arrow happened to be
    def mass_y(p):
        ys = np.where(ink_mask(p))[0]
        return ys.mean() if len(ys) else p.shape[0] / 2
    acy = [(mass_y(parts[k]) + mass_y(parts[k + 1])) / 2 for k in range(n)]
    need = ARROW_LEN + 2 * mm
    s = (BOX_H - 2 * PAD) / h
    for _ in range(6):
        band = h * 0.18
        lr = [(free_space(parts[k], 'right', acy[k] - band, acy[k] + band),
               free_space(parts[k + 1], 'left', acy[k] - band, acy[k] + band)) for k in range(n)]
        gaps = []
        for g, (l, r) in zip(gaps_src, lr):
            vis = min(vmax, max(vmin, (g + l + r) * s))
            gaps.append(max(MIN_OUTER if n == 1 else 0, vis - (l + r) * s, need + abs(r - l) * s / 2))
        fit = min((BOX_W - 2 * PAD - sum(gaps)) / widths, (BOX_H - 2 * PAD) / h)
        pose = POSE.get(exercise, 1.0)
        if pose == 'L':
            person = max(p.shape[1] for p in parts) / 0.95
        else:
            person = h / pose
        s_new = min(fit, PERSON_H / person * SIZE_BY_EXERCISE.get(exercise, 1))
        if abs(s_new - s) < 1e-4:
            break
        s = s_new
    gaps = [round(g) for g in gaps]
    scaled = []
    for p in parts:
        im = Image.fromarray(p)
        scaled.append(np.array(im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)))
    cw = sum(q.shape[1] for q in scaled) + sum(gaps)
    ch = max(q.shape[0] for q in scaled)
    canvas = np.full((BOX_H, BOX_W, 3), 255, np.uint8)
    ox, oy = (BOX_W - cw) // 2, (BOX_H - ch) // 2
    x = ox
    spans = []
    for k, q in enumerate(scaled):
        canvas[oy:oy + q.shape[0], x:x + q.shape[1]] = q
        x += q.shape[1]
        if k < n:
            spans.append((x, x + gaps[k]))
            x += gaps[k]
    # Each arrow goes where it is as far as possible from every part of the
    # figures (true 2-D distance), so the space around it looks even. It stays
    # inside the free columns, so nothing is above or below it.
    import cv2
    free = (~ink_mask(canvas)).astype(np.uint8)
    dist = cv2.distanceTransform(free, cv2.DIST_L2, 5)
    half = ARROW_LEN / 2
    def clearance(cx, cy):
        pts = [(px, cy) for px in np.linspace(cx - half, cx + half, 9)]
        pts += [(cx + half - HEAD, cy - HEAD), (cx + half - HEAD, cy + HEAD)]
        return min(dist[int(min(BOX_H - 1, max(0, py))), int(min(BOX_W - 1, max(0, px)))] for px, py in pts)
    for (x0, x1), cy_rel in zip(spans, acy):
        cy = oy + cy_rel * s
        m = mm
        lo, hi = x0 + half + m, x1 - half - m
        if hi < lo:
            lo = hi = (x0 + x1) / 2
        xs = np.arange(lo, hi + 1, 1.0)
        ds = [clearance(cx, cy) for cx in xs]
        best = max(ds)
        good = [cx for cx, d in zip(xs, ds) if d >= best - 1]
        cx = (min(good) + max(good)) / 2
        canvas = draw_arrow(canvas, cx, cy, COLORS.get(folder, COLORS['balance']))
    return Image.fromarray(canvas)


if __name__ == '__main__':
    calibrate('525afb5e679c200380d7.webp')
    for p, folder, out in zip(sys.argv[1::3], sys.argv[2::3], sys.argv[3::3]):
        try:
            normalize(p, folder).save(out)
            print('ok', out)
        except Exception as e:
            print('FAIL', p, e)


def normalize_compact(path, folder, exercise='', inner=160, min_dist=44, box_gap=96):
    """Active Life layout (Elin 2026-12-14): figures packed so the free space at
    arrow height is always `inner` px (arrow + equal margins), never closer than
    `min_dist` px anywhere, the arrow exactly in the middle of that space, and the
    picture cropped to its content (height BOX_H, width varies)."""
    hard = exercise if folder not in ('balance', 'gemensamt') else ''
    arr, boxes, arrows, parts, top, bottom = layout(path, hard)
    h = bottom - top
    pose = POSE.get(exercise, 1.0)
    person = max(p.shape[1] for p in parts) / 0.95 if pose == 'L' else h / pose
    s = min((BOX_H - 2 * PAD) / h, PERSON_H / person)
    scaled = []
    for p in parts:
        im = Image.fromarray(p)
        scaled.append(np.array(im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)))
    ch = max(q.shape[0] for q in scaled)

    def edges(q):
        m = ink_mask(q)
        left = np.full(ch, np.inf); right = np.full(ch, -np.inf)
        for y in range(q.shape[0]):
            xs = np.where(m[y])[0]
            if len(xs):
                left[y], right[y] = xs[0], xs[-1]
        return left, right

    def mass_y(q):
        ys = np.where(ink_mask(q))[0]
        return ys.mean() if len(ys) else q.shape[0] / 2

    band = HEAD + 8
    xs_off = [0]
    arrows_at = []
    for k in range(1, len(scaled)):
        a, b = scaled[k - 1], scaled[k]
        _, ar = edges(a); bl, _ = edges(b)
        ar = ar + xs_off[-1]
        cy = (mass_y(a) + mass_y(b)) / 2
        y0, y1 = int(max(0, cy - band)), int(min(ch, cy + band + 1))
        L = np.max(ar[y0:y1]) if np.isfinite(ar[y0:y1]).any() else xs_off[-1] + a.shape[1]
        if not np.isfinite(L):
            L = xs_off[-1] + a.shape[1]
        R0 = np.min(bl[y0:y1]) if np.isfinite(bl[y0:y1]).any() else 0
        if not np.isfinite(R0):
            R0 = 0
        off = L + inner - R0
        both = np.isfinite(ar) & np.isfinite(bl)
        if both.any():
            off = max(off, np.max(ar[both] - bl[both]) + min_dist)
        # Elin 2026-12-20: no limb may reach in under or over the arrow, so the
        # whole figures keep box_gap px apart (not only at arrow height).
        if box_gap and np.isfinite(ar).any() and np.isfinite(bl).any():
            off = max(off, np.nanmax(np.where(np.isfinite(ar), ar, np.nan)) - np.nanmin(np.where(np.isfinite(bl), bl, np.nan)) + box_gap)
        xs_off.append(int(round(off)))
        arrows_at.append(((L + off + R0) / 2, cy))
    left_ext = min(0, min(xs_off))
    width = max(o + q.shape[1] for o, q in zip(xs_off, scaled)) - left_ext + 2 * PAD
    canvas = np.full((BOX_H, int(width), 3), 255, np.uint8)
    oy = (BOX_H - ch) // 2
    for o, q in zip(xs_off, scaled):
        x = o - left_ext + PAD
        region = canvas[oy:oy + q.shape[0], x:x + q.shape[1]]
        canvas[oy:oy + q.shape[0], x:x + q.shape[1]] = np.minimum(region, q)
    for cx, cy in arrows_at:
        canvas = draw_arrow(canvas, cx - left_ext + PAD, oy + cy, COLORS.get(folder, COLORS['balance']))
    return Image.fromarray(canvas)
