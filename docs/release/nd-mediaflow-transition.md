# ND MediaFlow transition and Store packaging

ND MediaFlow is the new user-facing name for ND Image Converter. The existing
technical identifiers remain unchanged for upgrade and data compatibility:

- Tauri identifier: `com.nd.imageconverter`
- Rust crate and executable identifiers: `nd-image-converter`
- Settings, queue, shortcut, and managed-engine storage keys
- Homebrew token: `nd-image-converter`
- Existing v0.9.2 release URLs and historical documentation

The display name is changed in the active Tauri configuration and frontend.
Historical v0.9.2 release notes, installation guides, artifact names, and
evidence remain unchanged.

## Repository rename record

The in-place GitHub rename to `duongtruongdp/ND-MediaFlow` is complete. Active
updater endpoints, capability URL allowlists, README links, draft installation
and Store materials, and the Homebrew URL generator now use the canonical
repository name. The local directory remains unchanged.

Historical v0.9.2 records and published asset names remain unchanged. The
separate `ND-ImgConverter-Engine-Feed` repository, Production Trust endpoints,
manifest identities and the existing Homebrew tap were not renamed or
modified. The website and tap still require a separately authorized publication
update after final v1.0.0 assets and checksums exist.

## Store packaging identity

The prepared MSIX template uses the owner-supplied Partner Center identity:

- Package identity: `AndyTruong.NDMediaFlow`
- Publisher: `CN=E7576A38-B2A5-46E9-9F8B-051B9019A21E`
- Publisher display name: `Andy Truong`
- Expected package family name: `AndyTruong.NDMediaFlow_cqqq3s83b7hy4`
- Architecture: x64

The package version and minimum Windows version remain explicit workflow inputs.
No Store submission, signing certificate, or Partner Center operation is
performed by the local packaging preparation.

## M6 naming and macOS v1.0.0 direction

M6 is **macOS Distribution Readiness**, not a signing-only milestone. The
v1.0.0 macOS distribution plan remains GitHub Releases for Apple Silicon and
Intel DMG/ZIP packages, with the existing Homebrew distribution retained subject
to installation and bundle-integrity verification. Developer ID signing, Apple
notarization and Mac App Store distribution are deferred and are not v1.0.0
release blockers. M6 still covers bundle and code-signature integrity, native
installation/launch, upgrade compatibility from ND Image Converter, SHA-256
verification, Homebrew compatibility and accurate bilingual Gatekeeper
instructions. No security feature should be bypassed to install an unsigned
candidate.

## M5.4C-R9 Image workspace restoration

The historical Watermark & Metadata controls were restored after an accidental
merge-conflict regression. Text and logo watermark settings are persisted and
forwarded through the typed batch-conversion contract. Watermark processing
errors now fail the affected conversion job instead of silently producing an
unwatermarked result.

When Strip Metadata is enabled, the active image pipeline explicitly
sanitizes JPEG EXIF/XMP/IPTC/comment segments, PNG descriptive metadata chunks
and WebP EXIF/XMP chunks. ICC profile chunks are preserved by the sanitizer.
Metadata preservation when stripping is disabled remains format-dependent: the
R12 adds an explicit source-container copy path for the supported JPEG, PNG and
WebP carriers. JPEG EXIF/XMP/IPTC, PNG EXIF/XMP/IPTC profile chunks, and WebP
EXIF/XMP are preserved when the source and destination container support them;
WebP has no portable IPTC carrier in this path. The application still makes no
universal EXIF/XMP/IPTC preservation claim. Transformation-dependent EXIF
orientation and dimensions are normalized before copied metadata is written.
ICC profiles are handled independently: valid source ICC data is preserved for
Preserve Source, and transformed pixels receive the corresponding output ICC
profile for JPEG, PNG and WebP.

### R10 Color Management handoff

R10 corrected the hardcoded `sRGB` payload and added a compact `Preserve Source`
/ `sRGB` selector while retaining `sRGB` as the compatible default. The decoder
now supplies embedded ICC bytes to LittleCMS, applies EXIF orientation before
pixel processing, rejects invalid profiles at the transform boundary, and
reports `Embedded ICC`, `Embedded ICC (unrecognized)`, or
`Untagged (assumed sRGB)` rather than presenting a fixed profile claim. JPEG,
PNG and WebP outputs receive the profile that describes their resulting pixels.
Display P3 and Adobe RGB remain backend-only options until independently
verified and exposed in the UI. The application does not claim professional-
grade color accuracy.

The Little CMS dependency is configured with its supported vendored `static`
feature for future distribution builds, so new packages do not require an
end-user Homebrew or developer-tool installation. The existing R9 candidate
predates this linkage correction and remains preserved as historical QA
evidence; its native linkage is not used as R10 packaging evidence.

### Verified format support matrix

