/**
 * Credential Manager Module
 * Handles secure storage and retrieval of API credentials
 * Supports encryption/decryption of sensitive data
 */

import crypto from "crypto";

const ENCRYPTION_ALGORITHM = "aes-256-gcm";
const ENCRYPTION_KEY = process.env.CREDENTIAL_ENCRYPTION_KEY || "default-insecure-key-change-in-production";

export interface StoredCredential {
  serviceName: string;
  credentialType: string;
  encryptedValue: string;
  iv: string;
  authTag: string;
}

export interface CredentialMetadata {
  serviceName: string;
  credentialType: string;
  isActive: boolean;
  lastUsedAt?: Date;
  createdAt: Date;
}

/**
 * Encrypt a credential value
 */
export function encryptCredential(value: string): StoredCredential {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(
    ENCRYPTION_ALGORITHM,
    Buffer.from(ENCRYPTION_KEY.padEnd(32, "0").slice(0, 32)),
    iv
  );

  let encrypted = cipher.update(value, "utf8", "hex");
  encrypted += cipher.final("hex");

  const authTag = cipher.getAuthTag();

  return {
    serviceName: "",
    credentialType: "",
    encryptedValue: encrypted,
    iv: iv.toString("hex"),
    authTag: authTag.toString("hex"),
  };
}

/**
 * Decrypt a credential value
 */
export function decryptCredential(stored: StoredCredential): string {
  const decipher = crypto.createDecipheriv(
    ENCRYPTION_ALGORITHM,
    Buffer.from(ENCRYPTION_KEY.padEnd(32, "0").slice(0, 32)),
    Buffer.from(stored.iv, "hex")
  );

  decipher.setAuthTag(Buffer.from(stored.authTag, "hex"));

  let decrypted = decipher.update(stored.encryptedValue, "hex", "utf8");
  decrypted += decipher.final("utf8");

  return decrypted;
}

/**
 * Validate credential format for a service
 */
export function validateCredentialFormat(
  serviceName: string,
  credential: string
): { valid: boolean; error?: string } {
  const validations: Record<string, (cred: string) => boolean> = {
    "google-news": (cred) => cred.length > 10 && !cred.includes(" "),
    "product-hunt": (cred) => cred.length > 10,
    "techcrunch": (cred) => cred.length > 10,
    "venturebeat": (cred) => cred.length > 10,
    "ycombinat": (cred) => cred.length > 10,
    "eleven-labs": (cred) => cred.length > 10 && cred.startsWith("sk-"),
    "hacker-news": (cred) => true, // No credentials required
    "github": (cred) => cred.length > 10 && cred.startsWith("ghp_"),
  };

  const validator = validations[serviceName];
  if (!validator) {
    return { valid: false, error: `Unknown service: ${serviceName}` };
  }

  if (!validator(credential)) {
    return { valid: false, error: `Invalid credential format for ${serviceName}` };
  }

  return { valid: true };
}

/**
 * Get credential requirements for a service
 */
export function getCredentialRequirements(serviceName: string): {
  serviceName: string;
  displayName: string;
  credentialType: string;
  signupUrl: string;
  docsUrl: string;
  example: string;
  required: boolean;
} {
  const requirements: Record<
    string,
    {
      serviceName: string;
      displayName: string;
      credentialType: string;
      signupUrl: string;
      docsUrl: string;
      example: string;
      required: boolean;
    }
  > = {
    "google-news": {
      serviceName: "google-news",
      displayName: "Google News API",
      credentialType: "api_key",
      signupUrl: "https://newsapi.org/register",
      docsUrl: "https://newsapi.org/docs",
      example: "abc123def456...",
      required: true,
    },
    "product-hunt": {
      serviceName: "product-hunt",
      displayName: "Product Hunt API",
      credentialType: "api_key",
      signupUrl: "https://www.producthunt.com/api",
      docsUrl: "https://api.producthunt.com/v2/docs",
      example: "ph_...",
      required: true,
    },
    "techcrunch": {
      serviceName: "techcrunch",
      displayName: "TechCrunch API",
      credentialType: "api_key",
      signupUrl: "https://techcrunch.com/api",
      docsUrl: "https://techcrunch.com/api/docs",
      example: "tc_...",
      required: false,
    },
    "venturebeat": {
      serviceName: "venturebeat",
      displayName: "VentureBeat API",
      credentialType: "api_key",
      signupUrl: "https://venturebeat.com/api",
      docsUrl: "https://venturebeat.com/api/docs",
      example: "vb_...",
      required: false,
    },
    "ycombinat": {
      serviceName: "ycombinat",
      displayName: "Y Combinator API",
      credentialType: "api_key",
      signupUrl: "https://www.ycombinator.com/api",
      docsUrl: "https://www.ycombinator.com/api/docs",
      example: "yc_...",
      required: false,
    },
    "eleven-labs": {
      serviceName: "eleven-labs",
      displayName: "11Labs API",
      credentialType: "api_key",
      signupUrl: "https://elevenlabs.io/api",
      docsUrl: "https://elevenlabs.io/docs/api",
      example: "sk_...",
      required: true,
    },
    "github": {
      serviceName: "github",
      displayName: "GitHub API",
      credentialType: "api_key",
      signupUrl: "https://github.com/settings/tokens",
      docsUrl: "https://docs.github.com/en/rest",
      example: "ghp_...",
      required: false,
    },
  };

  return (
    requirements[serviceName] || {
      serviceName,
      displayName: serviceName,
      credentialType: "api_key",
      signupUrl: "",
      docsUrl: "",
      example: "",
      required: false,
    }
  );
}

/**
 * List all available credential services
 */
export function listAvailableServices(): Array<{
  serviceName: string;
  displayName: string;
  required: boolean;
}> {
  return [
    { serviceName: "google-news", displayName: "Google News API", required: true },
    { serviceName: "product-hunt", displayName: "Product Hunt API", required: true },
    { serviceName: "techcrunch", displayName: "TechCrunch API", required: false },
    { serviceName: "venturebeat", displayName: "VentureBeat API", required: false },
    { serviceName: "ycombinat", displayName: "Y Combinator API", required: false },
    { serviceName: "eleven-labs", displayName: "11Labs API", required: true },
    { serviceName: "github", displayName: "GitHub API", required: false },
  ];
}
