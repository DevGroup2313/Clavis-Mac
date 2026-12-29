# Clavis build 185: invented export files for the reader's unit test (tests/u_bringin185.js runs this; everyone and
# everything in them is invented). Run: python3 -I tests/bringin185_files.py <empty folder>
# ---- the export files, in the formats each browser and Google write
import json, os, zipfile, sys
D = sys.argv[1]
def w(name, s):
    open(os.path.join(D, name), "w", encoding="utf-8").write(s)
chrome_html = """<!DOCTYPE NETSCAPE-Bookmark-file-1>
<!-- This is an automatically generated file.
     It will be read and overwritten.
     DO NOT EDIT! -->
<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">
<TITLE>Bookmarks</TITLE>
<H1>Bookmarks</H1>
<DL><p>
    <DT><H3 ADD_DATE="1700000000" LAST_MODIFIED="1700000100" PERSONAL_TOOLBAR_FOLDER="true">Bookmarks bar</H3>
    <DL><p>
        <DT><A HREF="https://www.example.org/harbour" ADD_DATE="1700000200" ICON="data:image/png;base64,AAAA">The harbour &amp; its lanterns</A>
        <DT><H3 ADD_DATE="1700000300">Research</H3>
        <DL><p>
            <DT><A HREF="https://doi.org/10.1000/xyz123" ADD_DATE="1700000400">A paper &lt;b&gt;bold&lt;/b&gt;</A>
            <DT><A HREF="javascript:alert(1)" ADD_DATE="1700000500">A bookmarklet</A>
            <DT><A HREF="https://mireille:secret@example.net/private" ADD_DATE="1700000600">With a name in it</A>
        </DL><p>
    </DL><p>
    <DT><A HREF="https://www.example.org/harbour" ADD_DATE="1700000700">The harbour again</A>
    <DT><A HREF="file:///Users/someone/notes.txt">A file</A>
    <DT><A HREF="https://example.com/titled">  <script>x()</script>Lanterns   at
    dusk  </A>
</DL><p>
"""
w("chrome_bookmarks.html", chrome_html)
safari_html = """<!DOCTYPE NETSCAPE-Bookmark-file-1>
<HTML>
<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">
<Title>Bookmarks</Title>
<H1>Bookmarks</H1>
<DT><H3 FOLDED>Favourites</H3>
<DL><p>
<DT><A HREF="https://www.example.fr/maison">Une maison</A>
</DL><p>
<DT><H3 FOLDED id="com.apple.ReadingList">Reading List</H3>
<DL><p>
<DT><A HREF="https://example.org/to-read">To read later</A>
</DL><p>
</HTML>
"""
w("safari_bookmarks.html", safari_html)
chrome_json = {"checksum": "0", "roots": {
    "bookmark_bar": {"children": [{"date_added": "13350000000000000", "name": "Lantern shop", "type": "url", "url": "https://lanterns.example/"},
        {"children": [{"date_added": "13350000000000001", "name": "Nested", "type": "url", "url": "https://nested.example/a"}], "name": "Folder A", "type": "folder"}],
        "name": "Bookmarks bar", "type": "folder"},
    "other": {"children": [{"name": "Chrome page", "type": "url", "url": "chrome://settings"}], "name": "Other bookmarks", "type": "folder"},
    "synced": {"children": [], "name": "Mobile bookmarks", "type": "folder"}}, "version": 1}
w("Bookmarks", json.dumps(chrome_json))
os.rename(os.path.join(D, "Bookmarks"), os.path.join(D, "chrome_profile_Bookmarks.json"))
ff = {"guid": "root________", "title": "", "index": 0, "dateAdded": 1690000000000000, "lastModified": 1690000000000000, "id": 1, "typeCode": 2,
      "type": "text/x-moz-place-container", "root": "placesRoot", "children": [
        {"guid": "menu________", "title": "menu", "type": "text/x-moz-place-container", "root": "bookmarksMenuFolder", "children": [
            {"title": "Mozilla", "type": "text/x-moz-place", "uri": "https://www.mozilla.org/", "dateAdded": 1690000000000000},
            {"title": "Recent tags", "type": "text/x-moz-place", "uri": "place:sort=14&type=6"},
            {"type": "text/x-moz-place-separator"}]},
        {"guid": "toolbar_____", "title": "toolbar", "type": "text/x-moz-place-container", "root": "toolbarFolder", "children": [
            {"title": "Wikipedia FR", "type": "text/x-moz-place", "uri": "https://fr.wikipedia.org/", "dateAdded": 1691000000000000}]}]}