| Output | Strip Metadata enabled | Strip Metadata disabled | ICC behavior |
|---|---|---|---|
| JPEG | EXIF/XMP/IPTC/comments removed | EXIF/GPS/XMP/IPTC copied for supported source-carrier data | ICC preserved/transformed |
| PNG | tEXt/zTXt/iTXt/eXIf/tIME removed | EXIF/XMP and supported IPTC profile chunk copied | ICC preserved/transformed |
| WebP | EXIF/XMP removed | EXIF/XMP copied; IPTC unsupported by the WebP carrier path | ICC preserved/transformed |
| Other supported formats | Encoder-dependent metadata output | No universal preservation claim | No portable ICC carrier asserted |

### M5.4C-R10 marketing handoff
The future v1.0.0 capture plan remains native-capture-only. Owner-provided
photography is located at `/Users/NDMacbook/Desktop/Images`; existing
development video fixtures remain the video source; and the downloader demo is
the owner-supplied YouTube reference. No media is downloaded or copied during
R10. Future public captures must remove personal paths, private metadata and
unauthorized third-party content.

### R11 closure evidence

The accepted ARM64 R10 candidate remains preserved at the external QA path
with executable SHA-256
`c003f75d36f1358b899d8b9ded29ae08fa9d9605d5be14163bcbafa84e522dda`.
The owner accepted the refined Image workspace UI 10/10, including the
Watermark & Metadata panel, sliders, position grid, Text/Logo modes,
color-space controls, Light/Dark themes and EN/VI localization. The Image
workspace is frozen pending release-blocking defects only.

A separate R11 QA copy was ad-hoc signed after the linker-signed executable
was found to have no outer application resource seal. Nested engine binaries
were verified individually before signing the main executable and outer app
bundle. The corrected QA copy passes
`codesign --verify --deep --strict --verbose=4`; this is integrity evidence
only and does not provide Developer ID trust, notarization or Gatekeeper
distribution approval.

The resolved Little CMS crates are `lcms2` 6.1.1 and `lcms2-sys` 4.0.7,
both MIT-licensed; the vendored native library includes its own
`vendor/LICENSE`. The corresponding MIT/Little CMS notices must remain in the
final distribution license inventory.

Earlier R11 notes recorded a temporary gap in independent EXIF/GPS/XMP/IPTC
fixture tooling. The later R12 acceptance record supersedes that open item:
JPEG, PNG and WebP metadata behavior was verified with independent inspection,
all eight EXIF orientations passed with Strip Metadata both on and off, ICC
and alpha behavior passed, and the accepted ARM64 candidate was verified.
The bounded ICC comparison remains screening evidence, not professional color
certification.

## G5.7 and G5.8 acceptance record

G5.7 is recorded from owner-confirmed Windows evidence: Direct functional
acceptance 14/14, Store functional acceptance 18/18, R4 MSIX acceptance 11/11,
and Direct/Store coexistence 6/6. The R4 installer checkpoint is
`5a250617a2f2a5193983746fb607cf34d4286d6a`.

G5.8 macOS acceptance is owner-confirmed 10/10 using the ARM64 QA candidate at
`/Volumes/ND-Development/02-BuildCache/QA/nd-mediaflow-g5.8/ND MediaFlow.app`
with executable SHA-256
`b5a65dba9e6172edbcb5216929c9340d554afb23fc8706c556388ef987293f34`.
It covered terminal completion, concurrent batches, metadata and ICC
processing, mixed success/failure, cancellation, Clear All, subsequent-batch
behavior, and Light/Dark plus EN/VI consistency.

The original intermittent Windows stuck-Processing case was not reproduced;
G5.8 Windows native lifecycle verification remains pending. The G5.8 debug
bundle did not pass strict signature verification, and Windows Start Menu
currently exposes one ND MediaFlow entry despite independently verified Direct
and Store installations. These are limitations, not resolved claims.

## M5.6 release-preparation record

The public product direction is ND MediaFlow v1.0.0. Current v1.0.0 README,
installation-guide, marketing, Store-listing, privacy and support materials
remain drafts until final candidates, URLs and owner review are complete.
Historical v0.9.2 records and assets remain preserved. M6 is named
**macOS Distribution Readiness** and remains responsible for unsigned/verified
DMG and ZIP distribution, bundle integrity, native installation, Homebrew
compatibility, SHA-256 verification and accurate Gatekeeper guidance; this
does not claim Developer ID signing, notarization or Apple certification.

### Start Menu finding

The Store manifest previously used `AppListEntry="none"`, a concrete source
explanation for the reported missing Start Menu entry. It is now set to
`default`; package identity `AndyTruong.NDMediaFlow`, application ID
`NDMediaFlow`, executable identifiers and Direct installation behavior are
unchanged. Native Windows registration and coexistence must still be verified
on the next QA round.
