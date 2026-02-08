
export interface Account {
  id: number;
  uid: string;
  pass: string;
  twoFA: string;
  serial: number;
  addedAt: number;
}

export type CopiedType = 'uid' | 'pass' | '2fa' | null;

export interface CopiedState {
  type: CopiedType;
  accountId: number | null;
}

export interface SystemStats {
  total: number;
  today: number;
  lastSync: number;
}
