/**
 * Robust bio parsing utilities with multiple fallback strategies
 */

import { sanitizeInput, stripHtmlTags, normalizeWhitespace } from "./sanitization";

export interface ParsedBios {
  bios: string[];
  success: boolean;
  error?: string;
  method?: string;
}

/**
 * Strategy 1: Parse numbered list with periods (1. 2. 3.)
 */
function parseNumberedWithPeriods(text: string): string[] | null {
  // Look for patterns like "1.", "2.", "3."
  const pattern = /(?:^|\n)\s*(\d+)\.\s*(.+?)(?=\n\s*\d+\.|$)/gs;
  const matches = Array.from(text.matchAll(pattern));

  if (matches.length >= 2) {
    return matches
      .map((match) => match[2].trim())
      .filter((bio) => bio.length > 0)
      .slice(0, 3);
  }

  return null;
}

/**
 * Strategy 2: Parse numbered list with parentheses (1) 2) 3))
 */
function parseNumberedWithParentheses(text: string): string[] | null {
  const pattern = /(?:^|\n)\s*(\d+)\)\s*(.+?)(?=\n\s*\d+\)|$)/gs;
  const matches = Array.from(text.matchAll(pattern));

  if (matches.length >= 2) {
    return matches
      .map((match) => match[2].trim())
      .filter((bio) => bio.length > 0)
      .slice(0, 3);
  }

  return null;
}

/**
 * Strategy 3: Parse with bullet points or dashes
 */
function parseBulletPoints(text: string): string[] | null {
  const pattern = /(?:^|\n)\s*[-•*]\s*(.+?)(?=\n\s*[-•*]|$)/gs;
  const matches = Array.from(text.matchAll(pattern));

  if (matches.length >= 2) {
    return matches
      .map((match) => match[1].trim())
      .filter((bio) => bio.length > 0)
      .slice(0, 3);
  }

  return null;
}

/**
 * Strategy 4: Split by double newlines (paragraph-based)
 */
function parseParagraphs(text: string): string[] | null {
  const paragraphs = text
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 10 && p.length < 400);

  if (paragraphs.length >= 2) {
    return paragraphs.slice(0, 3);
  }

  return null;
}

/**
 * Strategy 5: Split by single newlines (line-based)
 */
function parseLines(text: string): string[] | null {
  const lines = text
    .split(/\n/)
    .map((line) => {
      // Remove leading numbers, bullets, etc.
      return line.replace(/^\s*(?:\d+[.)]\s*|[-•*]\s*)/, "").trim();
    })
    .filter((line) => line.length > 10 && line.length < 400);

  if (lines.length >= 2) {
    return lines.slice(0, 3);
  }

  return null;
}

/**
 * Strategy 6: Legacy parsing (for backward compatibility)
 */
function parseLegacy(text: string): string[] | null {
  try {
    const startIndex = text.indexOf("1");
    if (startIndex === -1) return null;

    const bios = text
      .substring(startIndex + 3)
      .split(/2\.|3\./)
      .map((bio) => bio.trim())
      .filter((bio) => bio.length > 0);

    if (bios.length >= 2) {
      return bios.slice(0, 3);
    }
  } catch (error) {
    return null;
  }

  return null;
}

/**
 * Preprocesses AI response to remove common artifacts
 */
