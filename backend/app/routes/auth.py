import secrets

from fastapi import APIRouter

from app.models.user import AuthResponse, UserLogin, UserRegister

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=AuthResponse)
async def register_user(payload: UserRegister) -> AuthResponse:
    # Placeholder auth flow. Replace with hashed password + persistent users collection.
    token = secrets.token_urlsafe(24)
    return AuthResponse(token=token, user_name=payload.name)


@router.post("/login", response_model=AuthResponse)
async def login_user(payload: UserLogin) -> AuthResponse:
    token = secrets.token_urlsafe(24)
    user_name = payload.email.split("@")[0].title()
    return AuthResponse(token=token, user_name=user_name)
