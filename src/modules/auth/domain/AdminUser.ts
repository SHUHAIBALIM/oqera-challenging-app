export type AdminRole = 'SUPER_ADMIN' | 'ADMIN';

export interface AdminUser {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly role: AdminRole;
  readonly assignedChallengeId?: string;
}

export interface CreateAdminInput {
  readonly name: string;
  readonly email: string;
  readonly password: string;
  readonly assignedChallengeId?: string;
}
