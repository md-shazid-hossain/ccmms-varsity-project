import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { AccountsModule } from './accounts/accounts.module';
import { SettingsModule } from './settings/settings.module';
import { AttachmentsModule } from './attachments/attachments.module';
import { ComplaintsModule } from './complaints/complaints.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.get<string>('DATABASE_URL'),
        ssl: config.get<string>('DB_SSL') === 'false' ? false : { rejectUnauthorized: false },

        // Discover all entity classes
        entities: [__dirname + '/**/*.entity{.ts,.js}'],

        autoLoadEntities: true,
        synchronize: config.get('NODE_ENV') === 'development',
      }),
    }),

    AuthModule,
    AccountsModule,
    SettingsModule,
    AttachmentsModule,
    ComplaintsModule,
  ],
})
export class AppModule {}
