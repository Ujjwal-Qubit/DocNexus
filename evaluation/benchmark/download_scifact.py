import requests
import zipfile
import io

url = "https://public.ukp.informatik.tu-darmstadt.de/thakur/BEIR/datasets/scifact.zip"

response = requests.get(url, verify=False)

with zipfile.ZipFile(io.BytesIO(response.content)) as z:
    z.extractall("scifact")
