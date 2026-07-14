import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserRole } from '../../domain/enums/user-role.enum';
import { AuthUser } from '../../shared/constants/auth-user';

interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  buyerId: string | null;
  factoryId: string | null;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_SECRET', 'texnova-dev-jwt-secret'),
    });
  }

  validate(payload: JwtPayload): AuthUser {
    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      buyerId: payload.buyerId,
      factoryId: payload.factoryId,
    };
  }
}
