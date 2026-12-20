import { env } from "cloudflare:workers";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";

type PortfolioBindings = {
  DB?: D1Database;
  MEDIA?: R2Bucket;
};

export function getDb() {
  const bindings = env as unknown as PortfolioBindings;

  if (!bindings.DB) {
    throw new Error(
      "Cloudflare D1 binding `DB` is unavailable. Set the `d1` field in .openai/hosting.json to `DB` or let your control plane inject the real binding values before using the database.",
    );
  }

  return drizzle(bindings.DB, { schema });
}

export function getOptionalDb() {
  const bindings = env as unknown as PortfolioBindings;
  return bindings.DB ? drizzle(bindings.DB, { schema }) : null;
}

export function getMediaBucket() {
  const bindings = env as unknown as PortfolioBindings;

  if (!bindings.MEDIA) {
    throw new Error(
      "Cloudflare R2 binding `MEDIA` is unavailable. Set the `r2` field in .openai/hosting.json to `MEDIA` or let your control plane inject the real binding values before using object storage.",
    );
  }

  return bindings.MEDIA;
}

export function getOptionalMediaBucket() {
  const bindings = env as unknown as PortfolioBindings;
  return bindings.MEDIA ?? null;
}
