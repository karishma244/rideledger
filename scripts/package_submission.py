from pathlib import Path
import zipfile
root = Path(__file__).resolve().parents[1]
folders = ['src','server','scripts','tests','docs','data']
files = ['package.json','package-lock.json','README.md','index.html','vite.config.js','playwright.config.js','render.yaml','Dockerfile','.dockerignore','.gitignore','.env.example','.prettierignore','requirements-training.txt']
with zipfile.ZipFile(root/'RideLedger-Submission.zip','w',zipfile.ZIP_DEFLATED) as archive:
    for name in files:
        archive.write(root/name, 'rideledger/'+name)
    for folder in folders:
        for item in (root/folder).rglob('*'):
            if item.is_file() and item.suffix not in ['.zip','.pyc'] and '__pycache__' not in item.parts:
                archive.write(item, 'rideledger/'+item.relative_to(root).as_posix())
print('Created RideLedger-Submission.zip without local databases, secrets or installed dependencies.')
