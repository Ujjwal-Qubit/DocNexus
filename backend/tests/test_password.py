"""Tests for password utilities."""

from app.utils.password import (
    hash_password,
    verify_password,
)


def test_hash_password_returns_string():
    hashed_password = hash_password(
        "Password123!"
    )

    assert isinstance(
        hashed_password,
        str,
    )


def test_hash_password_not_equal_to_plaintext():
    password = "Password123!"

    hashed_password = hash_password(
        password
    )

    assert hashed_password != password


def test_verify_password_success():
    password = "Password123!"

    hashed_password = hash_password(
        password
    )

    assert verify_password(
        password,
        hashed_password,
    ) is True


def test_verify_password_failure():
    password = "Password123!"

    hashed_password = hash_password(
        password
    )

    assert verify_password(
        "WrongPassword123!",
        hashed_password,
    ) is False


def test_same_password_generates_different_hashes():
    password = "Password123!"

    hash_one = hash_password(
        password
    )

    hash_two = hash_password(
        password
    )

    assert hash_one != hash_two


def test_hash_password_not_empty():
    hashed_password = hash_password(
        "Password123!"
    )

    assert hashed_password != ""