export const INSTITUTION_TEMPLATES = [
  'COURSE_CENTER',
  'PRIVATE_INSTITUTE',
  'SCHOOL_ACADEMIC',
  'COLLEGE_INSTITUTE',
  'MADRASA',
] as const;

export type InstitutionTemplate = (typeof INSTITUTION_TEMPLATES)[number];

export type AccountClass = 'asset' | 'liability' | 'equity' | 'income' | 'expense';
export type NormalBalance = 'debit' | 'credit';

export type CatalogAccount = {
  code: string;
  name: string;
  nameDr: string;
  parentCode: string | null;
  accountClass: AccountClass;
  accountGroup: string;
  accountType: string;
  normalBalance: NormalBalance;
  description: string;
  isGroup: boolean;
  isPosting: boolean;
  allowReconciliation: boolean;
  currencyCode: string | null;
  templates: InstitutionTemplate[] | 'all';
};

export type MappingDefinition = {
  module: string;
  transactionType: string;
  category: string;
  debitCode: string;
  creditCode: string;
  currencyPolicy: 'base' | 'transaction' | 'cash_by_currency';
  description: string;
};

export type JournalLineInput = {
  accountId: string;
  description?: string;
  debit: string;
  credit: string;
  costCenterId?: string | null;
  departmentId?: string | null;
  branchId?: string | null;
  projectId?: string | null;
  fundId?: string | null;
  partyType?: string | null;
  partyId?: string | null;
};

export type PostJournalInput = {
  tenantId: string;
  userId: string;
  date: string;
  description: string;
  sourceModule: string;
  sourceDocumentId?: string | null;
  postingKind: string;
  referenceType: string;
  currencyCode: string;
  exchangeRate: string;
  branchId?: string | null;
  status?: 'draft' | 'submitted' | 'posted';
  lines: JournalLineInput[];
};
