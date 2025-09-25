import { plainToInstance } from 'class-transformer';
import { IsBooleanString, IsEnum, IsInt, IsOptional, IsString, Min, validateSync } from 'class-validator';

class EnvironmentVariables {
  @IsOptional()
  @IsEnum(['development', 'test', 'production'], { message: 'NODE_ENV must be development|test|production' })
  NODE_ENV?: string = 'development';

  @IsInt()
  @Min(1)
  PORT!: number;

  @IsString() DB_HOST!: string;
  @IsInt() DB_PORT!: number;
  @IsString() DB_USER!: string;
  @IsString() DB_PASSWORD!: string;
  @IsString() DB_NAME!: string;

  @IsOptional()
  @IsBooleanString()
  DB_LOGGING?: string;

  @IsString() JWT_SECRET!: string;

  @IsOptional()
  @IsString()
  JWT_EXPIRES_IN?: string;
}

export function validateEnv(config: Record<string, unknown>) {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validated, { skipMissingProperties: false });
  if (errors.length) {
    throw new Error(
      errors
        .map((e) => Object.values(e.constraints ?? {}).join(', '))
        .join('; ')
    );
  }
  return validated;
}