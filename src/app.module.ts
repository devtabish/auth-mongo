import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ConfigModule} from '@nestjs/config';
import { JwtStrategy } from './auth/jwt.strategy';

const envFile = `.env`;

@Module({
  imports: [
    ConfigModule.forRoot({isGlobal:true, envFilePath: `.env`,ignoreEnvFile:false}),
    MongooseModule.forRoot('mongodb://tabish:tabish123@ac-xgr5eao-shard-00-00.d2ib2ik.mongodb.net:27017,ac-xgr5eao-shard-00-01.d2ib2ik.mongodb.net:27017,ac-xgr5eao-shard-00-02.d2ib2ik.mongodb.net:27017/?ssl=true&replicaSet=atlas-pc2huf-shard-0&authSource=admin&appName=tabish'),
    AuthModule,
  ],
  controllers: [AppController],
  providers: [AppService,JwtStrategy],
})
export class AppModule {}
