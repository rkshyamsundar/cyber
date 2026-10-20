const DANGEROUS_APK = {
  mode: 'apk',
  app: {
    name: 'Super Flashlight (sample)',
    package_name: 'com.example.superflashlight',
    developer: 'Unknown sample publisher',
    source: 'upload',
  },
  verdict: 'dangerous',
  score: 95,
  summary:
    'Sample result: this file asks for SMS, accessibility and screen-overlay access that a flashlight does not need, and its package name does not match the sample official listing.',
  reasons: [
    {
      code: 'PACKAGE_MISMATCH',
      label: 'Package name does not match the official app',
      detail: 'The sample official package is com.example.flashlight, not the detected package.',
    },
    {
      code: 'SIGNER_MISMATCH',
      label: 'Signer does not match the sample official certificate',
      detail: 'A different signer usually means the APK was rebuilt or repackaged.',
    },
    {
      code: 'DANGEROUS_PERMISSIONS',
      label: 'Requests access a flashlight does not need',
      detail: 'SMS, accessibility and overlay access can expose codes and control other apps.',
    },
  ],
  permissions: [
    { id: 'READ_SMS', level: 'high' },
    { id: 'BIND_ACCESSIBILITY_SERVICE', level: 'high' },
    { id: 'SYSTEM_ALERT_WINDOW', level: 'high' },
  ],
  checks: [
    {
      id: 'package_match',
      label: 'Package name',
      status: 'fail',
      detail: 'Detected com.example.superflashlight; sample official package is com.example.flashlight.',
    },
    {
      id: 'signer_match',
      label: 'Signer certificate',
      status: 'fail',
      detail: 'The sample signers are different.',
    },
    {
      id: 'permissions',
      label: 'Permissions',
      status: 'fail',
      detail: 'Asks for SMS, accessibility and screen-overlay access.',
    },
    {
      id: 'hash',
      label: 'Hash lookup',
      status: 'unknown',
      detail: 'Not in the sample hash list. That is not proof of safety.',
    },
    {
      id: 'source',
      label: 'Install source',
      status: 'warn',
      detail: 'An uploaded APK has no store review or install history.',
    },
  ],
  fake_app: {
    status: 'mismatch',
    expected_package: 'com.example.flashlight',
    detected_package: 'com.example.superflashlight',
    expected_signer_sha256: 'demo-official-signer',
    detected_signer_sha256: 'demo-unrecognised-signer',
    reason:
      'The package name and sample signer do not match the official listing. Treat this as a different app.',
  },
  hashes: {
    sha256: 'demo-apk-sha256',
    known_malware: null,
    status: 'unknown',
    source: 'sample-db',
  },
  degraded: false,
  needs_verification: true,
  sample_data: true,
}

const SUSPICIOUS_APK = {
  mode: 'apk',
  app: {
    name: 'Unknown Utility (sample)',
    package_name: 'com.example.unknownutility',
    developer: null,
    source: 'upload',
  },
  verdict: 'suspicious',
  score: 45,
  summary:
    'Sample result: this file is not in the sample catalogue. We cannot match its package or signer, so treat it as unverified.',
  reasons: [
    {
      code: 'UNVERIFIED_APP',
      label: 'No matching official listing',
      detail: 'The package and signer could not be matched in the sample catalogue.',
    },
    {
      code: 'UNKNOWN_HASH',
      label: 'Hash is not in the sample list',
      detail: 'An unknown hash does not prove the file is malicious, but it means it is not verified.',
    },
  ],
  permissions: [
    { id: 'READ_CONTACTS', level: 'medium' },
    { id: 'CAMERA', level: 'medium' },
  ],
  checks: [
    {
      id: 'package_match',
      label: 'Package name',
      status: 'unknown',
      detail: 'No official package to compare with in the sample catalogue.',
    },
    {
      id: 'signer_match',
      label: 'Signer certificate',
      status: 'unknown',
      detail: 'No sample signer to compare with.',
    },
    {
      id: 'permissions',
      label: 'Permissions',
      status: 'warn',
      detail: 'Asks for contacts and camera access.',
    },
    {
      id: 'hash',
      label: 'Hash lookup',
      status: 'unknown',
      detail: 'Not in the sample hash list. That is not proof of safety.',
    },
    {
      id: 'source',
      label: 'Install source',
      status: 'warn',
      detail: 'An uploaded APK has no store review or install history.',
    },
  ],
  fake_app: {
    status: 'unverified',
    expected_package: null,
    detected_package: 'com.example.unknownutility',
    expected_signer_sha256: null,
    detected_signer_sha256: null,
    reason: 'No official sample listing matched this package.',
  },
  hashes: {
    sha256: 'demo-unknown-apk-sha256',
    known_malware: null,
    status: 'unknown',
    source: 'sample-db',
  },
  degraded: false,
  needs_verification: true,
  sample_data: true,
}

