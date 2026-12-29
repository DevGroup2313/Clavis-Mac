"""Ingenium 9.05: the Quiet Screen's places carried as WebP (quiet_v3/places.py, land()). The pictures stay as rendered in lands/ (JPEG
and PNG); each is encoded as WebP while the page is built: the pictures lossy at quality 85, the masks and the sway lossless, a picture
already WebP as it is. The pages are smaller by nearly half of what the places took (8.9 MB of pictures become 4.7 MB), which leaves
room under GitHub's limit of 100 MiB a file for the lake all round and the cities by Day. Every computer and device the apps run on
shows WebP (macOS 11 and later, Windows's WebView2, Android, iOS 14 and later).
    python3 patch_places_webp.py <quiet_v3/places.py>"""
import sys

p = sys.argv[1]
s = open(p, encoding="utf-8").read()
if "def _webp(" in s:
    sys.exit("%s: the places are carried as WebP already" % p)
old = '''    def data(suffix, kind):
        return "data:%s;base64,%s" % (kind, base64.b64encode(open(pre + suffix, "rb").read()).decode("ascii"))'''
new = '''    def data(suffix, kind):
        return "data:image/webp;base64,%s" % base64.b64encode(_webp(pre + suffix)).decode("ascii")'''
if s.count(old) != 1:
    sys.exit("%s: land()'s pictures were not found once" % p)
s = s.replace(old, new)
old2 = '''def land(pre):'''
new2 = '''def _webp(path):
    """Ingenium 9.05: a picture of a place as WebP: lossy at quality 85, a mask or the sway (PNG) lossless, a WebP as it is. WebP holds
    no picture wider or taller than 16383 pixels: a place's pictures are kept within that in lands/."""
    if path.endswith(".webp"):
        return open(path, "rb").read()
    import io
    from PIL import Image
    im = Image.open(path)
    if max(im.size) > 16383:
        raise SystemExit("places: %s is %d x %d, larger than WebP holds (16383)" % (path, im.size[0], im.size[1]))
    out = io.BytesIO()
    if path.endswith(".png"):
        im.save(out, "WEBP", lossless=True, method=5)
    else:
        im.convert("RGB").save(out, "WEBP", quality=85, method=5)
    return out.getvalue()


def land(pre):'''
if s.count(old2) != 1:
    sys.exit("%s: land() was not found once" % p)
s = s.replace(old2, new2)
open(p, "w", encoding="utf-8").write(s)
print("the places carried as WebP:", p)
