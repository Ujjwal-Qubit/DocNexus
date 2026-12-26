import requests

try:
    response = requests.get(
        "https://api.resend.com",
        verify=False
    )

    print(response.status_code)

except Exception as e:
    print("ERROR:", repr(e))