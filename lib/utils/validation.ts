/**
 * Validation utilities for input sanitization and validation
 */

import {
  sanitizeInput,
  detectSpamPatterns,
  detectProfanity,
  hasMeaningfulContent,
  countEmojis,
  stripHtmlTags,
} from "./sanitization";

export interface ValidationResult {
  isValid: boolean;
  error?: string;
  sanitized?: string;
  warnings?: string[];
}

/**
 * Validates and sanitizes user bio input with comprehensive security checks
 */
export function validateBioInput(input: string): ValidationResult {
  const warnings: string[] = [];

  // Check if input is empty or only whitespace
  if (!input || input.trim().length === 0) {
    return {
      isValid: false,
      error: "Please enter some text for your bio",
    };
  }

  // Initial sanitization to remove dangerous content
  let sanitized = sanitizeInput(input);

  // Check if sanitization removed everything
  if (!sanitized || sanitized.trim().length === 0) {
    return {
      isValid: false,
      error: "Input contains only invalid characters",
    };
  }

  // Check minimum length (at least 3 characters)
  if (sanitized.length < 3) {
    return {
      isValid: false,
      error: "Please enter at least 3 characters",
    };
  }

  // Check maximum length (500 characters to prevent abuse)
  if (sanitized.length > 500) {
    return {
      isValid: false,
      error: "Input is too long (maximum 500 characters)",
    };
  }

  // Check for meaningful content
  if (!hasMeaningfulContent(sanitized)) {
    return {
      isValid: false,
      error: "Please enter meaningful text (not just symbols or numbers)",
    };
  }

  // Check for spam patterns
  if (detectSpamPatterns(sanitized)) {
    return {
      isValid: false,
      error: "Input appears to contain spam or promotional content",
    };
  }

  // Check for profanity (soft check - just warn)
  if (detectProfanity(sanitized)) {
    warnings.push("Input may contain inappropriate language");
  }

  // Check emoji count (warn if excessive)
  const emojiCount = countEmojis(sanitized);
  if (emojiCount > 10) {
    return {
      isValid: false,
      error: "Too many emojis (maximum 10)",
    };
  } else if (emojiCount > 5) {
    warnings.push("Consider using fewer emojis for better results");
  }

  // Check for excessive special characters (excluding common punctuation and emojis)
  const alphanumericCount = (sanitized.match(/[a-zA-Z0-9]/g) || []).length;
  const totalLength = sanitized.length;

  if (alphanumericCount < totalLength * 0.3) {
    return {
      isValid: false,
      error: "Input should contain more letters and numbers",
    };
  }

  // Check for potential HTML/script injection attempts
  if (input !== stripHtmlTags(input)) {
    warnings.push("HTML tags were removed from your input");
  }

  return {
    isValid: true,
    sanitized,
    warnings: warnings.length > 0 ? warnings : undefined,
  };
}

/**
 * Validates API request payload with enhanced security
 */
export interface ApiRequestPayload {
  prompt: string;
  model: string;
}

export function validateApiRequest(
  payload: any
): { isValid: boolean; error?: string; data?: ApiRequestPayload } {
  // Check if payload exists
  if (!payload || typeof payload !== "object") {
    return {
      isValid: false,
      error: "Invalid request payload",
    };
  }

  // Validate prompt
  if (!payload.prompt || typeof payload.prompt !== "string") {
    return {
      isValid: false,
      error: "Prompt is required and must be a string",
    };
  }

  // Sanitize prompt to prevent injection attacks
  const sanitizedPrompt = sanitizeInput(payload.prompt);

  if (!sanitizedPrompt || sanitizedPrompt.trim().length === 0) {
    return {
      isValid: false,
      error: "Prompt contains only invalid characters",
    };
  }

  if (sanitizedPrompt.length > 2000) {
    return {
      isValid: false,
      error: "Prompt is too long (maximum 2000 characters)",
    };
  }

  // Check for meaningful content in prompt
  if (!hasMeaningfulContent(sanitizedPrompt)) {
    return {
      isValid: false,
      error: "Prompt must contain meaningful text",
    };
  }

  // Validate model
  const allowedModels = [
    "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo",
    "mistralai/Mixtral-8x7B-Instruct-v0.1",
  ];

  if (!payload.model || typeof payload.model !== "string") {
    return {
      isValid: false,
      error: "Model is required and must be a string",
    };
  }

  // Sanitize model string to prevent injection
  const sanitizedModel = payload.model.trim();

  if (!allowedModels.includes(sanitizedModel)) {
    return {
      isValid: false,
      error: "Invalid model specified",
    };
  }

  return {
    isValid: true,
    data: {
      prompt: sanitizedPrompt,
      model: sanitizedModel,
    },
  };
}

/**
 * Validates vibe type
 */
export type VibeType = "Professional" | "Casual" | "Funny";

export function isValidVibe(vibe: any): vibe is VibeType {
  return ["Professional", "Casual", "Funny"].includes(vibe);
}
