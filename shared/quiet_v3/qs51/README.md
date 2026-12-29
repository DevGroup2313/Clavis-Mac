# The Quiet Screen 5.1: all round, with spots (Clavis 218)

Clavis's own copy of what turned the Quiet Screen's lake all round (the same work as Ingenium 9.05 and Phaistos 4.00):

- `patch_qs51_ring.py`: the screen turns the whole way round where a place's land is all round (`../../quiet_screen.html`).
- `patch_qs51_spots.py`: a place's spots: a small light on the water toward each other spot, which takes the boat there.
- `spots_places.py`: the lake's three spots in `../places.py` (the middle of the lake, by the island, by the wooded point).
- `patch_places_webp.py`: every place's pictures carried as WebP, which keeps the page small.
- `scale_ring.py`: the rings (rendered 16384 wide in Blender) scaled to 8192 wide, Day and Night on the same rows.

The lake's pictures from its three spots (`../lands/lake*`) and the ancient cities by Day (`../lands/<city>_day*`) were rendered in
Blender on GitHub's machines. These scripts were applied once, for build 218, and are kept here as Clavis's own.
