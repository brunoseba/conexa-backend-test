import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

type AllConfig = {
  app: {
    env: string;
    port: number;
  };
  database: {
    host: string;
    port: number;
    user: string;
    password: string;
    name: string;
    logging: boolean;
    url?: string;
  };
  auth: {
    jwtSecret: string;
    jwtExpiresIn: string;
  };
};

@Injectable()
export class AppConfigService {
  constructor(private readonly config: ConfigService<AllConfig, true>) {}

  get nodeEnv(): string {
    return this.config.get('app.env', { infer: true });
  }

  get port(): number {
    return this.config.get('app.port', { infer: true });
  }

  get dbHost(): string {
    const dbUrl = this.config.get('database.url', { infer: true });
    if (dbUrl) {
      const url = new URL(dbUrl);
      return url.hostname;
    }
    return this.config.get('database.host', { infer: true });
  }
  
  get dbPort(): number {
    const dbUrl = this.config.get('database.url', { infer: true });
    if (dbUrl) {
      const url = new URL(dbUrl);
      return parseInt(url.port) || 5432;
    }
    return this.config.get('database.port', { infer: true });
  }
  
  get dbUser(): string {
    const dbUrl = this.config.get('database.url', { infer: true });
    if (dbUrl) {
      const url = new URL(dbUrl);
      return url.username;
    }
    return this.config.get('database.user', { infer: true });
  }
  
  get dbPassword(): string {
    const dbUrl = this.config.get('database.url', { infer: true });
    if (dbUrl) {
      const url = new URL(dbUrl);
      return url.password;
    }
    return this.config.get('database.password', { infer: true });
  }
  
  get dbName(): string {
    const dbUrl = this.config.get('database.url', { infer: true });
    if (dbUrl) {
      const url = new URL(dbUrl);
      return url.pathname.substring(1);
    }
    return this.config.get('database.name', { infer: true });
  }
  
  get dbLogging(): boolean {
    return this.config.get('database.logging', { infer: true });
  }

  get jwtSecret(): string {
    return this.config.get('auth.jwtSecret', { infer: true });
  }
  get jwtExpiresIn(): string {
    return this.config.get('auth.jwtExpiresIn', { infer: true });
  }
}