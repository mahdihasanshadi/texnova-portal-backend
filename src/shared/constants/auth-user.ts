export interface AuthUser {
  id: string;
  email: string;
  role: import('../../domain/enums/user-role.enum').UserRole;
  buyerId: string | null;
  factoryId: string | null;
}