w("firefox-bookmarks-2026-12-05.json", json.dumps(ff))
hist = {"Browser History": [
    {"favicon_url": "https://www.example.org/favicon.ico", "page_transition": "LINK", "title": "Harbour page", "url": "https://www.example.org/harbour", "client_id": "abc", "time_usec": 1733000000000000},
    {"page_transition": "TYPED", "title": "Data page", "url": "data:text/html,hi", "client_id": "abc", "time_usec": 1733000001000000},
    {"page_transition": "LINK", "title": "No time", "url": "https://example.com/notime", "client_id": "abc"},
    {"page_transition": "LINK", "title": "Harbour page", "url": "https://www.example.org/harbour", "client_id": "abc", "time_usec": 1733000000000000},
    {"page_transition": "LINK", "title": "Older", "url": "https://example.com/older", "client_id": "abc", "time_usec": 1600000000000000}]}
w("BrowserHistory.json", json.dumps(hist))
saf_hist = {"metadata": {"browser_name": "Safari", "browser_version": "18.1", "data_type": "history", "export_time_usec": 1733400000000000, "schema_version": 1},
            "history": [{"url": "https://www.apple.example/", "title": "Apple example", "time_usec": 1733100000000000, "visit_count": 3},
                        {"url": "https://example.org/x", "time_usec": 1733200000000000, "visit_count": 1}]}
w("History.json", json.dumps(saf_hist))
cards = {"metadata": {"browser_name": "Safari", "data_type": "payment_cards", "schema_version": 1}, "payment_cards": [{"card_number": "4111111111111111", "card_name": "Test"}]}
w("PaymentCards.json", json.dumps(cards))
act = [
    {"header": "Search", "title": "Searched for storm lanterns", "titleUrl": "https://www.google.com/search?q=storm+lanterns", "time": "2024-11-30T10:15:00.000Z", "products": ["Search"]},
    {"header": "Search", "title": "Searched for lanternes", "titleUrl": "https://www.google.fr/search?q=lanternes&hl=fr", "time": "2024-12-01T09:00:00.000Z", "products": ["Search"]},
    {"header": "Search", "title": "Visited Example Domain", "titleUrl": "https://www.google.com/url?q=https://example.com/&usg=AOvVaw", "time": "2024-11-30T10:16:00.000Z", "products": ["Search"]},
    {"header": "YouTube", "title": "Watched something", "titleUrl": "https://www.youtube.com/watch?v=abc", "time": "2024-11-29T08:00:00.000Z", "products": ["YouTube"]},
    {"header": "Search", "title": "Searched for evil", "titleUrl": "https://evil.example/search?q=bad", "time": "2024-11-29T08:00:00.000Z", "products": ["Search"]}]
w("MyActivity.json", json.dumps(act))
act_html = """<html><head><title>My Activity</title></head><body><div class="mdl-grid">
<div class="outer-cell"><div class="content-cell">Searched for&nbsp;<a href="https://www.google.com/search?q=quiet+harbour">quiet harbour</a><br>Nov 30, 2024, 10:15:00 AM GMT</div></div>
<div class="outer-cell"><div class="content-cell">Searched for&nbsp;<a href="https://www.google.com/search?q=no+date">no date</a><br>sometime</div></div>
</div></body></html>"""
w("MyActivity.html", act_html)
w("Passwords.csv", "name,url,username,password,note\nexample,https://example.com,mireille,lantern-river-58,\n")
w("ReadingList.html", """<!DOCTYPE NETSCAPE-Bookmark-file-1>
<DL><p><DT><A HREF="https://example.org/reading-1" ADD_DATE="1733000000">Reading one</A></DL><p>""")
w("archive_browser.html", "<html><body>Takeout index</body></html>")
z = zipfile.ZipFile(os.path.join(D, "takeout-20261205T000000Z-001.zip"), "w", zipfile.ZIP_DEFLATED)
z.write(os.path.join(D, "chrome_bookmarks.html"), "Takeout/Chrome/Bookmarks.html")
z.write(os.path.join(D, "BrowserHistory.json"), "Takeout/Chrome/BrowserHistory.json")
z.write(os.path.join(D, "ReadingList.html"), "Takeout/Chrome/ReadingList.html")
z.write(os.path.join(D, "MyActivity.json"), "Takeout/My Activity/Search/MyActivity.json")
z.write(os.path.join(D, "archive_browser.html"), "Takeout/archive_browser.html")
z.writestr("Takeout/Chrome/Autofill.json", json.dumps({"Autofill": []}))
z.writestr("Takeout/Drive/photo.jpg", b"\xff\xd8\xff")
z.close()
z = zipfile.ZipFile(os.path.join(D, "Safari Export.zip"), "w", zipfile.ZIP_STORED, allowZip64=True)
z.write(os.path.join(D, "safari_bookmarks.html"), "Safari Export/Bookmarks.html")
with z.open("Safari Export/History.json", "w", force_zip64=True) as f:
    f.write(open(os.path.join(D, "History.json"), "rb").read())
