use argon2::{
    password_hash::SaltString,
    Algorithm, Argon2, Params, PasswordHash, PasswordHasher, PasswordVerifier,
    Version,
};

fn argon2_instance() -> Argon2<'static> {
    let params = Params::new(19456, 2, 1, None).unwrap();
    Argon2::new(Algorithm::Argon2id, Version::V0x13, params)
}

pub fn hash_pin(pin: &str, salt_b64: &str) -> Result<String, String> {
    let salt = SaltString::from_b64(&salt_b64)
        .map_err(|_| "Neispravan format salt-a".to_string())?;
    let argon2 = argon2_instance();
    let hash = argon2.hash_password(pin.as_bytes(), &salt)
        .map_err(|_| "Heširanje nije uspelo".to_string())?;
    Ok(hash.serialize().to_string())
}

pub fn verify_pin(pin: &str, hash_str: &str) -> Result<bool, String> {
    let parsed = PasswordHash::new(hash_str)
        .map_err(|_| "Neispravan format hash-a".to_string())?;
    let argon2 = argon2_instance();
    Ok(argon2.verify_password(pin.as_bytes(), &parsed).is_ok())
}

pub fn derive_key(pin: &str, salt_b64: &str) -> Result<[u8; 32], String> {
    use base64::{engine::general_purpose::STANDARD as BASE64, Engine};
    let salt = BASE64.decode(salt_b64)
        .map_err(|_| "Neispravan format salt-a".to_string())?;
    let mut key = [0u8; 32];
    argon2_instance()
        .hash_password_into(pin.as_bytes(), &salt, &mut key)
        .map_err(|_| "Derivacija ključa nije uspela".to_string())?;
    Ok(key)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_hash_and_verify_pin() {
        let pin = "1234";
        let salt_b64 = "dGVzdC1zYWx0LTE2LWJ5dGVz"; // "test-salt-16-bytes"
        let hash = hash_pin(pin, salt_b64).unwrap();
        assert!(hash.starts_with("$argon2"));
        assert!(verify_pin(pin, &hash).unwrap());
    }

    #[test]
    fn test_verify_wrong_pin() {
        let pin = "1234";
        let wrong_pin = "5678";
        let salt_b64 = "dGVzdC1zYWx0LTE2LWJ5dGVz";
        let hash = hash_pin(pin, salt_b64).unwrap();
        let result = verify_pin(wrong_pin, &hash).unwrap();
        assert!(!result);
    }

    #[test]
    fn test_hash_pin_invalid_salt() {
        let result = hash_pin("1234", "invalid-base64-salt");
        assert!(result.is_err());
    }

    #[test]
    fn test_verify_pin_invalid_hash() {
        let result = verify_pin("1234", "not-a-valid-hash-string");
        assert!(result.is_err());
    }

    #[test]
    fn test_derive_key_deterministic() {
        let pin = "my-pin";
        let salt_b64 = "dGVzdC1zYWx0LTE2LWJ5dGVz";
        let key1 = derive_key(pin, salt_b64).unwrap();
        let key2 = derive_key(pin, salt_b64).unwrap();
        assert_eq!(key1, key2);
        assert_eq!(key1.len(), 32);
    }

    #[test]
    fn test_derive_key_different_pins() {
        let salt_b64 = "dGVzdC1zYWx0LTE2LWJ5dGVz";
        let key1 = derive_key("pin1", salt_b64).unwrap();
        let key2 = derive_key("pin2", salt_b64).unwrap();
        assert_ne!(key1, key2);
    }

    #[test]
    fn test_derive_key_different_salts() {
        let key1 = derive_key("pin", "c2FsdC1vbmUtMTYtYnl0ZQ==").unwrap();
        let key2 = derive_key("pin", "c2FsdC10d28tMTYtYnl0ZQ==").unwrap();
        assert_ne!(key1, key2);
    }

    #[test]
    fn test_derive_key_invalid_salt() {
        let result = derive_key("pin", "not-base64!!!");
        assert!(result.is_err());
    }
}
