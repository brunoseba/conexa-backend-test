import { UserRole } from '../../common/enums/user-role.enum';

export interface UserCreateData {
  email: string;
  passwordHash: string;
  role: UserRole;
}

export interface UserUpdateData {
  email?: string;
  passwordHash?: string;
  role?: UserRole;
}

export interface AuthResponse {
  access_token: string;
  user?: {
    id: string;
    email: string;
    role: UserRole;
  };
}
