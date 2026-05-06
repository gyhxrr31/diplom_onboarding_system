from urllib.parse import quote_plus
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DB_URL: str | None = None
    POSTGRES_HOST: str = "db"
    POSTGRES_DB: str = "onboarding_db"
    POSTGRES_USER: str = "admin"
    POSTGRES_PASSWORD: str = "admin"
    POSTGRES_PORT: int = 5432

    AUTH_USERNAME: str = "admin"
    AUTH_PASSWORD: str = "admin123"
    AUTH_TOKEN: str = "onboarding-dev-token"

    JWT_SECRET_KEY: str = "change-me-in-production-secret-key-minimum-32-chars"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 480

    @property
    def db_url(self) -> str:
        if self.DB_URL:
            return self.DB_URL
        encoded_password = quote_plus(self.POSTGRES_PASSWORD)
        return (
            f"postgresql+asyncpg://{self.POSTGRES_USER}:{encoded_password}"
            f"@{self.POSTGRES_HOST}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"
        )

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()