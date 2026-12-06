# ND MediaFlow v1.0.0 marketing workspace

Status: **DRAFT — native capture and owner review required**.

G5.7 Windows acceptance and G5.8 macOS acceptance are recorded in the
transition documentation. This workspace remains an inventory and review
handoff only; it does not promote the accepted QA candidate to a v1.0.0
release asset.

This workspace is separate from the preserved `Marketing/v0.9.2` historical
assets. It contains capture inventories and review rules, not fabricated
screenshots or generated UI mockups.

## Direct-distribution set

The target is 16 actual captures: eight Light and eight Dark, using the
accepted macOS ARM64 candidate without rebuilding:

`/Volumes/ND-Development/02-BuildCache/QA/nd-mediaflow-r5/ND MediaFlow.app`

Accepted executable SHA-256:
`00c79a2ed0b3d28abd8a7350fbbc65444135984b829a516170e3be29b3bf9e4c`

See [`screenshot-inventory.md`](screenshot-inventory.md) for the exact set.
The current v0.9.2 captures remain reference/history and are not silently
relabelled as v1.0.0 assets.

## R10 capture handoff

Final capture remains deferred until the v1.0.0 release candidates are ready.
Use isolated demo copies and keep original owner media read-only:

- Photography source: `/Users/NDMacbook/Desktop/Images`.
- Video source: existing ND MediaFlow development fixtures.
- Downloader reference: the owner-supplied YouTube demo URL recorded in the
  R10 transition handoff.

Do not download the video or create final marketing assets during R10. Remove
private metadata and personal paths from any future public capture.

## Capture rules

- Use the actual packaged application and representative, non-personal media.
- Keep the 2100 × 1400 convention where the native capture path supports it.
- Capture matching Light/Dark states with the same content and layout.
- Exclude personal paths, private media, unfinished jobs, errors and unrelated
  desktop windows.
- Do not display Direct-only Update Center, managed-engine updates, browser
  cookie import or Developer Support in Store screenshots.
- Record application version and candidate checksum with the final evidence.
