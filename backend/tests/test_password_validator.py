"""Tests for password validator."""

from app.utils.password_validator import (
    validate_password_strength,
)


def test_valid_password():
    assert validate_password_strength(
        "Password123!"
    ) is True


def test_password_too_short():
    assert validate_password_strength(
        "Pass1!"
    ) is False


def test_password_missing_uppercase():
    assert validate_password_strength(
        "password123!"
    ) is False


def test_password_missing_lowercase():
    assert validate_password_strength(
        "PASSWORD123!"
    ) is False


def test_password_missing_number():
    assert validate_password_strength(
        "Password!"
    ) is False


def test_password_missing_special_character():
    assert validate_password_strength(
        "Password123"
    ) is False


def test_empty_password():
    assert validate_password_strength(
        ""
    ) is False