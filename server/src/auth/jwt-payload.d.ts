import { Roles } from '@prisma/client';

export interface JWTPayload {
  id: number;
  type?: string;
  refreshToken?: string;
  role?: Roles;
}
