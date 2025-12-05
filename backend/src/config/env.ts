export const env = {
  port: process.env.PORT ? Number(process.env.PORT) : undefined,
  nodeEnv: process.env.NODE_ENV ?? "development",
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET ?? "dev-access-secret",
  mongoUri: process.env.MONGO_URI ?? "mongodb://localhost:27017/securite",
};