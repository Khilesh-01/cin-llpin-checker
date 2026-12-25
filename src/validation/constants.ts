export type StateCodeStatus = 'active' | 'legacy' | 'alternate' | 'sub-roc';

export interface StateCodeInfo {
  code: string;
  name: string;
  status: StateCodeStatus;
  note?: string;
}

export type CompanyTypeStatus = 'active' | 'legacy';

export interface CompanyTypeInfo {
  code: string;
  label: string;
  description: string;
  status: CompanyTypeStatus;
  note?: string;
}

/**
 * Earliest corporate registration statute in India:
 * The Joint Stock Companies Act, 1850.
 */
export const MIN_INCORPORATION_YEAR = 1850;

/**
 * Year the Companies Act, 2013 provisions for One Person Company (OPC)
 * came into force (1 April 2014).
 */
export const OPC_INTRODUCTION_YEAR = 2014;

/**
 * Year Telangana was formed as a separate state (2 June 2014).
 */
export const TELANGANA_FORMATION_YEAR = 2014;

/**
 * Maximum safe batch line count processed in a single client-side run
 * to prevent accidental browser freezes on huge pasted files.
 */
export const MAX_BATCH_LINES = 5000;

/**
 * Maximum character length inspected per line before flagging as oversized.
 */
export const MAX_LINE_LENGTH = 200;

/**
 * Authoritative / documented MCA CIN state & ROC jurisdiction codes (positions 7–8).
 *
 * Includes active state/UT codes, historical/legacy codes retained by older
 * registrations, and recognized sub-ROC jurisdiction codes (e.g., PN, TZ).
 * Ambiguous or unverified aliases are intentionally excluded rather than guessed.
 */
export const MCA_STATE_CODES: Record<string, StateCodeInfo> = {
  AN: { code: 'AN', name: 'Andaman and Nicobar Islands', status: 'active' },
  AP: { code: 'AP', name: 'Andhra Pradesh', status: 'active' },
  AD: {
    code: 'AD',
    name: 'Andhra Pradesh',
    status: 'alternate',
    note: 'Alternate/newer ROC code used alongside AP for Andhra Pradesh registrations.',
  },
  AR: { code: 'AR', name: 'Arunachal Pradesh', status: 'active' },
  AS: { code: 'AS', name: 'Assam', status: 'active' },
  BR: { code: 'BR', name: 'Bihar', status: 'active' },
  BH: {
    code: 'BH',
    name: 'Bihar',
    status: 'legacy',
    note: 'Legacy code retained on older Bihar registrations; newer registrations use BR.',
  },
  CH: { code: 'CH', name: 'Chandigarh', status: 'active' },
  CT: {
    code: 'CT',
    name: 'Chhattisgarh',
    status: 'active',
    note: 'Standard MCA/GST code for Chhattisgarh (CG also appears in some references/records).',
  },
  CG: {
    code: 'CG',
    name: 'Chhattisgarh',
    status: 'alternate',
    note: 'Alternate code appearing in some Chhattisgarh records/references alongside CT.',
  },
  DD: {
    code: 'DD',
    name: 'Daman and Diu',
    status: 'legacy',
    note: 'Historical UT code; merged with Dadra and Nagar Haveli in January 2020.',
  },
  DN: {
    code: 'DN',
    name: 'Dadra and Nagar Haveli',
    status: 'legacy',
    note: 'Historical UT code; merged with Daman and Diu in January 2020.',
  },
  DL: { code: 'DL', name: 'Delhi', status: 'active' },
  GA: { code: 'GA', name: 'Goa', status: 'active' },
  GJ: { code: 'GJ', name: 'Gujarat', status: 'active' },
  HP: { code: 'HP', name: 'Himachal Pradesh', status: 'active' },
  HR: { code: 'HR', name: 'Haryana', status: 'active' },
  JH: { code: 'JH', name: 'Jharkhand', status: 'active' },
  JK: { code: 'JK', name: 'Jammu and Kashmir', status: 'active' },
  KA: { code: 'KA', name: 'Karnataka', status: 'active' },
  KL: { code: 'KL', name: 'Kerala', status: 'active' },
  LA: { code: 'LA', name: 'Ladakh', status: 'active' },
  LD: { code: 'LD', name: 'Lakshadweep', status: 'active' },
  MH: { code: 'MH', name: 'Maharashtra', status: 'active' },
  PN: {
    code: 'PN',
    name: 'Maharashtra (ROC Pune)',
    status: 'sub-roc',
    note: 'Sub-ROC jurisdiction code used for companies registered under ROC Pune, Maharashtra.',
  },
  ML: { code: 'ML', name: 'Meghalaya', status: 'active' },
  MN: { code: 'MN', name: 'Manipur', status: 'active' },
  MP: { code: 'MP', name: 'Madhya Pradesh', status: 'active' },
  MZ: { code: 'MZ', name: 'Mizoram', status: 'active' },
  MI: {
    code: 'MI',
    name: 'Mizoram',
    status: 'legacy',
    note: 'Legacy/alternate code for Mizoram; MZ is the standard modern code.',
  },
  NL: { code: 'NL', name: 'Nagaland', status: 'active' },
  OD: {
    code: 'OD',
    name: 'Odisha',
    status: 'active',
    note: 'Updated code for Odisha; older registrations may retain OR.',
  },
  OR: {
    code: 'OR',
    name: 'Odisha',
    status: 'legacy',
    note: 'Legacy code (formerly Orissa); newer registrations use OD.',
  },
  PB: { code: 'PB', name: 'Punjab', status: 'active' },
  PY: { code: 'PY', name: 'Puducherry', status: 'active' },
  RJ: { code: 'RJ', name: 'Rajasthan', status: 'active' },
  SK: { code: 'SK', name: 'Sikkim', status: 'active' },
  TN: { code: 'TN', name: 'Tamil Nadu', status: 'active' },
  TZ: {
    code: 'TZ',
    name: 'Tamil Nadu (ROC Coimbatore)',
    status: 'sub-roc',
    note: 'Sub-ROC jurisdiction code used for companies registered under ROC Coimbatore, Tamil Nadu.',
  },
  TR: { code: 'TR', name: 'Tripura', status: 'active' },
  TS: {
    code: 'TS',
    name: 'Telangana',
    status: 'active',
    note: 'Standard code for Telangana registrations (TG also appears in transitional/older records).',
  },
  TG: {
    code: 'TG',
    name: 'Telangana',
    status: 'alternate',
    note: 'Alternate/transitional code for Telangana alongside TS.',
  },
  UP: { code: 'UP', name: 'Uttar Pradesh', status: 'active' },
  UT: {
    code: 'UT',
    name: 'Uttarakhand',
    status: 'active',
    note: 'Current MCA code for Uttarakhand; legacy registrations may retain UR.',
  },
  UR: {
    code: 'UR',
    name: 'Uttarakhand',
    status: 'legacy',
    note: 'Legacy code (formerly Uttaranchal); newer registrations use UT.',
  },
  WB: { code: 'WB', name: 'West Bengal', status: 'active' },
};

