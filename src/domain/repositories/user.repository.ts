import { User } from '../entities/user.entity';
import { UserRole } from '../enums/user-role.enum';

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export interface CreateUserInput {
  email: string;
  passwordHash: string;
  name: string;
  role: UserRole;
  buyerId?: string | null;
  factoryId?: string | null;
}

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findClientUsersByBuyerId(buyerId: string): Promise<User[]>;
  create(input: CreateUserInput): Promise<User>;
}
