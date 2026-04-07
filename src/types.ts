export type Role = 'user' | 'assistant' | 'system';

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: Date;
  isSecure?: boolean;
}

export interface UserState {
  isAuthenticated: boolean;
  dni?: string;
  name?: string;
  accounts: Account[];
}

export interface Account {
  id: string;
  iban: string;
  balance: number;
  alias: string;
}

export interface Movement {
  id: string;
  date: string;
  description: string;
  amount: number;
}
