import { tauriInvoke } from '../storage/tauri'

/**
 * Encrypts a JSON-serializable object and returns a signed ciphertext envelope.
 * Internally calls the Rust backend to encrypt the data and compute an HMAC signature.
 *
 * @param obj - Any JSON-serializable value to encrypt
 * @param keyB64 - Base64-encoded encryption/signing key
 * @returns A JSON string containing { ciphertext, signature }
 * @throws If the Rust backend encryption or HMAC signing fails
 *
 * @example
 * const encrypted = await encryptJson({ secret: 'data' }, masterKey)
 */
export async function encryptJson(obj: unknown, keyB64: string): Promise<string> {
  const data = JSON.stringify(obj)
  const ciphertext = await tauriInvoke<string>('encrypt_data', { data, keyB64 })
  const signature = await tauriInvoke<string>('hmac_sign_data', { data, keyB64 })
  return JSON.stringify({ ciphertext, signature })
}

/**
 * Decrypts and verifies integrity of a previously encrypted JSON envelope.
 * Parses the envelope, decrypts the ciphertext, verifies the HMAC, and returns the original object.
 *
 * @param encoded - The JSON string envelope from encryptJson ({ ciphertext, signature })
 * @param keyB64 - Base64-encoded key used during encryption
 * @returns The decrypted and verified object
 * @throws If HMAC verification fails, indicating data integrity compromise
 *
 * @example
 * const data = await decryptJson<{ secret: string }>(encrypted, masterKey)
 */
export async function decryptJson<T = any>(encoded: string, keyB64: string): Promise<T> {
  const { ciphertext, signature } = JSON.parse(encoded)
  const data = await tauriInvoke<string>('decrypt_data', { encoded: ciphertext, keyB64 })
  const valid = await tauriInvoke<boolean>('hmac_verify_data', { data, keyB64, signatureB64: signature })
  if (!valid) throw new Error('Integritet podataka kompromitovan - HMAC ne validira')
  return JSON.parse(data)
}

/**
 * Derives a Base64-encoded encryption key from a PIN and a salt using the Rust backend.
 *
 * @param pin - The user's PIN/password
 * @param saltB64 - Base64-encoded cryptographic salt
 * @returns Base64-encoded derived key
 * @throws If the Rust backend key derivation fails
 *
 * @example
 * const key = await deriveKeyB64('1234', salt)
 */
export async function deriveKeyB64(pin: string, saltB64: string): Promise<string> {
  return tauriInvoke<string>('derive_key', { pin, saltB64 })
}

/**
 * Hashes a PIN with a salt using the Rust backend for secure storage.
 *
 * @param pin - The user's PIN to hash
 * @param saltB64 - Base64-encoded cryptographic salt
 * @returns The hashed PIN string
 * @throws If the Rust backend hashing fails
 *
 * @example
 * const hash = await hashPin('1234', salt)
 */
export async function hashPin(pin: string, saltB64: string): Promise<string> {
  return tauriInvoke<string>('hash_pin', { pin, saltB64 })
}

/**
 * Verifies a PIN against a previously computed hash using the Rust backend.
 *
 * @param pin - The user's PIN to verify
 * @param hashStr - The previously hashed PIN string
 * @returns true if the PIN matches the hash, false otherwise
 * @throws If the Rust backend verification fails
 *
 * @example
 * const ok = await verifyPin('1234', storedHash)
 * if (ok) console.log('PIN correct')
 */
export async function verifyPin(pin: string, hashStr: string): Promise<boolean> {
  return tauriInvoke<boolean>('verify_pin', { pin, hashStr })
}

/**
 * Generates a cryptographic salt via the Rust backend.
 *
 * @returns A Base64-encoded random salt string
 * @throws If the Rust backend salt generation fails
 *
 * @example
 * const salt = await generateSalt()
 */
export function generateSalt(): Promise<string> {
  return tauriInvoke<string>('generate_salt')
}

/**
 * Computes an HMAC signature for the given data using the Rust backend.
 *
 * @param data - The data to sign
 * @param keyB64 - Base64-encoded HMAC key
 * @returns Base64-encoded HMAC signature
 * @throws If the Rust backend signing fails
 *
 * @example
 * const sig = await hmacSign('message', key)
 */
export async function hmacSign(data: string, keyB64: string): Promise<string> {
  return tauriInvoke<string>('hmac_sign_data', { data, keyB64 })
}

/**
 * Verifies an HMAC signature against the given data using the Rust backend.
 *
 * @param data - The original data that was signed
 * @param keyB64 - Base64-encoded HMAC key
 * @param signatureB64 - Base64-encoded signature to verify
 * @returns true if the signature is valid, false otherwise
 * @throws If the Rust backend verification fails
 *
 * @example
 * const valid = await hmacVerify('message', key, signature)
 */
export async function hmacVerify(data: string, keyB64: string, signatureB64: string): Promise<boolean> {
  return tauriInvoke<boolean>('hmac_verify_data', { data, keyB64, signatureB64 })
}
