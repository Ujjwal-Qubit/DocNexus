import asyncio
import httpx

async def test():

    async with httpx.AsyncClient(
        trust_env=False,
        timeout=120
    ) as client:

        response = await client.post(
            "http://127.0.0.1:11434/api/chat",
            json={
                "model": "qwen2.5:3b",
                "messages": [
                    {
                        "role": "user",
                        "content": "Say hello"
                    }
                ],
                "stream": False
            }
        )

        print(response.status_code)
        print(response.text)

asyncio.run(test())