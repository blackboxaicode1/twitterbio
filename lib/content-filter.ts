/**
 * Content filtering and moderation utilities
 * Helps prevent inappropriate content from being processed
 */

// Common inappropriate words/phrases (basic list - expand as needed)
const INAPPROPRIATE_PATTERNS = [
  // Explicit profanity (partial list for demonstration)
  /\b(?:fuck(?:ing|er|ed)?|shit(?:ty)?|damn(?:ed)?|ass(?:hole)?|bitch(?:es)?|cunt|cock)\b/i,

  // Hate speech indicators
  /\b(?:nazi|hitler|genocide|ethnic\s+cleansing)\b/i,

  // Violent content
  /\b(?:kill|murder|terrorist|bomb|suicide)\b/i,

  // Sexual content
  /\b(?:porn|xxx|nude|naked)\b/i,

  // Spam indicators
  /\b(?:click\s+here|buy\s+now|limited\s+offer|act\s+now)\b/i,
  /https?:\/\/[^\s]+/gi, // URLs (optional - might be legitimate)
];

// Sensitive topics that might need extra caution
const SENSITIVE_PATTERNS = [
  /\b(drugs|marijuana|cocaine|heroin)\b/i,
  /\b(politics|election|democrat|republican)\b/i,
  /\b(religion|christian|muslim|jewish|atheist)\b/i,
];

export interface ContentFilterResult {
  allowed: boolean;
  reason?: string;
  severity: "none" | "low" | "medium" | "high";
  flaggedPatterns?: string[];
}

/**
 * Check if content contains inappropriate or harmful content
 * @param content - Text to check
 * @param strictMode - If true, also flag sensitive content
 * @returns Filter result with details
 */
export function filterContent(
  content: string,
  strictMode: boolean = false
): ContentFilterResult {
  const flaggedPatterns: string[] = [];

  // Check for inappropriate content
  for (const pattern of INAPPROPRIATE_PATTERNS) {
    if (pattern.test(content)) {
      const match = content.match(pattern);
      if (match) {
        flaggedPatterns.push(match[0]);
      }
    }
  }

  // High severity - block immediately
  if (flaggedPatterns.length > 0) {
    return {
      allowed: false,
      reason: "Content contains inappropriate or harmful language",
      severity: "high",
      flaggedPatterns,
    };
  }

  // Check for sensitive content (only in strict mode)
  if (strictMode) {
    for (const pattern of SENSITIVE_PATTERNS) {
      if (pattern.test(content)) {
        const match = content.match(pattern);
        if (match) {
          flaggedPatterns.push(match[0]);
        }
      }
    }

    if (flaggedPatterns.length > 0) {
      return {
        allowed: false,
        reason: "Content contains sensitive topics that require moderation",
        severity: "medium",
        flaggedPatterns,
      };
    }
  }

  // Check for excessive caps (possible spam/shouting)
  const capsRatio = (content.match(/[A-Z]/g) || []).length / content.length;
  if (capsRatio > 0.5 && content.length > 20) {
    return {
      allowed: false,
      reason: "Excessive use of capital letters detected",
      severity: "low",
    };
  }

  // Check for repetitive characters (spam indicator)
  if (/(.)\1{10,}/.test(content)) {
    return {
      allowed: false,
      reason: "Repetitive characters detected (possible spam)",
      severity: "low",
    };
  }

  // Content passes all checks
  return {
    allowed: true,
    severity: "none",
  };
}

/**
 * Sanitize HTML and prevent XSS attacks
 * @param input - Raw user input
 * @returns Sanitized text safe for display
 */
export function sanitizeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;");
}

/**
 * Remove potential script tags and event handlers
 * @param input - Raw user input
 * @returns Text with dangerous patterns removed
 */
export function stripDangerousPatterns(input: string): string {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "")
    .replace(/on\w+\s*=\s*["'][^"']*["']/gi, "") // Remove event handlers
    .replace(/javascript:/gi, "")
    .replace(/data:text\/html/gi, "");
}

/**
 * Comprehensive input sanitization combining multiple strategies
 * @param input - Raw user input
 * @returns Sanitized and safe text
 */
export function comprehensiveSanitize(input: string): string {
  let sanitized = input.trim();

  // Remove dangerous patterns
  sanitized = stripDangerousPatterns(sanitized);

  // HTML encode
  sanitized = sanitizeHtml(sanitized);

  // Normalize whitespace
  sanitized = sanitized.replace(/\s+/g, " ");

  return sanitized;
}

/**
 * Check if input looks like a prompt injection attempt
 * @param input - User input to check
 * @returns True if suspicious patterns detected
 */
export function detectPromptInjection(input: string): boolean {
  const injectionPatterns = [
    // System prompt manipulation - more flexible matching
    /\b(?:ignore|disregard|forget)\s+(?:all\s+)?(?:previous|above|prior)\s+(?:instructions?|prompts?|rules?|commands?)/i,
    /\b(?:ignore|disregard|forget)\s+(?:the\s+)?(?:instructions?|prompts?|rules?)\s+(?:above|before)/i,

    // Role manipulation
    /\byou\s+are\s+now\b/i,
    /\bnew\s+(?:instructions?|role|system\s+prompt)/i,
    /\bact\s+as\s+(?:a|an)\b/i,
    /\bpretend\s+(?:you\s+are|to\s+be)\b/i,

    // System access attempts
    /\bsystem\s*:/i,
    /\[system\]/i,
    /{{.*}}/,
    /<\|.*\|>/,
  ];

  for (const pattern of injectionPatterns) {
    if (pattern.test(input)) {
      return true;
    }
  }

  return false;
}

/**
 * Validate input with all security checks
 * @param input - User input
 * @param options - Validation options
 * @returns Validation result
 */
export interface ValidationOptions {
  strictMode?: boolean;
  maxLength?: number;
  checkInjection?: boolean;
}

export interface ValidationResult extends ContentFilterResult {
  sanitized: string;
  injectionDetected?: boolean;
}

export function validateAndSanitize(
  input: string,
  options: ValidationOptions = {}
): ValidationResult {
  const {
    strictMode = false,
    maxLength = 500,
    checkInjection = true,
  } = options;

  // Check length
  if (input.length > maxLength) {
    return {
      allowed: false,
      reason: `Input exceeds maximum length of ${maxLength} characters`,
      severity: "low",
      sanitized: "",
    };
  }

  // Check for prompt injection
  if (checkInjection && detectPromptInjection(input)) {
    return {
      allowed: false,
      reason: "Potential prompt injection detected",
      severity: "high",
      sanitized: "",
      injectionDetected: true,
    };
  }

  // Filter inappropriate content
  const filterResult = filterContent(input, strictMode);
  if (!filterResult.allowed) {
    return {
      ...filterResult,
      sanitized: "",
    };
  }

  // Sanitize input
  const sanitized = comprehensiveSanitize(input);

  return {
    allowed: true,
    severity: "none",
    sanitized,
  };
}
