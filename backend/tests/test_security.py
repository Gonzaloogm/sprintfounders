import pytest

from backend.core.security import get_password_hash, verify_password

def test_get_password_hash():
    password = "testpassword123"
    hashed = get_password_hash(password)

    assert hashed != password
    assert isinstance(hashed, str)
    assert len(hashed) > 0
    # Should be valid bcrypt hash (starts with $2b$ or $2a$)
    assert hashed.startswith("$2b$") or hashed.startswith("$2a$")

def test_verify_password_success():
    password = "testpassword123"
    hashed = get_password_hash(password)

    assert verify_password(password, hashed) is True

def test_verify_password_failure():
    password = "testpassword123"
    wrong_password = "wrongpassword"
    hashed = get_password_hash(password)

    assert verify_password(wrong_password, hashed) is False
