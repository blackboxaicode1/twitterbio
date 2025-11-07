/**
 * Sanitization utilities for input cleaning and security
 */

/**
 * Removes HTML tags and prevents XSS attacks
 */
export function stripHtmlTags(input: string): string {
  if (!input || typeof input !== "string") return "";

  return (
    input
      // Remove HTML tags
      .replace(/<[^>]*>/g, "")
      // Remove script tags and their content
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
      // Remove style tags and their content
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
      // Decode HTML entities
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&#x27;/g, "'")
      .replace(/&#x2F;/g, "/")
  );
}

/**
 * Encodes HTML entities to prevent XSS
 */
export function encodeHtmlEntities(input: string): string {
  if (!input || typeof input !== "string") return "";

  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;");
}

/**
 * Normalizes whitespace (removes excessive spaces, tabs, newlines)
 */
export function normalizeWhitespace(input: string): string {
  if (!input || typeof input !== "string") return "";

  return (
    input
      // Replace multiple spaces with single space
      .replace(/[ \t]+/g, " ")
      // Replace multiple newlines with double newline
      .replace(/\n{3,}/g, "\n\n")
      // Trim each line
      .split("\n")
      .map((line) => line.trim())
      .join("\n")
      .trim()
  );
}

/**
 * Normalizes Unicode characters and handles emojis
 */
export function normalizeUnicode(input: string): string {
  if (!input || typeof input !== "string") return "";

  try {
    // Normalize Unicode to NFC (Canonical Decomposition, followed by Canonical Composition)
    return input.normalize("NFC");
  } catch (error) {
    // If normalization fails, return original
    return input;
  }
}

/**
 * Removes or limits consecutive repeated characters (spam prevention)
 */
export function limitRepeatedCharacters(
  input: string,
  maxRepeats: number = 3
): string {
  if (!input || typeof input !== "string") return "";

  // Create regex that matches any character repeated more than maxRepeats times
  const regex = new RegExp(`(.)\\1{${maxRepeats},}`, "g");

  return input.replace(regex, (match) => {
    // Replace with the character repeated maxRepeats times
    return match[0].repeat(maxRepeats);
  });
}

/**
 * Validates and sanitizes URLs
 */
export function sanitizeUrl(url: string): string | null {
  if (!url || typeof url !== "string") return null;

  try {
    const trimmed = url.trim();

    // Check if it's a valid URL
    const urlObj = new URL(trimmed);

    // Only allow http and https protocols
    if (!["http:", "https:"].includes(urlObj.protocol)) {
      return null;
    }

    return urlObj.toString();
  } catch (error) {
    // Invalid URL
    return null;
  }
}

/**
 * Detects potential spam patterns
 */
export function detectSpamPatterns(input: string): boolean {
  if (!input || typeof input !== "string") return false;

  const spamPatterns = [
    // Excessive capitalization (more than 50% caps)
    /[A-Z]{10,}/,
    // Excessive exclamation marks
    /!{4,}/,
    // Excessive question marks
    /\?{4,}/,
    // Common spam phrases
    /\b(click here|buy now|limited time|act now|free money|make money fast)\b/i,
    // Excessive URLs (more than 2)
    /(https?:\/\/[^\s]+.*){3,}/gi,
    // Excessive hashtags (more than 5)
    /(#\w+\s*){6,}/,
  ];

  return spamPatterns.some((pattern) => pattern.test(input));
}

/**
 * Detects common profanity patterns (basic implementation)
 */
export function detectProfanity(input: string): boolean {
  if (!input || typeof input !== "string") return false;

  // Basic profanity list (can be expanded)
  const profanityPatterns = [
    /\bf+u+c+k+/i,
    /\bs+h+i+t+/i,
    /\bb+i+t+c+h+/i,
    /\ba+s+s+h+o+l+e+/i,
    /\bd+a+m+n+/i,
  ];

  return profanityPatterns.some((pattern) => pattern.test(input));
}

/**
 * Removes zero-width characters and other invisible characters
 */
export function removeInvisibleCharacters(input: string): string {
  if (!input || typeof input !== "string") return "";

  return input
    .replace(/[\u200B-\u200D\uFEFF]/g, "") // Zero-width spaces
    .replace(/[\u00AD]/g, "") // Soft hyphens
    .replace(/[\u034F]/g, "") // Combining grapheme joiner
    .replace(/[\u061C]/g, ""); // Arabic letter mark
}

/**
 * Comprehensive sanitization function that applies multiple sanitization steps
 */
export function sanitizeInput(input: string): string {
  if (!input || typeof input !== "string") return "";

  let sanitized = input;

  // Step 1: Remove invisible characters
  sanitized = removeInvisibleCharacters(sanitized);

  // Step 2: Strip HTML tags
  sanitized = stripHtmlTags(sanitized);

  // Step 3: Normalize Unicode
  sanitized = normalizeUnicode(sanitized);

  // Step 4: Limit repeated characters
  sanitized = limitRepeatedCharacters(sanitized);

  // Step 5: Normalize whitespace
  sanitized = normalizeWhitespace(sanitized);

  return sanitized;
}

/**
 * Truncates text to a maximum length with ellipsis
 */
export function truncateText(
  text: string,
  maxLength: number,
  ellipsis: string = "..."
): string {
  if (!text || typeof text !== "string") return "";
  if (text.length <= maxLength) return text;

  return text.substring(0, maxLength - ellipsis.length) + ellipsis;
}

/**
 * Counts emojis in a string
 */
export function countEmojis(input: string): number {
  if (!input || typeof input !== "string") return 0;

  // Regex to match emojis
  const emojiRegex =
    /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu;

  const matches = input.match(emojiRegex);
  return matches ? matches.length : 0;
}

/**
 * Validates that input contains meaningful content (not just special characters)
 */
export function hasMeaningfulContent(input: string): boolean {
  if (!input || typeof input !== "string") return false;

  // Count alphanumeric characters
  const alphanumericCount = (input.match(/[a-zA-Z0-9]/g) || []).length;

  // Should have at least some alphanumeric characters
  return alphanumericCount >= 3;
}
