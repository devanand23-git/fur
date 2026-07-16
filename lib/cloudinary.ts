import { v2 as cloudinary } from "cloudinary";
import { env } from "./env";

/**
 * Configured Cloudinary SDK instance.
 *
 * Configuration is applied lazily (on first import of this module) using
 * whatever credentials are currently present in `process.env`. If the
 * credentials are missing, calls to the Cloudinary API will fail with a
 * clear error from the SDK itself - routes that use this client should call
 * `assertEnvKeys` from `lib/env` first to fail fast with a friendlier
 * message.
 */
cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
  secure: true,
});

export default cloudinary;
