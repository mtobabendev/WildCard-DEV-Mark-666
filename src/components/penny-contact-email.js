export const PENNY_EMAIL = 'penny@wildcarddev.com'
export const PENNY_WEBSITE_SUBJECT = "♠ WildCard DEV | Penny, You've Got Mail!"

// Opens a draft in the visitor's mail client; never sends email automatically.
export function pennyWebsiteMailto(body = '') {
  return 'mailto:' + PENNY_EMAIL + '?subject=' + encodeURIComponent(PENNY_WEBSITE_SUBJECT)
    + (body ? '&body=' + encodeURIComponent(body) : '')
}

export function websiteContactEmail(email) {
  return typeof email === 'string' && email.trim().toLowerCase() === PENNY_EMAIL
    ? pennyWebsiteMailto()
    : 'mailto:' + email
}

export const PENNY_CONTACT_HREF = pennyWebsiteMailto()
