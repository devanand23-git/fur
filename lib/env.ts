import { z } from "zod";

/**
 * Schema describing every environment variable the application needs.
 *
 * Keeping this in one place means:
 *  - We get a clear, typed `env` object to import everywhere.
 *  - Misconfiguration is caught with a helpful error message instead of
 *    a confusing runtime crash deep inside a third-party SDK.
 */
const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),

  CLOUDINARY_CLOUD_NAME: z.string().min(1, "CLOUDINARY_CLOUD_NAME is required"),
  CLOUDINARY_API_KEY: z.string().min(1, "CLOUDINARY_API_KEY is required"),
  CLOUDINARY_API_SECRET: z.string().min(1, "CLOUDINARY_API_SECRET is required"),

  GROQ_API_KEY: z.string().min(1, "GROQ_API_KEY is required"),
  // Optional override for the Groq model name (defaults to llama-3.3-70b-versatile).
  GROQ_MODEL: z.string().optional(),

  // Optional shared secret used to protect simple admin-only API routes
  // (e.g. /api/leads). If unset, those routes remain open - set this in
  // production to lock them down.
  ADMIN_API_TOKEN: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

const parsed = envSchema.safeParse(process.env);

/**
 * Typed access to environment variables.
 *
 * NOTE: this object is populated even when validation fails (with
 * `undefined` for missing keys) so that importing this module never crashes
 * the build. Call `assertEnv()` at the start of any request handler that
 * needs these variables to fail fast with a clear error message.
 */
export const env: Partial<Env> = parsed.success
  ? parsed.data
  : (process.env as unknown as Partial<Env>);

export const envErrors: string[] = parsed.success
  ? []
  : parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`);

/**
 * Throws a descriptive error if any required environment variable is
 * missing or invalid. Safe to call multiple times.
 *
 * Call this at the start of any request handler that relies on `env`
 * fields - after it returns without throwing, those fields are guaranteed
 * to be present at runtime (though TypeScript still sees `env` as
 * `Partial<Env>`; narrow individual fields with a local `const` if needed).
 */
export function assertEnv(): void {
  if (envErrors.length > 0) {
    throw new Error(
      `Missing or invalid environment variables:\n- ${envErrors.join("\n- ")}`
    );
  }
}

/**
 * Validates only a subset of environment variables. Useful for code paths
 * that don't need every variable (e.g. the upload route only needs the
 * Cloudinary credentials).
 */
export function assertEnvKeys(keys: (keyof Env)[]): void {
  const missing = keys.filter((key) => {
    const value = (env as Record<string, string | undefined>)[key];
    return value === undefined || value === "";
  });

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`
    );
  }
}
