# ND MediaFlow v1.0.0 Store certification readiness

Status: **DRAFT — not submitted**.

## Identity

- Product: ND MediaFlow
- Store ID: `9NGRLK7KT6SM`
- Package identity: `AndyTruong.NDMediaFlow`
- Publisher: `CN=E7576A38-B2A5-46E9-9F8B-051B9019A21E`
- Publisher display name: Andy Truong
- Target package: Windows x64 MSIX, planned version `1.0.0.0`

## Package and capability checklist

- [ ] Final Store-profile MSIX built from the approved v1.0.0 source commit.
- [ ] Package identity, publisher, architecture and four-part version verified.
- [ ] Full-trust desktop entry point and `runFullTrust` restricted capability
      explained in Partner Center submission notes.
- [ ] Capability declarations reviewed against the actual package and least
      privilege confirmed.
- [ ] Bundled engines, notices and corresponding-source access verified.
- [ ] Store restrictions verified: no browser-cookie import, no Direct App
      Updater, no managed executable-engine updates, no Developer Support or
      payment assets.
- [ ] Windows native acceptance completed on the final package.
- [ ] Windows App Certification Kit and Partner Center validation completed.

Microsoft documents that restricted capabilities require submission information
and additional review, and that packaged Win32 applications using full trust
must be explained accurately. Local sideload/QA acceptance is not Store
certification.

The current Microsoft Store Policies page identifies document version 7.20,
published September 15, 2026 and effective October 22, 2026. Its content rules
also require product and listing content to be original, licensed or otherwise
lawfully used, and require an accurate age rating. The downloader therefore
needs a final review of service terms, authorized-content guidance and any
third-party media rights before submission; a disclaimer alone is not a
certification determination.

## Listing checklist

- [ ] English and Vietnamese descriptions and feature list.
- [ ] Actual Store-profile screenshots and required logo/promotional assets.
- [ ] Privacy policy URL hosted on `duongtruongdp.net`.
- [ ] Support URL and contact confirmed.
- [ ] Category, age rating, markets and pricing decisions.
- [ ] Search terms reviewed.
- [ ] GPL-3.0-only notice and third-party attribution included.
- [ ] Corresponding source and license materials available for the exact build.
- [ ] Certification notes describe downloader behavior, network destinations,
      full-trust process use and any restricted capabilities without concealment.

## Open policy/legal questions

1. Confirm with Microsoft/Partner Center whether the exact Universal Downloader
   behavior, bundled executable engines and full-trust child-process model need
   additional submission notes or restrictions.
2. Confirm the Store listing's privacy response and final policy URL after the
   implementation review for diagnostics, analytics and third-party runtime
   behavior.
3. Obtain legal review of GPL-3.0-only distribution, FFmpeg/FFprobe, yt-dlp,
   gallery-dl, bgutil-pot and other bundled notices/corresponding-source access.
4. Confirm the final package version and update path for v1.0.0.

## Official Microsoft references

- [Distribute Win32 applications through the Microsoft Store](https://learn.microsoft.com/en-us/windows/apps/distribute-through-store/how-to-distribute-your-win32-app-through-microsoft-store)
- [App capability declarations](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/app-capability-declarations)
- [Privacy policy and support info for MSIX apps](https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/msix/support-info)
- [Upload MSIX app packages](https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/msix/upload-app-packages)
- [Publish an update to an MSIX app](https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/msix/publish-update-to-your-app-on-store)
- [Microsoft Store Policies](https://learn.microsoft.com/en-us/windows/apps/publish/store-policies)
- [MSIX app certification process](https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/msix/app-certification-process)
