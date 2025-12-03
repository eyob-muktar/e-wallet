import { JWTPayload } from 'src/auth/jwt-payload';

declare module '@nestjs/common' {
  export interface RequestPayload extends Body {
    user: JWTPayload;
  }
}
