export type Role = 'USER' | 'ADMIN';
export type TransactionType = 'DEPOSIT' | 'WITHDRAWAL';
export type TransactionStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface User {
  id: number;
  email: string;
  name: string;
  role: Role;
  balance: number;
}

export interface Transaction {
  id: number;
  amount: number;
  type: TransactionType;
  status: TransactionStatus;
  paymentMethod?: string;
  referenceNumber?: string;
  accountNumber?: string;
  adminRemark?: string;
  createdAt: string;
  user?: User;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface DashboardStats {
  pendingDeposits: number;
  pendingWithdrawals: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  total: number;
  pageSize: number;
  hasNextPage: boolean;
}