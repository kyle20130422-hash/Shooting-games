# ODYSSEY 2.8.0 — MECHANISED FRONTIER

- SCOUT buggy: 420 HP, W/S throttle and reverse, A/D steering, Shift boost, mouse aim, mounted cannon, E dismount.
- Veyrian skimmer: 360 HP, joins from wave three, orbits player combat target and attacks with LOS-gated energy bolts.
- MK-IV fixed turret: 500 HP, E to mount/dismount, mouse aim, mounted heavy beam.
- Sliding blast door: paired dynamic AABBs; doorway occupancy check before closing; inactive panels removed from broadphase, LOS, tactical nodes and hitscan blockers.
- Cargo lift: moving platform with a synchronized collider and rider carry.
- All five maps generate facilities and vehicles; map switch removes stale turret colliders and rebuilds the shared 8m collision grid.

Performance uses shared vehicle geometries/materials, no vehicle real-time shadows or extra point lights. PvP remains a future online feature. Windows real-time vehicle handling/FPS still needs device acceptance.
