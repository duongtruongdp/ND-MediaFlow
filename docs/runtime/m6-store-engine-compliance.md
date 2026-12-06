# M6.0 Store engine compliance record

Status: **UNCERTAIN** — retain Bundled Only for the Microsoft Store profile.

Date reviewed: 2026-12-06 (Asia/Saigon). This is a policy assessment, not
Microsoft certification or Partner Center approval.

## Proposed architecture reviewed

The proposed design would keep the MSIX immutable, place approved engine
sidecars in writable application data, require user consent, use fixed HTTPS
origins and an authenticated ND Production Manifest, validate signatures,
hashes, size, platform and layout, and keep bundled engines as an offline
fallback. It would not permit arbitrary paths, URLs, scripts, browser
authentication, administrator privileges or Direct application updates.

## Evidence and decision

Microsoft's Store Policies require accurate disclosure of functionality and
limitations, prohibit security-compromising behavior, restrict dynamic code
that changes the product's described functionality, and allow a product to
depend on non-integrated software when that dependency is disclosed at the
beginning of the description. Those provisions make a controlled sidecar
architecture potentially defensible, but they do not explicitly approve
post-install executable engine downloads for this MSIX application. The
architecture therefore remains certification-uncertain.

The Store build continues to enforce:

- bundled engines available offline;
- managed download, install, rollback and external overrides denied in Rust;
- no Direct application updater, managed executable updates, browser cookie
  import, donation or Developer Support UI;
- existing package identity, full-trust declaration and Production Trust
  infrastructure unchanged.

M6.0A is not implemented. M6.0B proceeds independently.

## Engine-specific observations

| Engine | Current source evidence | Store concern | Decision |
|---|---|---|---|
| FFmpeg/FFprobe | Pinned Martin Riedl pair, GPL notices | Vendor build provenance, GPL obligations, pair compatibility | Bundled Only; publisher review required |
| yt-dlp | Official upstream release artifacts plus third-party notices | Network/downloader behavior and executable distribution | Bundled Only pending Partner Center clarification |
| gallery-dl | GPL source release; macOS source-build provenance | GPL/source obligations and network behavior | Bundled Only pending review |
| bgutil-pot | Official upstream release artifacts and plugin companion | Executable/plugin behavior and dependency disclosure | Bundled Only pending review |

## Official sources reviewed

- [Microsoft Store Policies](https://learn.microsoft.com/en-us/windows/apps/publish/store-policies), especially sections 10.1, 10.2, 10.2.2–10.2.4, 10.5.1 and 10.6.
- [Microsoft Store App Developer Agreement FY26 v8.10](https://cdn-dynmedia-1.microsoft.com/is/content/microsoftcorp/microsoft/store/documents/legal/ada/fy26/MS.Store.ADAv8.10.EN.US.pdf), including the Win32 application and FOSS provisions.
- [MSIX containerization overview](https://learn.microsoft.com/en-us/windows/msix/msix-containerization-overview), for immutable package files and writable app state.
- [App capability declarations](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/app-capability-declarations), including the restricted `runFullTrust` capability.
- [MSIX support information](https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/msix/support-info), for support and privacy listing requirements.

## Partner Center clarification draft (not submitted)

> Does Microsoft Store certification permit a packaged Win32/full-trust MSIX
> application to download and execute only its own approved FFmpeg, FFprobe,
> yt-dlp, gallery-dl and bgutil-pot sidecar versions into writable app data,
> when updates require user consent, fixed HTTPS origins, authenticated
> signed manifests, hash/size/platform/layout checks, no arbitrary executable
> paths or scripts, no admin privileges, no package modification, and bundled
> engines remain available offline? The application would disclose these
> dependencies and their network behavior in the Store listing. Are there
> additional certification, disclosure, signing or packaging requirements for
> this design, particularly for downloader-related executables and GPL
> components?

## Required owner decision

Keep Store Bundled Only unless Microsoft provides written clarification or
certification evidence supporting the controlled sidecar design. Do not treat a
signed manifest, local MSIX acceptance or successful Direct updates as Store
approval.
