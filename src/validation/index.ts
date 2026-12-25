import { getCurrentYear, validateCin } from './cin';
import { MAX_BATCH_LINES, MAX_LINE_LENGTH } from './constants';
import { validateLlpin } from './llpin';
import type {
  BatchValidationOutput,
  BatchValidationSummary,
  ValidationResult,
} from './types';

export * from './types';
export * from './constants';
export { validateCin } from './cin';
export { validateLlpin } from './llpin';

function sanitizeForMessage(value: string, maxLen = 32): string {
  const cleaned = value.replace(/[\u0000-\u001F\u007F-\u009F]/g, (ch) => {
    return `\\u${ch.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')}`;
  });
  return cleaned.length > maxLen ? `${cleaned.slice(0, maxLen)}…` : cleaned;
}

/**
 * Detects whether a trimmed, uppercased input should be routed to CIN validation,
 * LLPIN validation, or reported as an unrecognized/invalid identifier.
 */
export function validateIdentifier(
  rawInput: unknown,
  lineNumber = 1,
  currentYear: number = getCurrentYear(),
): ValidationResult {
  const raw = typeof rawInput === 'string' ? rawInput : String(rawInput ?? '');
  const trimmed = raw.trim();
  const normalized = trimmed.toUpperCase();
  const wasTrimmed = raw !== trimmed;
  const wasCaseChanged = trimmed !== normalized;

  if (trimmed.length === 0) {
    return {
      lineNumber,
      raw,
      trimmed,
      normalized,
      wasNormalized: wasTrimmed,
      wasTrimmed,
      wasCaseChanged: false,
      kind: 'INVALID',
      isValid: false,
      entityType: 'Unknown',
      listingStatus: 'Unknown',
      industryCode: null,
      stateCode: null,
      state: 'Unknown',
      yearOfIncorporation: 'Unknown',
      companyTypeCode: null,
      companyType: 'Unknown',
      registrationNumber: null,
      errors: [
        {
          code: 'EMPTY_INPUT',
          field: 'Input',
          severity: 'error',
          message: 'Identifier is empty.',
        },
      ],
      warnings: [],
      segments: [],
      isDuplicate: false,
      duplicateOfLine: null,
      occurrenceCount: 1,
    };
  }

  // Guard against excessively long / malformed payloads
  if (trimmed.length > MAX_LINE_LENGTH) {
    return {
      lineNumber,
      raw: trimmed.slice(0, MAX_LINE_LENGTH),
      trimmed: trimmed.slice(0, MAX_LINE_LENGTH),
      normalized: normalized.slice(0, MAX_LINE_LENGTH),
      wasNormalized: true,
      wasTrimmed,
      wasCaseChanged,
      kind: 'INVALID',
      isValid: false,
      entityType: 'Unknown',
      listingStatus: 'Unknown',
      industryCode: null,
      stateCode: null,
      state: 'Unknown',
      yearOfIncorporation: 'Unknown',
      companyTypeCode: null,
      companyType: 'Unknown',
      registrationNumber: null,
      errors: [
        {
          code: 'INPUT_TOO_LONG',
          field: 'Length',
          severity: 'error',
          message: `Input exceeds maximum inspected length (${trimmed.length} chars). Expected a 21-character CIN or an 8-character LLPIN (AAA-NNNN).`,
        },
      ],
      warnings: [],
      segments: [],
      isDuplicate: false,
      duplicateOfLine: null,
      occurrenceCount: 1,
    };
  }

  // Check for invisible/zero-width Unicode characters explicitly without silently stripping them
  const hasInvisibleChars = /[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/.test(trimmed);

  // Route 1: Exact 21-char input -> CIN component-by-component validation
  if (normalized.length === 21) {
    return validateCin(raw, trimmed, normalized, lineNumber, currentYear);
  }

  // Route 2: Exact 8-char with separator at index 3, or 7-char AAA0000 missing-hyphen pattern -> LLPIN validation
  if (
    /^[A-Z0-9]{3}[^A-Z0-9][A-Z0-9]{4}$/.test(normalized) ||
    /^[A-Z]{3}-[A-Z0-9]{4}$/.test(normalized) ||
    /^[A-Z]{3}[0-9]{4}$/.test(normalized)
  ) {
    return validateLlpin(raw, trimmed, normalized, lineNumber);
  }

  // Route 3: Detect potential FLLPIN (Foreign LLPIN, e.g., F00001) — outside domestic LLPIN scope
  if (/^F[0-9]{5}$/.test(normalized)) {
    return {
      lineNumber,
      raw,
      trimmed,
      normalized,
      wasNormalized: wasTrimmed || wasCaseChanged,
      wasTrimmed,
      wasCaseChanged,
      kind: 'INVALID',
      isValid: false,
      entityType: 'Unknown',
      listingStatus: 'Unknown',
      industryCode: null,
      stateCode: null,
      state: 'Unknown',
      yearOfIncorporation: 'Unknown',
      companyTypeCode: null,
      companyType: 'Unknown',
      registrationNumber: null,
      errors: [
        {
          code: 'UNSUPPORTED_FLLPIN_FORMAT',
          field: 'Format',
          severity: 'error',
          message:
            'Resembles an FLLPIN (Foreign LLP Identification Number, e.g., F00001). Only domestic 21-character CINs and 8-character LLPINs (AAA-NNNN) are validated by this tool.',
        },
      ],
      warnings: [],
      segments: [],
      isDuplicate: false,
      duplicateOfLine: null,
      occurrenceCount: 1,
    };
  }

  // Route 4: Near-miss CIN (length 15–25 and starts with letters/digits)
  if (normalized.length >= 15 && normalized.length <= 25 && /^[A-Z0-9\s\-_]+$/.test(normalized)) {
    return validateCin(raw, trimmed, normalized, lineNumber, currentYear);
  }

  // Route 5: Near-miss LLPIN (length 6–10 containing a hyphen or starting with 3 letters)
  if (normalized.length >= 6 && normalized.length <= 10 && normalized.includes('-')) {
    return validateLlpin(raw, trimmed, normalized, lineNumber);
  }

  // Fallback: Completely unrecognized format
  const display = sanitizeForMessage(trimmed);
  const messageParts = [
    `Unrecognized identifier "${display}" (${normalized.length} character${normalized.length === 1 ? '' : 's'}). Expected a 21-character CIN (e.g., L22210MH1995PLC084781) or an 8-character LLPIN (e.g., AAA-0001).`,
  ];

  if (hasInvisibleChars) {
    messageParts.push('Contains hidden or zero-width Unicode formatting characters.');
  } else if (/[^A-Z0-9-]/.test(normalized)) {
    messageParts.push('Contains spaces or unsupported punctuation/special characters.');
  }

  return {
    lineNumber,
    raw,
    trimmed,
    normalized,
    wasNormalized: wasTrimmed || wasCaseChanged,
    wasTrimmed,
    wasCaseChanged,
    kind: 'INVALID',
    isValid: false,
    entityType: 'Unknown',
    listingStatus: 'Unknown',
    industryCode: null,
    stateCode: null,
    state: 'Unknown',
    yearOfIncorporation: 'Unknown',
    companyTypeCode: null,
    companyType: 'Unknown',
    registrationNumber: null,
    errors: [
      {
        code: hasInvisibleChars ? 'HIDDEN_UNICODE_CHARS' : 'UNRECOGNIZED_FORMAT',
        field: 'Format',
        severity: 'error',
        message: messageParts.join(' '),
      },
    ],
    warnings: [],
    segments: [],
    isDuplicate: false,
    duplicateOfLine: null,
    occurrenceCount: 1,
  };
}

/**
 * Validates multiline text containing mixed CINs, LLPINs, blank lines, and duplicates.
 * Blank/whitespace-only lines are skipped. Duplicate normalized identifiers are preserved
 * in row order and flagged with duplicate metadata.
 */
export function validateBatch(
  text: string,
  currentYear: number = getCurrentYear(),
): BatchValidationOutput {
  const safeText = typeof text === 'string' ? text : '';
  const rawLines = safeText.split(/\r\n|\n|\r/);
  const truncated = rawLines.length > MAX_BATCH_LINES;
  const linesToProcess = truncated ? rawLines.slice(0, MAX_BATCH_LINES) : rawLines;

  let blankLinesSkipped = 0;
  const results: ValidationResult[] = [];
  const firstSeenLine = new Map<string, number>();
  const counts = new Map<string, number>();

  for (let i = 0; i < linesToProcess.length; i += 1) {
    const line = linesToProcess[i] ?? '';
    if (line.trim().length === 0) {
      blankLinesSkipped += 1;
      continue;
    }

    const result = validateIdentifier(line, i + 1, currentYear);
    const key = result.normalized;
    const prevCount = counts.get(key) ?? 0;
    counts.set(key, prevCount + 1);

    if (firstSeenLine.has(key)) {
      result.isDuplicate = true;
      result.duplicateOfLine = firstSeenLine.get(key) ?? null;
    } else {
      firstSeenLine.set(key, result.lineNumber);
    }

    results.push(result);
  }

  for (const r of results) {
    r.occurrenceCount = counts.get(r.normalized) ?? 1;
  }

  const summary: BatchValidationSummary = {
    totalLines: rawLines.length,
    blankLinesSkipped,
    totalChecked: results.length,
    validCount: results.filter((r) => r.isValid).length,
    invalidCount: results.filter((r) => !r.isValid).length,
    cinCount: results.filter((r) => r.kind === 'CIN').length,
    llpinCount: results.filter((r) => r.kind === 'LLPIN').length,
    unrecognizedCount: results.filter((r) => r.kind === 'INVALID').length,
    duplicateCount: results.filter((r) => r.isDuplicate).length,
    warningCount: results.filter((r) => r.warnings.length > 0).length,
  };

  return {
    results,
    summary,
    truncated,
    maxLinesLimit: MAX_BATCH_LINES,
  };
}
