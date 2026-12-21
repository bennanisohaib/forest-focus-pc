import { z } from 'zod';

const envSchema = z.object({
  FOREST_LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  FOREST_ENABLE_SCREEN_TRACKING: z
    .enum(['true', 'false'])
    .default('true')
    .transform((v) => v === 'true'),
  FOREST_SYNC_API_URL: z.string().url().optional().or(z.literal('')),
  FOREST_SYNC_API_KEY: z.string().optional().or(z.literal('')),
  VITE_DEV_SERVER_URL: z.string().url().optional(),
});

export type AppEnv = z.infer<typeof envSchema>;

let cachedEnv: AppEnv | null = null;

export function loadEnv(): AppEnv {
  if (cachedEnv) return cachedEnv;
  const parsed = envSchema.safeParse({
    FOREST_LOG_LEVEL: process.env.FOREST_LOG_LEVEL,
    FOREST_ENABLE_SCREEN_TRACKING: process.env.FOREST_ENABLE_SCREEN_TRACKING,
    FOREST_SYNC_API_URL: process.env.FOREST_SYNC_API_URL,
    FOREST_SYNC_API_KEY: process.env.FOREST_SYNC_API_KEY,
    VITE_DEV_SERVER_URL: process.env.VITE_DEV_SERVER_URL,
  });
  if (!parsed.success) {
    throw new Error(`Invalid environment configuration: ${parsed.error.message}`);
  }
  cachedEnv = parsed.data;
  return cachedEnv;
}
