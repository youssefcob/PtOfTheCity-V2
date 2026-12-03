/**
 * Creates a URL-friendly slug from a string
 * @param title - The string to convert to a slug
 * @returns A URL-friendly slug
 */
export const createSlug = (title: string): string => {
    // return title.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
    return title.toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "") // remove apostrophes and special chars
        .trim()
        .replace(/\s+/g, "-");
};

/**
 * Creates a URL-friendly slug from a string with custom separator
 * @param title - The string to convert to a slug
 * @param separator - The separator to use (default: '-')
 * @returns A URL-friendly slug
 */
export const createSlugWithSeparator = (title: string, separator: string = '-'): string => {
    return title;
    return title.toLowerCase().replace(/[^a-z0-9]/g, separator).replace(new RegExp(`${separator}+`, 'g'), separator).replace(new RegExp(`^${separator}|${separator}$`, 'g'), '');
};

/**
 * Strips HTML tags and collapses whitespace. Used to seed EditableText
 * defaults from API fields that store rich HTML (e.g. clinic.header / summary),
 * since EditableText edits plain text only.
 */
export const stripHtml = (html: string | null | undefined): string => {
    if (!html) return '';
    return html
        .replace(/<[^>]*>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&#39;|&rsquo;|&lsquo;/g, "'")
        .replace(/&quot;|&ldquo;|&rdquo;/g, '"')
        .replace(/\s+/g, ' ')
        .trim();
};

/**
 * Formats a US phone number as "(718) 648-0888", whatever format it arrives in
 * ("+1 718-648-0888", "17186480888", "718.648.0888"...). Anything that isn't a
 * 10-digit US number (optionally prefixed with 1) is returned unchanged.
 */
export const formatPhone = (phone: string | null | undefined): string => {
    if (!phone) return '';
    let digits = phone.replace(/\D/g, '');
    if (digits.length === 11 && digits.startsWith('1')) digits = digits.slice(1);
    if (digits.length !== 10) return phone;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
};

/** tel: href for a phone number in any format: "tel:+17186480888". */
export const phoneHref = (phone: string | null | undefined): string => {
    let digits = (phone || '').replace(/\D/g, '');
    if (digits.length === 10) digits = `1${digits}`;
    return digits ? `tel:+${digits}` : '';
};
