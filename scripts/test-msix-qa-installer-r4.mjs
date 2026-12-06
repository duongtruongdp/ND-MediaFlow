import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const script = fs.readFileSync(path.join(repoRoot, 'scripts', 'install-msix-qa.ps1'), 'utf8');

test('R4 separates signing and public-certificate requirements', () => {
  assert.match(script, /\[bool\] \$RequirePrivateKey = \$true/);
  assert.match(script, /if \(\$RequirePrivateKey -and -not \$hasPrivateKey\)/);
  assert.match(script, /Get-CodeSigningCertificateAssessment \$certificate \$Publisher \$true/);
  assert.match(script, /Get-CodeSigningCertificateAssessment \$publicCertificate \$Publisher \$false/);
  assert.match(script, /A public certificate is not required to have a private key/);
});

test('R4 preserves exact publisher, thumbprint, validity, key usage and EKU checks', () => {
  assert.match(script, /\$Certificate\.Subject -eq \$Publisher/);
  assert.match(script, /\$assessment\.Thumbprint -ne \$expectedThumbprint/);
  assert.match(script, /outside validity period/);
  assert.match(script, /Digital Signature key usage missing/);
  assert.match(script, /Code Signing EKU missing/);
  assert.match(script, /Get-AuthenticodeSignature -FilePath \$PackagePath/);
});

test('R4 makes existing-package replacement explicit and scoped', () => {
  assert.match(script, /\[string\] \$ExistingPackageFullName/);
  assert.match(script, /\[switch\] \$ApproveExistingPackageReplacement/);
  assert.match(script, /Type REPLACE to uninstall only the displayed existing package/);
  assert.match(script, /Existing package is not proven session-owned/);
  assert.match(script, /Remove-AppxPackage -Package \$selectedExisting\.PackageFullName/);
  assert.match(script, /The Direct installation is not affected/);
});

test('R4 supports safe resume lifecycle recording', () => {
  for (const stage of [
    'PackageValidated',
    'Signed',
    'TrustImported',
    'TrustVerified',
    'SignatureVerified',
    'ReplacementApproved',
    'ExistingPackageRemoved',
    'Installed',
  ]) {
    assert.match(script, new RegExp(`'${stage}'`));
  }
  assert.match(script, /SignedPackageSha256/);
  assert.match(script, /ExistingPackageWasPreexisting/);
  assert.match(script, /ExistingPackageRemoved/);
});

test('R4 cleanup never broad-removes packages or pre-existing trust', () => {
  assert.match(script, /Session package: none recorded; no package removal will be attempted/);
  assert.match(script, /Where-Object \{ \$_\.PackageFullName -eq \$state\.PackageFullName \}/);
  assert.match(script, /if \(\$state\.TrustAdded -and \$state\.CertificateThumbprint\)/);
  assert.match(script, /No session-created trust entry was present/);
  assert.doesNotMatch(script, /TrustedRootCertificationAuthorities/);
});

test('R4 keeps concise default output with opt-in certificate diagnostics', () => {
  assert.match(script, /\[switch\] \$VerboseDiagnostics/);
  assert.match(script, /if \(\$VerboseDiagnostics\) \{ Write-CertificateAssessment \$assessment \}/);
  assert.match(script, /Use -VerboseDiagnostics for full certificate details/);
});

test('R4 remains compatible with zero-argument artifact-directory invocation', () => {
  assert.match(script, /Get-ChildItem -LiteralPath \$Root -Filter '\*\.msix' -File/);
  assert.match(script, /SHA256SUMS was not found beside/);
  assert.match(script, /Expected exactly one SHA256SUMS entry/);
});
