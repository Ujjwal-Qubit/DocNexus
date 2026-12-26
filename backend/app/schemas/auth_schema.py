from pydantic import BaseModel, EmailStr

class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    team_id: str
    role: str
    password: str


class OTPVerificationRequest(BaseModel):
    email: EmailStr
    otp: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str

    
class VerifyOTPRequest(BaseModel):
    email: EmailStr
    otp: str


class UpdateRoleRequest(BaseModel):
    new_role: str

class UpdateTeamRequest(BaseModel):
    team_id: str

class ForgotPasswordRequest(BaseModel):
    email: str
    team_id: str

class ResetPasswordRequest(BaseModel):
    email: str
    otp: str
    new_password: str