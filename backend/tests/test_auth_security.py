from datetime import timedelta

from app.core.security import create_token, decode_token, hash_password, verify_password


def test_password_hash_roundtrip():
    hashed = hash_password("Secret123!")
    assert hashed != "Secret123!"
    assert verify_password("Secret123!", hashed)


def test_token_roundtrip():
    token = create_token("user-1", "access", timedelta(minutes=1), {"role": "Admin"})
    payload = decode_token(token, "access")
    assert payload["sub"] == "user-1"
    assert payload["role"] == "Admin"
