import type { Result } from '../../../shared/domain/Result';
import type { AdminUser, CreateAdminInput } from './AdminUser';

export interface LoginCredentials {
  readonly email: string;
  readonly password: string;
}

export interface IAuthService {
  login(credentials: LoginCredentials): Promise<Result<AdminUser>>;
  logout(): Promise<void>;
  getCurrentAdmin(): AdminUser | null;
  listAdmins(): Promise<AdminUser[]>;
  createAdmin(input: CreateAdminInput): Promise<Result<AdminUser>>;
  removeAdmin(adminId: string): Promise<Result<void>>;
}
