function toBool(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback
  return value === 'true'
}

export function getFlags() {
  return {
    hindi: toBool(import.meta.env.VITE_FF_HINDI, false),
    qr: toBool(import.meta.env.VITE_FF_QR, false),
    history: toBool(import.meta.env.VITE_FF_HISTORY, true),
  }
}
