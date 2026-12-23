// Support contact shown in the bottom bar. Set both in .env.local (or the hosting
// environment). A value that is not set is hidden rather than shown as a placeholder.
export const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() ?? "";
export const SUPPORT_PHONE = process.env.NEXT_PUBLIC_SUPPORT_PHONE?.trim() ?? "";
