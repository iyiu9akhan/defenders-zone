// Helpers for the Facebook / Instagram / Messenger in-app browsers, where
// cross-origin POST requests and popups are often blocked or flaky.

const IN_APP_BROWSER_REGEX =
  /FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\/|Twitter|WebView|; wv\)/i

export function isInAppBrowser(): boolean {
  if (typeof navigator === "undefined") return false
  return IN_APP_BROWSER_REGEX.test(navigator.userAgent)
}

export function isFacebookWebView(): boolean {
  if (typeof navigator === "undefined") return false
  return /FBAN|FBAV|FB_IAB/i.test(navigator.userAgent)
}

export function isInstagramWebView(): boolean {
  if (typeof navigator === "undefined") return false
  return /Instagram/i.test(navigator.userAgent)
}

export function getInAppBrowserName(): string | null {
  if (!isInAppBrowser()) return null
  if (isInstagramWebView()) return "Instagram"
  if (/Messenger/i.test(navigator.userAgent)) return "Messenger"
  if (isFacebookWebView()) return "Facebook"
  return "in-app"
}

function isAndroid(): boolean {
  return (
    typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent)
  )
}

function isIOS(): boolean {
  if (typeof navigator === "undefined") return false
  return /iPhone|iPad|iPod/i.test(navigator.userAgent)
}

// Best-effort deep link that leaves the in-app WebView for Chrome (Android)
// or Safari (iOS). Returns null when we are not inside an in-app browser or
// the platform has no known hand-off, so the UI can show guidance instead.
export function getExternalBrowserHref(url: string): string | null {
  if (!url || !/^https?:\/\//i.test(url)) return null
  if (typeof navigator === "undefined" || !isInAppBrowser()) return null

  const withoutScheme = url.replace(/^https?:\/\//i, "")

  if (isAndroid()) {
    return `intent://${withoutScheme}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url)};end`
  }

  if (isIOS()) {
    return `x-safari-https://${withoutScheme}`
  }

  return null
}
