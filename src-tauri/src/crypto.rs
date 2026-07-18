use aes_gcm::{Aes256Gcm, Key, Nonce};
use aes_gcm::aead::{Aead, KeyInit};
use base64::{engine::general_purpose::STANDARD as BASE64, Engine};
use rand::RngCore;
use sha2::Sha256;

pub fn generate_salt() -> String {
    let mut salt = [0u8; 16];
    rand::rngs::OsRng.fill_bytes(&mut salt);
    BASE64.encode(salt)
}

pub fn encrypt(plaintext: &str, key: &[u8; 32]) -> Result<String, String> {
    let cipher = Aes256Gcm::new(Key::<Aes256Gcm>::from_slice(key));
    let mut nonce_bytes = [0u8; 12];
    rand::rngs::OsRng.fill_bytes(&mut nonce_bytes);
    let nonce = Nonce::from_slice(&nonce_bytes);
    let ciphertext = cipher.encrypt(nonce, plaintext.as_bytes())
        .map_err(|_| "Enkripcija nije uspela".to_string())?;
    let mut combined = nonce_bytes.to_vec();
    combined.extend_from_slice(&ciphertext);
    Ok(BASE64.encode(combined))
}

pub fn decrypt(encoded: &str, key: &[u8; 32]) -> Result<String, String> {
    let combined = BASE64.decode(encoded)
        .map_err(|_| "Neispravan format podataka".to_string())?;
    if combined.len() < 12 {
        return Err("Neispravan format podataka".into());
    }
    let (nonce_bytes, ciphertext) = combined.split_at(12);
    let nonce = Nonce::from_slice(nonce_bytes);
    let cipher = Aes256Gcm::new(Key::<Aes256Gcm>::from_slice(key));
    let plaintext = cipher.decrypt(nonce, ciphertext)
        .map_err(|_| "Dekripcija nije uspela".to_string())?;
    String::from_utf8(plaintext)
        .map_err(|_| "Neispravan format podataka".to_string())
}

pub fn hmac_sign(data: &str, key: &[u8; 32]) -> Result<String, String> {
    use hmac::Mac as HmacTrait;
    let mut mac = <hmac::Hmac::<Sha256> as HmacTrait>::new_from_slice(key)
        .map_err(|_| "Potpisivanje nije uspelo".to_string())?;
    mac.update(data.as_bytes());
    let code = mac.finalize().into_bytes();
    Ok(BASE64.encode(code))
}

pub fn hmac_verify(data: &str, key: &[u8; 32], signature_b64: &str) -> Result<bool, String> {
    use hmac::Mac as HmacTrait;
    let signature = BASE64.decode(signature_b64)
        .map_err(|_| "Neispravan format potpisa".to_string())?;
    let mut mac = <hmac::Hmac::<Sha256> as HmacTrait>::new_from_slice(key)
        .map_err(|_| "Verifikacija nije uspela".to_string())?;
    mac.update(data.as_bytes());
    Ok(mac.verify_slice(&signature).is_ok())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_encrypt_decrypt_roundtrip() {
        let key: [u8; 32] = [
            0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08,
            0x09, 0x0a, 0x0b, 0x0c, 0x0d, 0x0e, 0x0f, 0x10,
            0x11, 0x12, 0x13, 0x14, 0x15, 0x16, 0x17, 0x18,
            0x19, 0x1a, 0x1b, 0x1c, 0x1d, 0x1e, 0x1f, 0x20,
        ];
        let plaintext = "test data for encryption";
        let encrypted = encrypt(plaintext, &key).unwrap();
        let decrypted = decrypt(&encrypted, &key).unwrap();
        assert_eq!(decrypted, plaintext);
    }

    #[test]
    fn test_encrypt_empty_string() {
        let key: [u8; 32] = [0u8; 32];
        let result = encrypt("", &key);
        assert!(result.is_ok());
        let decrypted = decrypt(&result.unwrap(), &key).unwrap();
        assert_eq!(decrypted, "");
    }

    #[test]
    fn test_decrypt_invalid_base64() {
        let key: [u8; 32] = [0u8; 32];
        let result = decrypt("not-valid-base64!!!", &key);
        assert!(result.is_err());
    }

    #[test]
    fn test_decrypt_wrong_key() {
        let key1: [u8; 32] = [1u8; 32];
        let key2: [u8; 32] = [2u8; 32];
        let encrypted = encrypt("secret", &key1).unwrap();
        let result = decrypt(&encrypted, &key2);
        assert!(result.is_err());
    }

    #[test]
    fn test_decrypt_short_ciphertext() {
        let key: [u8; 32] = [0u8; 32];
        let result = decrypt("c29tZQ==", &key);
        assert!(result.is_err());
        assert_eq!(result.unwrap_err(), "Neispravan format podataka");
    }

    #[test]
    fn test_generate_salt_length() {
        let salt = generate_salt();
        assert!(!salt.is_empty());
        let decoded = BASE64.decode(&salt).unwrap();
        assert_eq!(decoded.len(), 16);
    }

    #[test]
    fn test_hmac_sign_verify() {
        let key: [u8; 32] = [0x42u8; 32];
        let data = "important data";
        let signature = hmac_sign(data, &key).unwrap();
        assert!(!signature.is_empty());
        assert!(hmac_verify(data, &key, &signature).unwrap());
    }

    #[test]
    fn test_hmac_tampered_data_fails() {
        let key: [u8; 32] = [0x42u8; 32];
        let signature = hmac_sign("original", &key).unwrap();
        let result = hmac_verify("tampered", &key, &signature);
        assert!(result.is_ok());
        assert!(!result.unwrap());
    }

    #[test]
    fn test_hmac_wrong_key_fails() {
        let key1: [u8; 32] = [0x42u8; 32];
        let key2: [u8; 32] = [0x99u8; 32];
        let signature = hmac_sign("test", &key1).unwrap();
        let result = hmac_verify("test", &key2, &signature);
        assert!(result.is_ok());
        assert!(!result.unwrap());
    }

    #[test]
    fn test_hmac_invalid_signature_format() {
        let key: [u8; 32] = [0u8; 32];
        let result = hmac_verify("data", &key, "not-base64!!!");
        assert!(result.is_err());
    }

    #[test]
    fn test_multiple_encryptions_produce_different_outputs() {
        let key: [u8; 32] = [0x55u8; 32];
        let plaintext = "same data";
        let enc1 = encrypt(plaintext, &key).unwrap();
        let enc2 = encrypt(plaintext, &key).unwrap();
        assert_ne!(enc1, enc2);
        assert_eq!(decrypt(&enc1, &key).unwrap(), plaintext);
        assert_eq!(decrypt(&enc2, &key).unwrap(), plaintext);
    }
}
