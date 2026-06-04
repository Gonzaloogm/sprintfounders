import pytest
from core.security import verify_password, get_password_hash

def test_password_hashing_and_verification():
    password = "supersecretpassword123"

    # Test hashing
    hashed_password = get_password_hash(password)
    assert hashed_password != password
    assert isinstance(hashed_password, str)
    assert len(hashed_password) > 0

    # Test correct verification
    is_valid = verify_password(password, hashed_password)
    assert is_valid is True

    # Test incorrect verification
    is_valid_wrong = verify_password("wrongpassword", hashed_password)
    assert is_valid_wrong is False

    # Test that different hashes are generated for the same password due to salting
    hashed_password_2 = get_password_hash(password)
    assert hashed_password != hashed_password_2

    # Both should verify the same password
    assert verify_password(password, hashed_password_2) is True
