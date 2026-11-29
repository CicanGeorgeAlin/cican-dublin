# CICAN Dublin — Founder Photo Publishing

**Status:** Photo-first browser uploader implemented on the staged feature branch. It requires a one-time GitHub App registration and installation before live uploads can work.

## Field workflow

1. Open the CICAN Photo Uploader on the Pixel 6.
2. Connect GitHub once for the current browser session.
3. Search for the existing archive building and select it.
4. Confirm that the photograph is founder-created and approved for publication.
5. Tap TAKE PHOTOGRAPH and capture the building.
6. The browser automatically creates one compact WebP image (1,280 px maximum long edge, target 55 KB, hard publication ceiling 220 KB), then uploads that single file to the repository and appends the photo manifest.
7. The public archive displays the uploaded photograph on the matching archive record after GitHub Pages deploys.

No GPS permission, coordinates, location metadata, vault passphrase, export file or manual handoff is part of this workflow. Canvas re-encoding strips EXIF metadata. The original full-resolution file is not uploaded; only the compressed WebP derivatives are published.

## One-time GitHub App setup

Create a GitHub App owned by the account that owns CicanGeorgeAlin/cican-dublin:

- Homepage URL: https://cicangeorgealin.github.io/cican-dublin/
- Enable Device Flow.
- Repository permissions: Contents — Read and write only.
- Install the app on only CicanGeorgeAlin/cican-dublin.
- Copy the app's Client ID (not the App ID and not a client secret) into the uploader's Client ID field and save it on the phone.

The app uses GitHub's Device Authorization Flow and requests the repository ID to constrain the user token to this repository. The token remains in JavaScript memory only; it is not written to localStorage, IndexedDB, the repository or a public file. A refresh or expired session requires reconnecting.

Official documentation:
- https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app
- https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps#device-flow

## Repository layout

- assets/founder-photos/{object-id}/ — one compact WebP file per photograph.
- data/founder-photos.json — versioned mapping from archive object IDs to published photographs.
- schemas/founder-photo.schema.json — manifest record contract.

Uploads write to the main branch through GitHub's Contents API. Each successful manifest update is committed to the repository and triggers the normal GitHub Pages deployment.

## Limits and safeguards

- Only existing archive entries can be selected.
- JPEG, PNG and WebP still photographs are accepted; maximum source file size is 15 MB.
- The app requires explicit confirmation that the photographer created the image and has permission to publish it.
- Each published image is capped at 220 KB, with a preferred target of 55 KB. The same compact image is used in the archive gallery and detail view to avoid storing duplicate derivatives. Actual dimensions and byte size are recorded.
- The full-size original is not retained by the website. Keep a separate copy on the phone if archival preservation is required.
- Do not photograph private property interiors, people, restricted locations or anything where publication would violate access rules or privacy.
- The GitHub App client ID is public configuration. Never paste a client secret or personal access token into the page.

## Verification

Automated tests check the no-GPS contract, WebP generation, direct repository upload calls, rights confirmation and public archive rendering. A real Pixel 6 camera test and first authorised upload are required before the workflow can be called production-verified.
