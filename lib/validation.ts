import { z } from "zod";
import {
  validateAndSanitize,
  detectPromptInjection,
  stripDangerousPatterns,
} from "./content-filter";

// Vibe type enum
export const vibeTypes = ["Professional", "Casual", "Funny"] as const;
export type VibeType = (typeof vibeTypes)[number];

// Supported model types
export const supportedModels = [
  "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo",
  "mistralai/Mixtral-8x7B-Instruct-v0.1",
] as const;

// Bio input validation schema with enhanced security
export const bioInputSchema = z
  .object({
    bio: z
      .string()
      .min(1, "Biography cannot be empty")
      .max(500, "Biography must be less than 500 characters")
      .trim()
      .refine((val) => val.length > 0, "Biography cannot be only whitespace")
      .refine(
        (val) => !detectPromptInjection(val),
        "Input contains suspicious patterns"
      ),
    vibe: z.enum(vibeTypes, {
      message: "Invalid vibe type selected",
    }),
  })
  .refine(
    (data) => {
      const validation = validateAndSanitize(data.bio, {
        maxLength: 500,
        strictMode: false,
      });
      return validation.allowed;
    },
    {
      message: "Biography contains inappropriate content",
      path: ["bio"],
    }
  );

// API request validation schema with enhanced security
export const apiRequestSchema = z
  .object({
    prompt: z
      .string()
      .min(10, "Prompt is too short")
      .max(2000, "Prompt is too long (max 2000 characters)")
      .trim()
      .refine(
        (val) => !detectPromptInjection(val),
        "Potential prompt injection detected"
      ),
    model: z.enum(supportedModels, {
      message: "Invalid model selected",
    }),
  })
  .refine(
    (data) => {
      const validation = validateAndSanitize(data.prompt, {
        maxLength: 2000,
        strictMode: false,
        checkInjection: true,
      });
      return validation.allowed;
    },
    {
      message: "Prompt contains inappropriate or suspicious content",
      path: ["prompt"],
    }
  );

// Helper function to sanitize user input (enhanced version)
export function sanitizeInput(input: string): string {
  let sanitized = input.trim();

  // Remove dangerous patterns first
  sanitized = stripDangerousPatterns(sanitized);

  // Normalize whitespace
  sanitized = sanitized
    .replace(/\s+/g, " ") // Replace multiple spaces with single space
    .replace(/[\r\n]+/g, " ") // Replace newlines with spaces
    .replace(/[^\x20-\x7E\s]/g, ""); // Remove non-printable characters except spaces

  // Enforce max length
  sanitized = sanitized.slice(0, 500);

  return sanitized;
}

// Helper function to construct safe prompt
export function constructPrompt(bio: string, vibe: VibeType): string {
  const sanitizedBio = sanitizeInput(bio);

  const vibeMapping = {
    Casual: "relaxed",
    Funny: "silly",
    Professional: "Professional",
  };

  const vibeStyle = vibeMapping[vibe];
  const humorNote = vibe === "Funny" ? "Make the biographies humorous. " : "";

  // Ensure bio ends with a period
  const bioWithPeriod = sanitizedBio.endsWith(".")
    ? sanitizedBio
    : `${sanitizedBio}.`;

  return `Generate 3 ${vibeStyle} twitter biographies with no hashtags and clearly labeled "1.", "2.", and "3.". Only return these 3 twitter bios, nothing else. ${humorNote}Make sure each generated biography is less than 300 characters, has short sentences that are found in Twitter bios, and feel free to use this context as well: ${bioWithPeriod}`;
}

// Helper function to parse generated bios
export function parseGeneratedBios(text: string): string[] {
  // Try to extract numbered items (1., 2., 3.)
  const numberedPattern = /\d+\.\s*(.+?)(?=\d+\.|$)/gs;
  const matches = [...text.matchAll(numberedPattern)];

  if (matches.length >= 2) {
    return matches
      .slice(0, 3)
      .map((match) => match[1].trim())
      .filter((bio) => bio.length > 0);
  }

  // Fallback: split by newlines and filter non-empty
  const lines = text
    .split(/\n+/)
    .map((line) => line.replace(/^\d+\.\s*/, "").trim())
    .filter((line) => line.length > 10); // Minimum viable bio length

  return lines.slice(0, 3);
}

export type BioInput = z.infer<typeof bioInputSchema>;
export type ApiRequest = z.infer<typeof apiRequestSchema>;
