import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './user.schema';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './jwt.strategy';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { config } from 'process';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PassportModule } from '@nestjs/passport';

const envFile = `.env.${process.env.NODE_ENV}`;
@Module({
    imports: [
        ConfigModule,
        PassportModule.register({defaultStrategy:'jwt'}),
        // JwtModule.registerAsync({
        //     imports:[ConfigModule]
        // }),
        // MongooseModule.forRoot('mongodb+srv://tabish:<db_password>@tabish.d2ib2ik.mongodb.net/'),
        MongooseModule.forFeature([{name:User.name, schema: UserSchema}]),
        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject:[ConfigService],
            useFactory: (config: ConfigService) => ({
                secret: 'your-super-secret-key-minimum-32-characters-long',
                signOptions: {expiresIn: '1h'},
            }),
        })
    ],
    controllers:[AuthController],
    providers:[AuthService, JwtStrategy],
     exports: [ JwtModule]
})
export class AuthModule {}
