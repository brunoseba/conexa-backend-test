import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppLoggerService } from './app-logger.service';

@Module({
  imports: [ConfigModule],
  providers: [AppLoggerService],
  exports: [AppLoggerService],
})
export class LoggerModule {}

export const LOGGING_CONFIG = {
  elasticsearch: {
    enabled: process.env.ELASTICSEARCH_ENABLED === 'true',
    node: process.env.ELASTICSEARCH_NODE || 'http://localhost:9200',
    index: process.env.ELASTICSEARCH_INDEX || 'conexa-movies-logs',
    username: process.env.ELASTICSEARCH_USERNAME,
    password: process.env.ELASTICSEARCH_PASSWORD,
  },

  cloud: {
    enabled: process.env.CLOUD_LOGGING_ENABLED === 'true',
    service: process.env.CLOUD_LOGGING_SERVICE || 'render', // render, aws, gcp, azure
    apiKey: process.env.CLOUD_LOGGING_API_KEY,
    endpoint: process.env.CLOUD_LOGGING_ENDPOINT,
  },

  docker: {
    enabled: process.env.DOCKER_LOGGING_ENABLED === 'true',
    driver: process.env.DOCKER_LOGGING_DRIVER || 'json-file',
    maxSize: process.env.DOCKER_LOGGING_MAX_SIZE || '10m',
    maxFiles: process.env.DOCKER_LOGGING_MAX_FILES || '3',
  },

  general: {
    level: process.env.LOG_LEVEL || 'info',
    format: process.env.LOG_FORMAT || 'json', // json, pretty
    includeStack: process.env.LOG_INCLUDE_STACK === 'true',
    correlationId: process.env.LOG_CORRELATION_ID === 'true',
  },
};
export const ENVIRONMENT_CONFIGS = {
  development: {
    level: 'debug',
    format: 'pretty',
    includeStack: true,
    correlationId: true,
  },
  production: {
    level: 'info',
    format: 'json',
    includeStack: false,
    correlationId: true,
  },
  test: {
    level: 'error',
    format: 'json',
    includeStack: false,
    correlationId: false,
  },
};