/**
 * MCA CIN company classification / ownership codes (positions 13–15).
 */
export const MCA_COMPANY_TYPES: Record<string, CompanyTypeInfo> = {
  PLC: {
    code: 'PLC',
    label: 'Public Limited Company',
    description: 'Public company limited by shares.',
    status: 'active',
  },
  PTC: {
    code: 'PTC',
    label: 'Private Limited Company',
    description: 'Private company limited by shares.',
    status: 'active',
  },
  OPC: {
    code: 'OPC',
    label: 'One Person Company',
    description: 'Private company with a single member (introduced under the Companies Act, 2013).',
    status: 'active',
  },
  GOI: {
    code: 'GOI',
    label: 'Government of India Company',
    description: 'Central Government company (51% or more paid-up capital held by the Central Government).',
    status: 'active',
  },
  SGC: {
    code: 'SGC',
    label: 'State Government Company',
    description: 'State Government company (51% or more paid-up capital held by a State Government).',
    status: 'active',
  },
  FTC: {
    code: 'FTC',
    label: 'Subsidiary of Foreign Company',
    description: 'Indian subsidiary incorporated by a foreign body corporate.',
    status: 'active',
  },
  NPL: {
    code: 'NPL',
    label: 'Not-for-Profit / Section 8 Company',
    description: 'Licensed non-profit company under Section 8 (formerly Section 25) of the Companies Act.',
    status: 'active',
  },
  FLC: {
    code: 'FLC',
    label: 'Financial Leasing Company (Public)',
    description: 'Public company registered specifically for financial leasing activities.',
    status: 'active',
  },
  GAP: {
    code: 'GAP',
    label: 'General Association (Public)',
    description: 'Public general association entity classification.',
    status: 'active',
  },
  GAT: {
    code: 'GAT',
    label: 'General Association (Private)',
    description: 'Private general association entity classification.',
    status: 'active',
  },
  ULL: {
    code: 'ULL',
    label: 'Public Unlimited Liability Company',
    description: 'Public company with unlimited member liability.',
    status: 'active',
  },
  ULT: {
    code: 'ULT',
    label: 'Private Unlimited Liability Company',
    description: 'Private company with unlimited member liability.',
    status: 'active',
  },
  ULC: {
    code: 'ULC',
    label: 'Unlimited Liability Company',
    description: 'Legacy/variant unlimited liability classification appearing in some MCA references alongside ULL/ULT.',
    status: 'legacy',
    note: 'Legacy/variant code. Standard MCA CIN classification distinguishes ULL (public) and ULT (private).',
  },
};

export const EXAMPLE_IDENTIFIERS = [
  {
    value: 'L22210MH1995PLC084781',
    note: 'Valid listed public company CIN (Maharashtra, 1995)',
  },
  {
    value: 'L85110KA1981PLC013115',
    note: 'Valid listed public company CIN (Karnataka, 1981)',
  },
  {
    value: 'u72900dl2019opc345678',
    note: 'Lowercase valid One Person Company CIN (Delhi, 2019)',
  },
  {
    value: '  U74999OR2012PTC015432  ',
    note: 'Whitespace-padded CIN with legacy Odisha code (OR)',
  },
  {
    value: 'U40100DL1975GOI007966',
    note: 'Valid Government of India company CIN (Delhi, 1975)',
  },
  {
    value: 'AAA-0001',
    note: 'Valid LLPIN format',
  },
  {
    value: 'aas-2513',
    note: 'Lowercase valid LLPIN format',
  },
  {
    value: 'L22210MH1995PLC084781',
    note: 'Duplicate entry (flagged automatically)',
  },
  {
    value: 'X74999ZZ2099XYZ000000',
    note: 'Invalid CIN with multiple component errors',
  },
  {
    value: 'AAA0001',
    note: 'Invalid LLPIN (missing hyphen separator)',
  },
];

export const STATE_CODES_LIST: StateCodeInfo[] = Object.values(MCA_STATE_CODES).sort((a, b) =>
  a.code.localeCompare(b.code),
);

export const COMPANY_TYPES_LIST: CompanyTypeInfo[] = Object.values(MCA_COMPANY_TYPES).sort((a, b) =>
  a.code.localeCompare(b.code),
);
