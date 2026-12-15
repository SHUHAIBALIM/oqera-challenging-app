import type { Result } from '../../../shared/domain/Result';
import type { AdminUser, CreateAdminInput } from '../domain/AdminUser';
import type { IAuthService } from '../domain/IAuthService';

export class ManageAdminsUseCase {
  public constructor(private readonly authService: IAuthService) {}

  public list(): Promise<AdminUser[]> {
    return this.authService.listAdmins();
  }

  public create(input: CreateAdminInput): Promise<Result<AdminUser>> {
    return this.authService.createAdmin(input);
  }

  public remove(adminId: string): Promise<Result<void>> {
    return this.authService.removeAdmin(adminId);
  }
}
