from groq import Groq

from deepeval.models import DeepEvalBaseLLM


class GroqDeepEvalModel(DeepEvalBaseLLM):

    def __init__(
        self,
        model_name="llama-3.3-70b-versatile",
        api_key=None
    ):
        self.model_name = model_name

        self.client = Groq(
            api_key=api_key
        )

    def get_model_name(self):

        return self.model_name

    def load_model(self):

        return self.client

    def generate(self, prompt: str) -> str:

        response = self.client.chat.completions.create(
            model=self.model_name,
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0
        )

        response_text = (
            response.choices[0]
            .message
            .content
        )

        return response_text


        return (
            response
            .choices[0]
            .message
            .content
        )

    async def a_generate(
        self,
        prompt: str
    ) -> str:

        return self.generate(prompt)