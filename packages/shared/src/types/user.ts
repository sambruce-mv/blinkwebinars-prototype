export enum Role {
  USER = 'USER',
  ADMIN = 'ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN',
}

export enum AuthProvider {
  EMAIL = 'EMAIL',
  GOOGLE = 'GOOGLE',
  APPLE = 'APPLE',
}

export interface User {
  id: string;
  email: string;
  displayName: string | null;
  photoUrl: string | null;
  role: Role;
  authProvider: AuthProvider;
  authUid: string;
  createdAt: Date;
  updatedAt: Date;
}
