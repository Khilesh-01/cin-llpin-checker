export type IdentifierKind = 'CIN' | 'LLPIN' | 'INVALID';

export type EntityType = 'Company' | 'LLP' | 'Unknown';

export type ListingStatus =
  | 'Listed'
  | 'Unlisted'
  | 'Not applicable'
  | 'Unknown';

export type ValidationSeverity = 'error' | 'warning';

export interface ValidationIssue {
  code: string;
  field: string;
  position?: string;
  severity: ValidationSeverity;
  message: string;
}

export interface IdentifierSegment {
  label: string;
  position: string;
  value: string;
  decoded: string;
  status: 'valid' | 'invalid' | 'warning' | 'neutral';
  note?: string;
}

export interface ValidationResult {
  /** 1-based line number from the original multiline input */
  lineNumber: number;
  /** Raw input text from the line (untouched) */
  raw: string;
  /** Input after trimming leading/trailing whitespace */
  trimmed: string;
  /** Uppercase normalized form used for validation */
  normalized: string;
  /** Whether leading/trailing whitespace was trimmed or case was changed */
  wasNormalized: boolean;
  wasTrimmed: boolean;
  wasCaseChanged: boolean;
  /** Detected identifier family */
  kind: IdentifierKind;
  /** Structural validity (never implies official MCA existence or active status) */
  isValid: boolean;
  /** Entity type derived strictly from identifier type */
  entityType: EntityType;
  /** Identifier-encoded listing status (distinct from live stock-exchange status) */
  listingStatus: ListingStatus;
  /** 5-digit NIC industry code for CIN, or null */
  industryCode: string | null;
  /** Raw 2-letter state/ROC code for CIN, or null */
  stateCode: string | null;
  /** Decoded state/UT name, 'Not encoded', or 'Unknown' */
  state: string;
  /** 4-digit incorporation year string, 'Not encoded', or 'Unknown' */
  yearOfIncorporation: string;
  /** Raw 3-letter company classification code for CIN, or null */
  companyTypeCode: string | null;
  /** Decoded company classification, 'Not applicable', or 'Unknown' */
  companyType: string;
  /** 6-digit ROC serial number for CIN, or 4-digit serial for LLPIN */
  registrationNumber: string | null;
  /** Actionable structural validation errors */
  errors: ValidationIssue[];
  /** Informational warnings (legacy/sub-ROC codes, cross-field historical notes) */
  warnings: ValidationIssue[];
  /** Segment-by-segment breakdown for UI inspection */
  segments: IdentifierSegment[];
  /** Duplicate tracking across the batch */
  isDuplicate: boolean;
  duplicateOfLine: number | null;
  occurrenceCount: number;
}

export interface BatchValidationSummary {
  totalLines: number;
  blankLinesSkipped: number;
  totalChecked: number;
  validCount: number;
  invalidCount: number;
  cinCount: number;
  llpinCount: number;
  unrecognizedCount: number;
  duplicateCount: number;
  warningCount: number;
}

export interface BatchValidationOutput {
  results: ValidationResult[];
  summary: BatchValidationSummary;
  truncated: boolean;
  maxLinesLimit: number;
}
