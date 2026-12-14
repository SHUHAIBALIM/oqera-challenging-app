import { DomainError } from '../../../shared/domain/DomainError';
import { Result } from '../../../shared/domain/Result';
import type { IKeyValueStorage } from '../../../shared/infrastructure/LocalStorageAdapter';
import type { AdminUser } from '../domain/AdminUser';
import type { IAuthService, LoginCredentials } from '../domain/IAuthService';

const SESSION_KEY = 'oqera_admin_session_v1';

export class LocalAdminAuthService implements IAuthService {
  public constructor(private readonly storage: IKeyValueStorage) {}

  public async login(credentials: LoginCredentials): Promise<Result<AdminUser>> {
    const email = credentials.email.trim().toLowerCase();
    const password = credentials.password;

    if (email === 'admin@oqera.org' && password === 'admin123') {
      const user: AdminUser = {
        id: 'adm_1',
        name: 'Organizing Committee Admin',
        email: 'admin@oqera.org',
        role: 'SUPER_ADMIN',
      };
      this.storage.setItem(SESSION_KEY, JSON.stringify(user));
      return Result.ok(user);
    }

    return Result.fail(
      new DomainError('AUTH_INVALID_CREDENTIALS', 'Invalid admin email or password.')
    );
  }

  public async logout(): Promise<void> {
    this.storage.setItem(SESSION_KEY, '');
  }

  public getCurrentAdmin(): AdminUser | null {
    const raw = this.storage.getItem(SESSION_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AdminUser;
    } catch {
      return null;
    }
  }
}
