# ND MediaFlow privacy policy draft

Status: **DRAFT — website/legal review required before publication**.

This text is based on the current source-level behavior and is not a legal
opinion. The final public URL is expected to be hosted on `duongtruongdp.net`.

## What the application does locally

ND MediaFlow processes selected images, videos and GIF timelines on the user's
device. User-selected input/output files, temporary conversion data, queue
snapshots, presets, shortcut customizations, Watch Folder settings and local
diagnostics are stored or processed locally as required by the workflow. The
application should not be described as entirely offline because some optional
workflows contact network services.

## Network-connected workflows

- The optional application update checker contacts the configured GitHub release
  metadata and opens a release asset or release page for the user's platform.
- Direct-distribution managed media-engine checks/downloads contact the
  configured HTTPS production feed, verify the signed manifest and artifact,
  and store the active/previous engine state locally. The Microsoft Store
  profile uses bundled engines and does not expose independent executable-engine
  updates.
- Universal Downloader requests go to the URL and media service selected by the
  user. The current Direct profile can optionally pass browser-cookie
  authentication to the downloader; the Microsoft Store profile disables browser
  cookie import. Downloaded media is saved to the user-selected location.

The application invokes bundled media tools such as FFmpeg, FFprobe, yt-dlp,
gallery-dl and the configured PO-token provider as part of local conversion or
downloader workflows. Their own licenses and privacy terms remain applicable.

## Information and retention

The current implementation uses local settings, queue and diagnostic state to
support the application. Users control local files, output folders, downloaded
media, settings and app data through the operating system and application
controls. Do not upload private media or credentials to support channels.

This draft does **not** make a blanket claim that no telemetry or analytics can
exist. Before publication, the owner must complete an implementation review for
analytics, crash reporting, logs and third-party SDKs and update this policy if
any are present.

## Store profile differences

The Store build excludes Developer Support/payment assets, direct application
updater behavior, browser-cookie import and managed executable-engine updates.
Microsoft Store package identity and Store-managed update behavior are separate
from Direct distribution.

## Contact and changes

Proposed website: https://duongtruongdp.net

Proposed source/support links:

- https://github.com/duongtruongdp/ND-MediaFlow
- https://duongtruongdp.net

The final policy must identify the data controller/contact, effective date,
user rights and a process for policy changes before a Store submission.
