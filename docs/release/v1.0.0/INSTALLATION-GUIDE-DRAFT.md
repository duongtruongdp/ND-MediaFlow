# ND MediaFlow v1.0.0 — Installation Guide Candidate

> **DRAFT — not the final v1.0.0 guide.** The v1.0.0 release, signing status,
> Store submission and final download URLs remain pending owner approval.

This candidate follows the established bilingual four-page structure. English
appears first, followed by Vietnamese. The existing generator accepts the
v1.0.0 product identity and creates the PDF candidate in an isolated
environment using pinned packaging dependencies. The generated PDF remains a
release-candidate artifact until owner approval.

## Page 1 of 4 — What to download / Tải gì

### English

ND MediaFlow is a free and open-source media workflow toolkit for creators. It
supports image conversion, video conversion, Video to GIF, Watch Folder, Grab
Stills and Universal Downloader on macOS and Windows.

For the currently published release, use the official
[ND Image Converter v0.9.2 release](https://github.com/duongtruongdp/ND-MediaFlow/releases/tag/v0.9.2)
and verify `SHA256SUMS` before opening an installer. The future product name is
ND MediaFlow v1.0.0; it is not publicly available yet.

For v1.0.0, choose the package matching the machine:

- macOS Apple Silicon: DMG or ZIP.
- macOS Intel: DMG or ZIP.
- Windows x64 Direct: EXE installer or ZIP distribution.
- Windows x64 Store: Microsoft Store package only after Store publication.

The final v1.0.0 links, checksums and signing status will be inserted after the
release candidate is approved. Do not use guessed or mutable download URLs.

### Tiếng Việt

ND MediaFlow là bộ công cụ media miễn phí và mã nguồn mở cho người sáng tạo.
Ứng dụng hỗ trợ chuyển đổi ảnh, chuyển đổi video, Video to GIF, Watch Folder,
Grab Stills và Universal Downloader trên macOS và Windows.

Với bản đang được công bố, hãy dùng
[ND Image Converter v0.9.2](https://github.com/duongtruongdp/ND-MediaFlow/releases/tag/v0.9.2)
chính thức và kiểm tra `SHA256SUMS` trước khi mở installer. Tên sản phẩm dự
kiến là ND MediaFlow v1.0.0; bản này chưa được phát hành công khai.

## Page 2 of 4 — macOS / macOS

### English

1. Download only from the official GitHub release page and verify the full
   SHA-256 value in `SHA256SUMS`.
2. Choose Apple Silicon or Intel. Open the DMG and drag the application to
   `/Applications`, or use the ZIP distribution as documented by the release.
3. The v1.0.0 plan does not claim Developer ID signing or Apple notarization.
   If Gatekeeper presents a warning after checksum verification, use Finder's
   **Open** action or the supported **System Settings → Privacy & Security →
   Open Anyway** approval flow when appropriate.
4. Do not disable Gatekeeper globally and do not remove quarantine attributes
   automatically.

GitHub DMG/ZIP distribution for Apple Silicon and Intel is the v1.0.0 path.
Homebrew remains an optional third-party tap distribution and must reference
the exact approved release assets. It does not provide Apple notarization.

### Tiếng Việt

1. Chỉ tải từ trang GitHub Release chính thức và kiểm tra đầy đủ SHA-256 trong
   `SHA256SUMS`.
2. Chọn Apple Silicon hoặc Intel. Mở DMG rồi kéo ứng dụng vào `/Applications`,
   hoặc dùng ZIP theo hướng dẫn của release.
3. Kế hoạch v1.0.0 không tuyên bố có Developer ID hay notarization của Apple.
   Sau khi kiểm tra checksum, nếu Gatekeeper cảnh báo, dùng **Open** trong
   Finder hoặc luồng phê duyệt **System Settings → Privacy & Security → Open
   Anyway** được macOS hỗ trợ khi phù hợp.
4. Không tắt Gatekeeper toàn hệ thống và không tự động xóa quarantine.

Phân phối DMG/ZIP qua GitHub cho Apple Silicon và Intel là hướng v1.0.0.
Homebrew vẫn là tap bên thứ ba tùy chọn, phải trỏ đến đúng asset đã được duyệt
và không cung cấp notarization của Apple.

## Page 3 of 4 — Windows / Windows

### English

For Direct distribution, verify the Windows x64 installer checksum, run the
installer and review any SmartScreen warning before continuing. Do not disable
SmartScreen globally. The application includes its approved media engines; do
not install unrelated FFmpeg, yt-dlp or Python packages just to use the app.

The Microsoft Store profile is a separate distribution. It uses Store-managed
application updates, bundled media engines, no browser-cookie import, no Direct
App Updater and no Developer Support/payment assets. Local unsigned QA MSIX
acceptance is not Store certification. The Store package and listing must be
approved through Partner Center before public installation instructions are
published.

### Tiếng Việt

Với bản Direct, hãy kiểm tra checksum của installer Windows x64, chạy installer
và đọc cảnh báo SmartScreen trước khi tiếp tục. Không tắt SmartScreen toàn hệ
thống. Ứng dụng đã có các media engine được duyệt; không cần cài FFmpeg,
yt-dlp hoặc Python riêng để sử dụng.

Bản Microsoft Store là kênh phân phối riêng. Bản này dùng cập nhật ứng dụng do
Store quản lý, media engine được đóng gói, không import cookie trình duyệt,
không có Direct App Updater và không có Developer Support/payment assets. Việc
QA MSIX unsigned cục bộ không đồng nghĩa với chứng nhận của Store. Chỉ công bố
hướng dẫn Store sau khi Partner Center duyệt package và listing.

## Page 4 of 4 — Troubleshooting and migration / Khắc phục và chuyển đổi

### English

- Keep the original downloaded installer and checksum file until installation
  succeeds.
- If a security warning appears, verify the official URL, filename, checksum
  and publisher information before deciding whether to continue.
- Existing ND Image Converter users should install the approved ND MediaFlow
  build using the documented upgrade path. Technical identifiers, application
  data paths, settings, queue snapshots and shortcut storage are preserved for
  compatibility; do not delete those directories as part of migration.
- Conversion remains local. Downloader requests, optional application-update
  checks and Direct media-engine checks contact their configured services only
  when the relevant workflow is used.
- Support and source: [duongtruongdp.net](https://duongtruongdp.net) and
  [GitHub](https://github.com/duongtruongdp/ND-MediaFlow). Final support and
  privacy URLs must be confirmed before publication.

### Tiếng Việt

- Giữ installer và file checksum gốc cho đến khi cài đặt hoàn tất.
- Khi có cảnh báo bảo mật, hãy kiểm tra URL chính thức, tên file, checksum và
  thông tin publisher trước khi quyết định tiếp tục.
- Người dùng ND Image Converter hiện tại nên cài bản ND MediaFlow đã được duyệt
  theo hướng dẫn nâng cấp. Identifier kỹ thuật, đường dẫn dữ liệu, settings,
  queue snapshot và dữ liệu phím tắt được giữ để tương thích; không xóa các thư
  mục đó khi chuyển đổi.
- Chuyển đổi chạy cục bộ. Downloader, kiểm tra app update tùy chọn và kiểm tra
  media engine Direct chỉ liên hệ dịch vụ tương ứng khi workflow được sử dụng.
- Hỗ trợ và mã nguồn: [duongtruongdp.net](https://duongtruongdp.net) và
  [GitHub](https://github.com/duongtruongdp/ND-MediaFlow). Cần xác nhận URL
  hỗ trợ và privacy trước khi công bố.

## Finalization checklist

- [ ] Approved v1.0.0 version and package inputs.
- [ ] Final Apple Silicon and Intel DMG/ZIP checksums.
- [ ] Final Windows Direct and Store distribution instructions.
- [ ] Confirmed signing/notarization wording; no unsupported claims.
- [x] Rendered four-page bilingual PDF checked visually for the local candidate.
- [ ] Owner acceptance recorded before release publication.
