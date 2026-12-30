"""Download the original publisher's public CC0 dataset, not a mirror."""
from pathlib import Path
from urllib.request import urlopen
import io, zipfile
root = Path(__file__).resolve().parents[1] / 'data/raw'
root.mkdir(parents=True, exist_ok=True)
url = 'https://www.kaggle.com/api/v1/datasets/download/saisaathvik/used-bikes-prices-in-india'
with urlopen(url, timeout=90) as response:
    archive = zipfile.ZipFile(io.BytesIO(response.read()))
    with archive.open('Used_Bikes.csv') as source:
        (root/'Used_Bikes.csv').write_bytes(source.read())
print(root/'Used_Bikes.csv')
