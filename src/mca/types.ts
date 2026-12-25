export type McaUiStatus =
  | 'idle'
  | 'loading'
  | 'verified'
  | 'not_found'
  | 'not_configured'
  | 'unavailable'
  | 'error';

export interface McaEntityDetails {
  companyName: string | null;
  cinOrLlpin: string;
  registrationStatus: string | null;
  registrationDate: string | null;
  companyCategory: string | null;
  companyClass: string | null;
  rocCode: string | null;
  state: string | null;
  registeredAddress: string | null;
  authorizedCapital: string | null;
  paidUpCapital: string | null;
  lastUpdated: string | null;
}

export interface McaVerificationResult {
  identifier: string;
  status: McaUiStatus;
  isLiveVerification: boolean;
  entity: McaEntityDetails | null;
  message: string;
  provider: string | null;
  checkedAt: string;
  cached: boolean;
}