z.write(os.path.join(D, "PaymentCards.json"), "Safari Export/PaymentCards.json")
z.write(os.path.join(D, "Passwords.csv"), "Safari Export/Passwords.csv")
z.close()
print("made", sorted(os.listdir(D)))

# ---- a .zip whose one file swells to 3 MB of zeros, its index saying it holds only 1,000 bytes
import zipfile, struct, sys, os
D = sys.argv[1]; p = os.path.join(D, "swell.zip")
z = zipfile.ZipFile(p, "w", zipfile.ZIP_DEFLATED); z.writestr("Takeout/Chrome/BrowserHistory.json", b"\x00" * (3 * 1024 * 1024)); z.close()
b = bytearray(open(p, "rb").read()); cd = b.rfind(b"PK\x01\x02")
struct.pack_into("<I", b, cd + 24, 1000)           # the central directory's uncompressed size, made to lie
lh = b.find(b"PK\x03\x04"); struct.pack_into("<I", b, lh + 22, 1000)
open(p, "wb").write(bytes(b)); print("made", p, len(b))

# ---- a small .zip written in the Zip64 form by hand (every size and offset in the Zip64 fields)
import struct, zlib, sys, os
D = sys.argv[1]
files = [("Takeout/Chrome/BrowserHistory.json", open(os.path.join(D, "BrowserHistory.json"), "rb").read()),
         ("Takeout/Chrome/Bookmarks.html", open(os.path.join(D, "chrome_bookmarks.html"), "rb").read())]
out = bytearray(); central = bytearray()
for name, data in files:
    comp = zlib.compressobj(9, zlib.DEFLATED, -15); c = comp.compress(data) + comp.flush()
    crc = zlib.crc32(data) & 0xffffffff; nb = name.encode()
    off = len(out)
    x64l = struct.pack("<HHQQ", 1, 16, len(data), len(c))
    out += struct.pack("<IHHHHHIIIHH", 0x04034b50, 45, 0x800, 8, 0, 0, crc, 0xffffffff, 0xffffffff, len(nb), len(x64l)) + nb + x64l + c
    x64c = struct.pack("<HHQQQ", 1, 24, len(data), len(c), off)
    central += struct.pack("<IHHHHHHIIIHHHHHII", 0x02014b50, 45, 45, 0x800, 8, 0, 0, crc, 0xffffffff, 0xffffffff, len(nb), len(x64c), 0, 0, 0, 0, 0xffffffff) + nb + x64c
cd_off = len(out); out += central; cd_size = len(central)
z64_off = len(out)
out += struct.pack("<IQHHIIQQQQ", 0x06064b50, 44, 45, 45, 0, 0, len(files), len(files), cd_size, cd_off)
out += struct.pack("<IIQI", 0x07064b50, 0, z64_off, 1)
out += struct.pack("<IHHHHIIH", 0x06054b50, 0, 0, 0xffff, 0xffff, 0xffffffff, 0xffffffff, 0)
open(os.path.join(D, "zip64-takeout.zip"), "wb").write(out)
import zipfile
z = zipfile.ZipFile(os.path.join(D, "zip64-takeout.zip")); print([(i.filename, i.file_size) for i in z.infolist()]); print(z.testzip())
