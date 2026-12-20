import { webcrypto } from "node:crypto";

const password = process.argv[2];
if (!password || password.length < 8) {
  console.error("Usage: npm run admin:hash -- \"<password-min-8-chars>\"");
  process.exit(1);
}

const iterations = 100_000;
const salt = webcrypto.getRandomValues(new Uint8Array(16));
const keyMaterial = await webcrypto.subtle.importKey(
  "raw",
  new TextEncoder().encode(password),
  "PBKDF2",
  false,
  ["deriveBits"],
);
const derived = new Uint8Array(
  await webcrypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    keyMaterial,
    256,
  ),
);

const toBase64Url = (bytes) =>
  Buffer.from(bytes)
    .toString("base64")
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");

console.log(`pbkdf2$${iterations}$${toBase64Url(salt)}$${toBase64Url(derived)}`);