function preprocessAiResponse(text: string): string {
  let processed = text;

  // Remove markdown code blocks
  processed = processed.replace(/```[\s\S]*?```/g, "");
  processed = processed.replace(/`([^`]+)`/g, "$1");

  // Remove common AI response prefixes
  processed = processed.replace(
    /^(here are|here's|sure,?\s*here are|of course,?\s*here are)\s*/i,
    ""
  );

  // Remove "Bio 1:", "Bio 2:", etc.
  processed = processed.replace(/bio\s*\d+\s*:\s*/gi, "");

  // Remove quotes around entire bios
  processed = processed.replace(/^["']|["']$/gm, "");

  // Normalize whitespace
  processed = normalizeWhitespace(processed);

  return processed;
}

/**
 * Strategy 7: Parse with "Bio X:" format
 */
function parseBioColonFormat(text: string): string[] | null {
  const pattern = /(?:^|\n)\s*(?:bio\s*)?(\d+)\s*:\s*(.+?)(?=\n\s*(?:bio\s*)?\d+\s*:|$)/gis;
  const matches = Array.from(text.matchAll(pattern));

  if (matches.length >= 2) {
    return matches
      .map((match) => match[2].trim())
      .filter((bio) => bio.length > 0)
      .slice(0, 3);
  }

  return null;
}

/**
 * Strategy 8: Parse quoted strings
 */
function parseQuotedStrings(text: string): string[] | null {
  // Match strings in quotes (single or double)
  const pattern = /["']([^"']{20,300})["']/g;
  const matches = Array.from(text.matchAll(pattern));

  if (matches.length >= 2) {
    return matches
      .map((match) => match[1].trim())
      .filter((bio) => bio.length > 0)
      .slice(0, 3);
  }

  return null;
}

/**
 * Main parsing function with multiple fallback strategies
 */
export function parseBios(generatedText: string): ParsedBios {
  if (!generatedText || typeof generatedText !== "string") {
    return {
      bios: [],
      success: false,
      error: "No text provided for parsing",
    };
  }

  // Preprocess the AI response
  const preprocessed = preprocessAiResponse(generatedText);

  if (preprocessed.length === 0) {
    return {
      bios: [],
      success: false,
      error: "Empty text after preprocessing",
    };
  }

  // Try each parsing strategy in order
  const strategies = [
    { name: "numbered with periods", fn: parseNumberedWithPeriods },
    { name: "numbered with parentheses", fn: parseNumberedWithParentheses },
    { name: "bio colon format", fn: parseBioColonFormat },
    { name: "bullet points", fn: parseBulletPoints },
    { name: "quoted strings", fn: parseQuotedStrings },
    { name: "paragraphs", fn: parseParagraphs },
    { name: "lines", fn: parseLines },
    { name: "legacy", fn: parseLegacy },
  ];

  for (const strategy of strategies) {
    const result = strategy.fn(preprocessed);
    if (result && result.length > 0) {
      // Additional validation: ensure bios are reasonable length
      const validBios = result
        .filter((bio) => bio.length >= 10 && bio.length <= 400)
        .map((bio) => cleanBio(bio));

      if (validBios.length > 0) {
        return {
          bios: validBios,
          success: true,
          method: strategy.name,
        };
      }
    }
  }

  // If all strategies fail, return the original text as a single bio
  // This ensures the user always sees something
  const fallbackBio = cleanBio(preprocessed.substring(0, 400));
  return {
    bios: [fallbackBio],
    success: false,
    error: "Could not parse bios in expected format. Showing raw output.",
    method: "fallback",
  };
}

/**
 * Validates a single bio with enhanced checks
 */
export function validateBio(bio: string): boolean {
  if (!bio || typeof bio !== "string") return false;

  const trimmed = bio.trim();

  // Check length constraints
  if (trimmed.length < 10 || trimmed.length > 400) return false;

  // Check if it's not just special characters
  const alphanumericCount = (trimmed.match(/[a-zA-Z0-9]/g) || []).length;
  if (alphanumericCount < trimmed.length * 0.3) return false;

  // Check for common AI artifacts that shouldn't be in a bio
  const artifacts = [
    /^(here|sure|of course|certainly)/i,
    /\[.*?\]/g, // Brackets
    /\{.*?\}/g, // Curly braces
    /<.*?>/g, // HTML tags
  ];

  for (const artifact of artifacts) {
    if (artifact.test(trimmed)) return false;
  }

  return true;
}

/**
 * Cleans up a bio by removing unwanted artifacts
 */
export function cleanBio(bio: string): string {
  let cleaned = bio.trim();

  // Remove leading numbers and bullets
  cleaned = cleaned.replace(/^\s*(?:\d+[.)]\s*|[-•*]\s*)/, "");

  // Remove "Bio X:" prefix
  cleaned = cleaned.replace(/^bio\s*\d+\s*:\s*/i, "");

  // Remove quotes at start and end
  cleaned = cleaned.replace(/^["']|["']$/g, "");

  // Remove markdown formatting
  cleaned = cleaned.replace(/\*\*([^*]+)\*\*/g, "$1"); // Bold
  cleaned = cleaned.replace(/\*([^*]+)\*/g, "$1"); // Italic
  cleaned = cleaned.replace(/_([^_]+)_/g, "$1"); // Underscore italic

  // Remove HTML tags if any slipped through
  cleaned = stripHtmlTags(cleaned);

  // Remove excessive whitespace
  cleaned = cleaned.replace(/\s+/g, " ");

  // Remove trailing periods if multiple
  cleaned = cleaned.replace(/\.{2,}$/, ".");

  // Remove common AI response artifacts
  cleaned = cleaned.replace(/^(here is|here's|sure,?\s*)/i, "");

  // Final trim
  cleaned = cleaned.trim();

  return cleaned;
}
