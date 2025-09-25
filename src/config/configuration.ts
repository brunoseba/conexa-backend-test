export default () => ({
    app: {
      env: process.env.NODE_ENV || 'development',
      port: Number(process.env.PORT ?? 3000),
    },
    database: {
      host: process.env.DB_HOST ?? 'localhost',
      port: Number(process.env.DB_PORT ?? 5432),
      user: process.env.DB_USER ?? 'postgres',
      password: process.env.DB_PASSWORD ?? 'postgres',
      name: process.env.DB_NAME ?? 'conexa_movies',
      logging: (process.env.DB_LOGGING ?? 'false').toLowerCase() === 'true',
      url: process.env.DATABASE_URL,
    },
    auth: {
      jwtSecret: process.env.JWT_SECRET ?? 'change-me',
      jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '1h',
    },
  });