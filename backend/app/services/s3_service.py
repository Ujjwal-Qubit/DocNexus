import os
import boto3
from botocore.config import Config
from dotenv import load_dotenv

load_dotenv()

boto_config = Config(
    connect_timeout=2,
    read_timeout=5,
    retries={"max_attempts": 2}
)

s3_client = boto3.client(
    "s3",
    endpoint_url=os.getenv("ENDPOINT_URL"),
    aws_access_key_id=os.getenv("MINIO_ROOT_USER"),
    aws_secret_access_key=os.getenv("MINIO_ROOT_PASSWORD"),
    region_name="us-east-1",
    use_ssl=False,
    config=boto_config
)

s3_public_client = boto3.client(
    "s3",
    endpoint_url=os.getenv("PUBLIC_ENDPOINT_URL"),
    aws_access_key_id=os.getenv("MINIO_ROOT_USER"),
    aws_secret_access_key=os.getenv("MINIO_ROOT_PASSWORD"),
    region_name="us-east-1",
    use_ssl=False,
    config=boto_config
)

BUCKET_NAME = "docnexus"
