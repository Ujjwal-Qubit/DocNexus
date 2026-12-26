import resend

from app.config.settings import settings

resend.api_key = settings.RESEND_API_KEY

async def send_otp_email(
    email: str,
    otp: str
):
    resend.Emails.send(
        {
            "from": "DocNexus <onboarding@resend.dev>",
            "to": [email],
            "subject": "DocNexus OTP Verification",
            "html": f"""
            <h2>DocNexus OTP</h2>
            <p>Your OTP is:</p>
            <h1>{otp}</h1>
            """
        }
    )