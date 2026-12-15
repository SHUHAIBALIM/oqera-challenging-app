import { DomainError } from '../../../shared/domain/DomainError';
import { Result } from '../../../shared/domain/Result';
import type { IKeyValueStorage } from '../../../shared/infrastructure/LocalStorageAdapter';
import type { AdminUser, CreateAdminInput } from '../domain/AdminUser';
import type { IAuthService, LoginCredentials } from '../domain/IAuthService';

const SESSION_KEY = 'oqera_admin_session_v2';
const ADMINS_KEY = 'oqera_admins_v2';

interface StoredAdminRecord extends AdminUser {
  password: string;
}

const SEED_ADMINS: StoredAdminRecord[] = [
  {
    id: 'adm_super_1',
    name: 'OQERA Super Admin',
    email: 'superadmin@oqera.org',
    password: 'super123',
    role: 'SUPER_ADMIN',
  },
  {
    id: 'adm_std_1',
    name: 'Kanhangad Division Admin',
    email: 'admin@oqera.org',
    password: 'admin123',
    role: 'ADMIN',
    assignedChallengeId: 'chal-biryani-kanhangad-2026',
  },
];

export class LocalAdminAuthService implements IAuthService {
  public constructor(private readonly storage: IKeyValueStorage) {
    this.ensureSeeded();
  }

  private ensureSeeded(): void {
    if (!this.storage.getItem(ADMINS_KEY)) {
      this.storage.setItem(ADMINS_KEY, JSON.stringify(SEED_ADMINS));
    }
  }

  private readAdmins(): StoredAdminRecord[] {
    const raw = this.storage.getItem(ADMINS_KEY);
    return raw ? (JSON.parse(raw) as StoredAdminRecord[]) : SEED_ADMINS;
  }

  private writeAdmins(admins: StoredAdminRecord[]): void {
    this.storage.setItem(ADMINS_KEY, JSON.stringify(admins));
  }

  public async login(credentials: LoginCredentials): Promise<Result<AdminUser>> {
    const email = credentials.email.trim().toLowerCase();
    const password = credentials.password;

    const found = this.readAdmins().find(
      (a) => a.email.toLowerCase() === email && a.password === password
    );

    if (!found) {
      return Result.fail(
        new DomainError('AUTH_INVALID_CREDENTIALS', 'Invalid admin email or password.')
      );
    }

    const user: AdminUser = {
      id: found.id,
      name: found.name,
      email: found.email,
      role: found.role,
      assignedChallengeId: found.assignedChallengeId,
    };
    this.storage.setItem(SESSION_KEY, JSON.stringify(user));
    return Result.ok(user);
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

  public async listAdmins(): Promise<AdminUser[]> {
    return this.readAdmins().map(({ password: _p, ...rest }) => rest);
  }

  public async createAdmin(input: CreateAdminInput): Promise<Result<AdminUser>> {
    const email = input.email.trim().toLowerCase();
    if (!input.name.trim() || !email || input.password.length < 4) {
      return Result.fail(
        new DomainError('ADMIN_INVALID_INPUT', 'Name, valid email, and password (4+ chars) required.')
      );
    }

    const admins = this.readAdmins();
    if (admins.some((a) => a.email.toLowerCase() === email)) {
      return Result.fail(new DomainError('ADMIN_DUPLICATE_EMAIL', 'Admin email already exists.'));
    }

    const record: StoredAdminRecord = {
      id: `adm_${Date.now().toString(36)}`,
      name: input.name.trim(),
      email,
      password: input.password,
      role: 'ADMIN',
      assignedChallengeId: input.assignedChallengeId,
    };
    admins.push(record);
    this.writeAdmins(admins);

    const { password: _p, ...user } = record;
    return Result.ok(user);
  }

  public async removeAdmin(adminId: string): Promise<Result<void>> {
    const admins = this.readAdmins();
    const target = admins.find((a) => a.id === adminId);
    if (!target) {
      return Result.fail(new DomainError('ADMIN_NOT_FOUND', 'Admin not found.'));
    }
    if (target.role === 'SUPER_ADMIN') {
      return Result.fail(new DomainError('ADMIN_CANNOT_DELETE_SUPER', 'Cannot delete Super Admin.'));
    }
    this.writeAdmins(admins.filter((a) => a.id !== adminId));
    return Result.ok(undefined);
  }
}
