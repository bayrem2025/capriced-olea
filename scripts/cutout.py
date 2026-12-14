"""Transparent cutouts of each bottle or jar with rembg.

Reads the letterbox-cropped photos in assets/cropped/ (made by scripts/images.mjs),
writes RGBA PNGs to assets/cutouts/. Run images.mjs again afterwards to publish them.

    python scripts/cutout.py            # all single-product photos
    python scripts/cutout.py elixir-citron
    python scripts/cutout.py --main-only   # re-run only the "keep the product" pass

Edge clean-up: alpha matting is on, then the mask is eroded by 1px and feathered slightly,
which removes the light halo rembg leaves against linen backgrounds.
"""
import sys
from pathlib import Path

from PIL import Image, ImageFilter
from rembg import new_session, remove

SRC = Path("assets/cropped")
DST = Path("assets/cutouts")
# Photos that are not a single container are skipped.
SKIP = {"brand-logo-elixir", "vinaigrettes-gamme"}
# Bottles photographed alone: no props to remove (isolate() would shave their shoulders).
SOLO = {"vinaigrette-orange-basilic", "vinaigrette-grenade-balsamique", "vinaigrette-piquante-piment",
        "jus-orange-pistache", "jus-waaw-premium-luxe"}


def clean_alpha(img: Image.Image) -> Image.Image:
    r, g, b, a = img.split()
    a = a.filter(ImageFilter.MinFilter(3))          # erode 1px: kills the halo
    a = a.filter(ImageFilter.GaussianBlur(0.6))     # soft, glass-friendly edge
    # Remove faint specks far from the object.
    a = a.point(lambda v: 0 if v < 12 else v)
    return Image.merge("RGBA", (r, g, b, a))


def isolate(img: Image.Image) -> Image.Image:
    """Keep the container, drop the props rembg keeps beside it (nuts, chillies, tomatoes).

    The container is the tallest object: keep the run of columns, around the tallest one,
    whose alpha coverage stays above 55% of the tallest column, plus a small margin.
    """
    a = img.getchannel("A")
    w, h = img.size
    px = a.load()
    cover = [sum(1 for y in range(0, h, 2) if px[x, y] > 128) for x in range(w)]
    peak = max(range(w), key=lambda x: cover[x])
    limit = cover[peak] * 0.55
    l = peak
    while l > 0 and cover[l - 1] >= limit:
        l -= 1
    r = peak
    while r < w - 1 and cover[r + 1] >= limit:
        r += 1
    m = max(2, int((r - l) * 0.015))
    l, r = max(0, l - m), min(w - 1, r + m)
    mask = Image.new("L", (w, h), 0)
    mask.paste(255, (l, 0, r + 1, h))
    from PIL import ImageChops
    img.putalpha(ImageChops.multiply(a, mask))
    return img


def keep_main(img: Image.Image) -> Image.Image:
    """Keep only the product: the largest connected shape of the mask (glass gaps bridged by a
    small dilation). Cut-off props at the edges and slivers of neighbouring bottles go."""
    import numpy as np
    from scipy import ndimage
    a = np.array(img.getchannel("A"))
    solid = ndimage.binary_dilation(a > 40, iterations=4)
    labels, n = ndimage.label(solid)
    if n <= 1:
        return img
    sizes = ndimage.sum(solid, labels, range(1, n + 1))
    main = labels == (int(np.argmax(sizes)) + 1)
    a = np.where(main, a, 0).astype("uint8")
    img.putalpha(Image.fromarray(a))
    return img


# Containers with parts wider than the body that belong to the product (WAAW's hanging tag).
NO_BODY_CLIP = {"jus-waaw-premium-luxe"}


def body_clip(img: Image.Image, margin: float = 0.035) -> Image.Image:
    """Clip everything wider than the container's body: props touching the jar (nuts, fruit
    slices) and slivers of neighbouring bottles. The body is measured on rows 50-85% of the
    height, as the run of solid pixels around the centre axis; its median edges + a margin
    bound every row (caps and necks are never wider than the body on these containers)."""
    import numpy as np
    a = np.array(img.getchannel("A"))
    h, w = a.shape
    ys, xs = np.nonzero(a > 128)
    if not len(xs):
        return img
    cx = int(np.median(xs))
    ls, rs = [], []
    for y in range(int(h * 0.5), int(h * 0.85)):
        row = a[y] > 128
        if not row[cx]:
            continue
        l = cx
        while l > 0 and row[l - 1]:
            l -= 1
        r = cx
        while r < w - 1 and row[r + 1]:
            r += 1
        ls.append(l); rs.append(r)
    if not ls:
        return img
    l, r = int(np.median(ls)), int(np.median(rs))
    m = max(2, int((r - l) * margin))
    a[:, : max(0, l - m)] = 0
    a[:, r + m + 1 :] = 0
    # Base: the median lowest solid row across the middle half of the body. Props lying in
    # front of the jar (nuts, fruit slices) hang below it and are cut there.
    q = (r - l) // 4
    bottoms = [int(np.nonzero(a[:, x] > 128)[0].max()) for x in range(l + q, r - q + 1) if (a[:, x] > 128).any()]
    if bottoms:
        base = int(np.median(bottoms))
        a[base + max(2, int(h * 0.006)) :, :] = 0
    img.putalpha(Image.fromarray(a))
    return img


def tidy(img: Image.Image, stem: str) -> Image.Image:
    if stem not in NO_BODY_CLIP:
        img = body_clip(img)
    return keep_main(img)


def main() -> None:
    if "--main-only" in sys.argv:
        for f in sorted(DST.glob("*.png")):
            tidy(Image.open(f).convert("RGBA"), f.stem).save(f)
            print("main shape", f.stem)
        return
    if "--clean-only" in sys.argv:
        for f in sorted(DST.glob("*.png")):
            if f.stem in SOLO:
                continue
            isolate(Image.open(f).convert("RGBA")).save(f)
            print("isolated", f.stem)
        return
    DST.mkdir(parents=True, exist_ok=True)
    only = {a for a in sys.argv[1:] if not a.startswith("--")}
    session = new_session("isnet-general-use")
    for f in sorted(SRC.glob("*.jpg")):
        if f.stem in SKIP or (only and f.stem not in only):
            continue
        img = Image.open(f).convert("RGB")
        out = remove(
            img,
            session=session,
            alpha_matting=True,
            alpha_matting_foreground_threshold=240,
            alpha_matting_background_threshold=12,
            alpha_matting_erode_size=8,
        )
        out = clean_alpha(out)
        if f.stem not in SOLO:
            out = isolate(out)
        out = tidy(out, f.stem)
        out.save(DST / f"{f.stem}.png")
        print("cutout", f.stem, out.size)


if __name__ == "__main__":
    main()
