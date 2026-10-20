export const MAX_APK_BYTES = 50 * 1024 * 1024

const BUNDLE_EXTENSIONS = ['.xapk', '.apks', '.apkm', '.aab', '.zip']
const APK_TYPES = new Set([
  'application/vnd.android.package-archive',
  'application/octet-stream',
  'application/zip',
  'application/x-zip-compressed',
])

export function validateApkFile(file) {
  if (!file) return 'Choose a single .apk file.'
  const name = String(file.name || '').toLowerCase()
  if (BUNDLE_EXTENSIONS.some((extension) => name.endsWith(extension))) {
    return 'Only single .apk files are supported. XAPK and split APK bundles must be installed on the phone first.'
  }
  if (!name.endsWith('.apk')) {
    return 'Only single .apk files are supported. Choose an .apk file.'
  }
  if (file.type && !APK_TYPES.has(file.type)) {
    return 'That file does not look like an Android APK. Choose a .apk file.'
  }
  if (!Number.isFinite(file.size) || file.size <= 0) {
    return 'That file is empty. Choose a different APK.'
  }
  if (file.size > MAX_APK_BYTES) {
    return 'That APK is over 50 MB. Please choose a smaller file.'
  }
  return ''
}

export function formatFileSize(bytes) {
  const size = Number(bytes) || 0
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / (1024 * 1024)).toFixed(1)} MB`
}