const CLEAN_APK = {
  mode: 'apk',
  app: {
    name: 'Official Flashlight (sample)',
    package_name: 'com.example.flashlight',
    developer: 'Sample Official Developer',
    source: 'upload',
  },
  verdict: 'safe',
  score: 10,
  summary:
    'Sample result: no obvious issues in this demo file. It still needs a live store and malware check before you trust it.',
  reasons: [
    {
      code: 'SAMPLE_MATCH',
      label: 'Matches the sample official listing',
      detail: 'The package name and sample signer match the demo catalogue entry.',
    },
  ],
  permissions: [],
  checks: [
    {
      id: 'package_match',
      label: 'Package name',
      status: 'pass',
      detail: 'Matches the sample official package.',
    },
    {
      id: 'signer_match',
      label: 'Signer certificate',
      status: 'pass',
      detail: 'Matches the sample official signer.',
    },
    {
      id: 'permissions',
      label: 'Permissions',
      status: 'pass',
      detail: 'No high or medium permissions were found in this sample.',
    },
    {
      id: 'hash',
      label: 'Hash lookup',
      status: 'pass',
      detail: 'Matches the sample clean list. This is not a live malware scan.',
    },
    {
      id: 'source',
      label: 'Install source',
      status: 'warn',
      detail: 'An uploaded APK has no store review or install history.',
    },
  ],
  fake_app: {
    status: 'match',
    expected_package: 'com.example.flashlight',
    detected_package: 'com.example.flashlight',
    expected_signer_sha256: 'demo-official-signer',
    detected_signer_sha256: 'demo-official-signer',
    reason: 'The package name and sample signer match the demo official listing.',
  },
  hashes: {
    sha256: 'demo-clean-apk-sha256',
    known_malware: false,
    status: 'known_clean',
    source: 'sample-db',
  },
  degraded: false,
  needs_verification: true,
  sample_data: true,
}

const OFFICIAL_LOOKUP = {
  ...CLEAN_APK,
  mode: 'lookup',
  app: {
    ...CLEAN_APK.app,
    name: 'Super Flashlight (sample official)',
    source: 'catalog',
  },
  summary:
    'Sample official listing. Compare the package name and signer on your phone before trusting an installed copy.',
  reasons: [
    {
      code: 'SAMPLE_OFFICIAL_LISTING',
      label: 'Found in the sample official list',
      detail: 'A name or package lookup cannot inspect the copy installed on your phone.',
    },
  ],
  checks: [
    {
      id: 'package_match',
      label: 'Official package',
      status: 'unknown',
      detail: 'Compare this package name with the app installed on your phone.',
    },
    {
      id: 'signer_match',
      label: 'Official signer',
      status: 'unknown',
      detail: 'A listing lookup cannot read the signer on your phone.',
    },
    {
      id: 'permissions',
      label: 'Official permissions',
      status: 'pass',
      detail: 'The sample listing does not request high or medium permissions.',
    },
    {
      id: 'hash',
      label: 'Hash lookup',
      status: 'unknown',
      detail: 'Upload the APK to hash a file you already have.',
    },
    {
      id: 'source',
      label: 'Listing source',
      status: 'pass',
      detail: 'Matches the sample official catalogue.',
    },
  ],
  fake_app: {
    status: 'unverified',
    expected_package: 'com.example.flashlight',
    detected_package: null,
    expected_signer_sha256: 'demo-official-signer',
    detected_signer_sha256: null,
    reason:
      'A lookup cannot inspect the copy installed on your phone. Compare the package name and signer in system settings.',
  },
  hashes: null,
}

const DANGEROUS_LOOKUP = {
  ...DANGEROUS_APK,
  mode: 'lookup',
  app: {
    ...DANGEROUS_APK.app,
    name: 'Super Flashlight (lookalike sample)',
    source: 'catalog',
  },
  summary:
    'Sample result: this package is not the official sample app. A lookalike name or package can be used to distribute a repackaged APK.',
  score: 80,
  hashes: null,
  checks: DANGEROUS_APK.checks.map((check) =>
    check.id === 'hash'
      ? {
          ...check,
          detail: 'Upload the APK to hash a file you already have.',
        }
      : check,
  ),
  fake_app: {
    ...DANGEROUS_APK.fake_app,
    detected_signer_sha256: null,
    reason:
      'The package name does not match the official sample listing. A lookup cannot read the signer on your phone.',
  },
}

export function mockScanApk(file) {
  const name = String(file?.name || '').toLowerCase()
  if (name.includes('clean') || name.includes('official')) return CLEAN_APK
  if (name.includes('unknown') || name.includes('suspect')) return SUSPICIOUS_APK
  return DANGEROUS_APK
}

export function mockLookupApp(query) {
  const value = String(query || '').trim().toLowerCase()
  if (
    value === 'com.example.superflashlight' ||
    value.includes('fake') ||
    value.includes('lookalike')
  ) {
    return DANGEROUS_LOOKUP
  }
  if (
    value === 'com.example.flashlight' ||
    value.includes('super flashlight') ||
    value.includes('official flashlight')
  ) {
    return OFFICIAL_LOOKUP
  }
  return null
}
