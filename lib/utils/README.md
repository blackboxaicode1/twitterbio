# Utility Functions Documentation

## Overview
This directory contains utility functions for input validation, sanitization, and bio parsing.

## Modules

### 1. `sanitization.ts`
Provides comprehensive input sanitization and security functions.

#### Core Functions

##### `sanitizeInput(input: string): string`
Main sanitization function that applies multiple cleaning steps.
```typescript
const cleaned = sanitizeInput("<script>alert('xss')</script> Hello World!!!");
// Returns: "Hello World!!!"
```

##### `stripHtmlTags(input: string): string`
Removes HTML tags and prevents XSS attacks.
```typescript
const safe = stripHtmlTags("<b>Bold</b> text");
// Returns: "Bold text"
```

##### `normalizeWhitespace(input: string): string`
Removes excessive whitespace.
```typescript
const normalized = normalizeWhitespace("Hello    World\n\n\n\nTest");
// Returns: "Hello World\n\nTest"
```

##### `detectSpamPatterns(input: string): boolean`
Detects common spam patterns.
```typescript
const isSpam = detectSpamPatterns("CLICK HERE NOW!!!! BUY NOW!!!");
// Returns: true
```

##### `hasMeaningfulContent(input: string): boolean`
Checks if input contains meaningful text.
```typescript
const meaningful = hasMeaningfulContent("!@#$%^&*()");
// Returns: false
```

##### `countEmojis(input: string): number`
Counts emoji characters in text.
```typescript
const count = countEmojis("Hello 👋 World 🌍");
// Returns: 2
```

### 2. `validation.ts`
Provides input validation with detailed error messages and warnings.

#### Core Functions

##### `validateBioInput(input: string): ValidationResult`
Validates user bio input with comprehensive checks.

**Returns:**
```typescript
interface ValidationResult {
  isValid: boolean;
  error?: string;
  sanitized?: string;
  warnings?: string[];
}
```

**Example:**
```typescript
const result = validateBioInput("Software Engineer");
if (result.isValid) {
  console.log("Sanitized:", result.sanitized);
  if (result.warnings) {
    console.log("Warnings:", result.warnings);
  }
} else {
  console.error("Error:", result.error);
}
```

**Validation Rules:**
- Minimum length: 3 characters
- Maximum length: 500 characters
- Must contain meaningful content (not just symbols)
- No spam patterns
- Maximum 10 emojis (warning at 5)
- Minimum 30% alphanumeric characters
- HTML tags are removed

##### `validateApiRequest(payload: any): ValidationResult`
Validates API request payloads.

**Example:**
```typescript
const result = validateApiRequest({
  prompt: "Generate a bio",
  model: "mistralai/Mixtral-8x7B-Instruct-v0.1"
});
```

### 3. `bioParser.ts`
Provides robust bio parsing with multiple fallback strategies.

#### Core Functions

##### `parseBios(generatedText: string): ParsedBios`
Parses AI-generated text into individual bios.

**Returns:**
```typescript
interface ParsedBios {
  bios: string[];
  success: boolean;
  error?: string;
  method?: string;
}
```

**Example:**
```typescript
const result = parseBios("1. First bio\n2. Second bio\n3. Third bio");
console.log(result.bios); // ["First bio", "Second bio", "Third bio"]
console.log(result.method); // "numbered with periods"
```

**Parsing Strategies (in order):**
1. Numbered with periods (1. 2. 3.)
2. Numbered with parentheses (1) 2) 3))
3. Bio colon format (Bio 1: Bio 2:)
4. Bullet points (- • *)
5. Quoted strings
6. Paragraphs (double newlines)
7. Lines (single newlines)
8. Legacy format

##### `cleanBio(bio: string): string`
Cleans up a bio by removing unwanted artifacts.

**Example:**
```typescript
const cleaned = cleanBio("1. **Bold text** with 'quotes'");
// Returns: "Bold text with quotes"
```

**Removes:**
- Leading numbers and bullets
- "Bio X:" prefixes
- Quotes at start/end
- Markdown formatting
- HTML tags
- AI response artifacts
- Excessive whitespace

##### `validateBio(bio: string): boolean`
Validates a single bio.

**Example:**
```typescript
const isValid = validateBio("Software Engineer at Google");
// Returns: true
```

## Usage Examples

### Complete Validation Flow
```typescript
import { validateBioInput } from '@/lib/utils/validation';
import { sanitizeInput } from '@/lib/utils/sanitization';

function handleUserInput(input: string) {
  // Validate input
  const validation = validateBioInput(input);
  
  if (!validation.isValid) {
    showError(validation.error);
    return;
  }
  
  // Show warnings if any
  if (validation.warnings) {
    validation.warnings.forEach(warning => showWarning(warning));
  }
  
  // Use sanitized input
  const cleanInput = validation.sanitized || input;
  processInput(cleanInput);
}
```

### Bio Parsing Flow
```typescript
import { parseBios, cleanBio } from '@/lib/utils/bioParser';

function handleAiResponse(response: string) {
  const parsed = parseBios(response);
  
  if (!parsed.success) {
    console.warn(parsed.error);
  }
  
  const cleanedBios = parsed.bios.map(bio => cleanBio(bio));
  displayBios(cleanedBios);
}
```

### Custom Sanitization
```typescript
import { 
  stripHtmlTags, 
  normalizeWhitespace, 
  limitRepeatedCharacters 
} from '@/lib/utils/sanitization';

function customSanitize(input: string): string {
  let result = input;
  result = stripHtmlTags(result);
  result = normalizeWhitespace(result);
  result = limitRepeatedCharacters(result, 2);
  return result;
}
```

## Error Handling

All functions are designed to handle edge cases gracefully:
- `null` or `undefined` inputs return safe defaults
- Invalid types are handled without throwing errors
- Regex failures are caught and handled
- Unicode normalization errors are caught

## Performance

- All functions are synchronous
- Regex patterns are optimized for performance
- No external dependencies
- Minimal memory allocation

## Security

- XSS prevention through HTML tag stripping
- Script tag removal
- URL validation (http/https only)
- Invisible character removal
- Spam detection
- Content validation

## Testing

To test the validation functions:
```typescript
// Test empty input
validateBioInput(""); // { isValid: false, error: "..." }

// Test short input
validateBioInput("ab"); // { isValid: false, error: "..." }

// Test special characters only
validateBioInput("!@#$%"); // { isValid: false, error: "..." }

// Test valid input
validateBioInput("Software Engineer"); // { isValid: true, sanitized: "..." }

// Test HTML injection
validateBioInput("<script>alert('xss')</script>"); // Sanitized output
```

## Contributing

When adding new validation rules:
1. Add the validation function to `sanitization.ts` or `validation.ts`
2. Update the `ValidationResult` interface if needed
3. Add comprehensive JSDoc comments
4. Include usage examples
5. Test edge cases
6. Update this README

## License

Same as the main project.
