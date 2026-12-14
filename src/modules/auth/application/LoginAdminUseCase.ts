import type { UseCase } from '../../../shared/application/UseCase';
import type { Result } from '../../../shared/domain/Result';
import type { AdminUser } from '../domain/AdminUser';
import type { IAuthService, LoginCredentials } from '../domain/IAuthService';

export class LoginAdminUseCase implements UseCase<LoginCredentials, Result<AdminUser>> {
  public constructor(private readonly authService: IAuthService) {}

  public async execute(input: LoginCredentials): Promise<Result<AdminUser>> {
    return this.authService.login(input);
  }
}
