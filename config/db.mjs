import pg from "pg";

const connectionString = process.env.DB_URL;

const poolConfig = {
  max: 20,
  connectionTimeoutMillis: 0,
  idleTimeoutMillis: 0,
};

if (connectionString) {
  poolConfig.connectionString = connectionString;
  poolConfig.ssl = { rejectUnauthorized: false };
} else {
  poolConfig.host = process.env.DB_HOST;
  poolConfig.port = Number(process.env.DB_PORT);
  poolConfig.user = process.env.DB_USER;
  poolConfig.password = process.env.DB_PASSWORD;
  poolConfig.database = process.env.DB_NAME;
}

export const pool = new pg.Pool(poolConfig);
