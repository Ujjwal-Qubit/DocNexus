"""Tests for id generator."""

from app.utils.id_generator import (
    generate_user_id,
)


def test_generate_user_id_returns_string():
    user_id = generate_user_id()

    assert isinstance(user_id, str)


def test_generate_user_id_not_empty():
    user_id = generate_user_id()

    assert user_id != ""


def test_generate_user_id_prefix():
    user_id = generate_user_id()

    assert user_id.startswith("USR")


def test_generate_user_id_length():
    user_id = generate_user_id()

    assert len(user_id) >= 6


def test_generate_user_id_numeric_suffix():
    user_id = generate_user_id()

    assert user_id[3:].isdigit()