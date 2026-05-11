import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(readonly configService: ConfigService) {
    // Get secret with a fallback and validation
    const jwtSecret = 'your-super-secret-key-minimum-32-characters-long';
    
    // Add debugging
    console.log('JWT_SECRET value:', jwtSecret);
    
    if (!jwtSecret) {
      throw new Error(
        'JWT_SECRET is not defined in environment variables.\n' +
        'Please check your .env file and ensure ConfigModule is properly configured.'
      );
    }
    
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: jwtSecret,
      ignoreExpiration: false,
    });
  }

  async validate(payload: any) {
    return { userId: payload.sub, email: payload.email };
  }
}