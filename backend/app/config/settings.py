from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    MONGO_URI: str
    DATABASE_NAME: str

    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str
    JWT_EXPIRE_MINUTES: int

    SMTP_HOST: str
    SMTP_PORT: int
    SMTP_EMAIL: str
    SMTP_PASSWORD: str

    OTP_EXPIRE_MINUTES: int

    ENDPOINT_URL: str
    PUBLIC_ENDPOINT_URL: str = "http://localhost:9000"
    MINIO_ROOT_USER: str
    MINIO_ROOT_PASSWORD: str

    GEMINI_API_KEY: str
    GROQ_API_KEY: str

    RESEND_API_KEY: str

    OLLAMA_URL: str = "http://localhost:11434"

    OTP_EXPIRY_MINUTES: int = 5

    VECTOR_WEIGHT: float = 0.8
    KEYWORD_WEIGHT: float = 0.2

    VECTOR_CANDIDATE: int = 100
    KEYWORD_CANDIDATE: int = 100

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )

settings = Settings()
