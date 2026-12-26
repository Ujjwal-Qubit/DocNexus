
# Match this to your venv's Python version (python --version).
FROM python:3.12.0
WORKDIR /app
 
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
        libreoffice-writer \
        libreoffice-impress \
        fonts-dejavu \
        fonts-liberation && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*
 
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
 
COPY hf_cache/ /root/.cache/huggingface/
ENV HF_HUB_OFFLINE=1
 
COPY . .
 
# Change "app.main:app" if your FastAPI instance lives somewhere else.
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]