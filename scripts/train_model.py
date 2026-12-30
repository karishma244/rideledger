"""Reproducible historical listing model. Runtime inference uses exported JSON only."""
import csv, hashlib, json
from pathlib import Path
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.linear_model import Ridge
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, median_absolute_error, r2_score

ROOT = Path(__file__).resolve().parents[1]
source = ROOT / 'data/raw/Used_Bikes.csv'
raw = pd.read_csv(source)
df = raw.drop_duplicates().copy()
owners = {'First Owner': 1, 'Second Owner': 2, 'Third Owner': 3, 'Fourth Owner Or More': 4}
df['owners'] = df.owner.map(owners)
df = df[(df.price.between(5000, 2000000)) & df.age.between(1, 25) & df.kms_driven.between(0, 500000) & df.owners.notna()].copy()
df['log_km'] = np.log1p(df.kms_driven / 1000)
numeric = ['age', 'log_km', 'owners']
categorical = ['bike_name', 'city']
train, rest = train_test_split(df, test_size=.30, random_state=42)
calibration, test = train_test_split(rest, test_size=.50, random_state=42)
prep = ColumnTransformer([('numeric', StandardScaler(), numeric), ('category', OneHotEncoder(handle_unknown='ignore'), categorical)])
model = Pipeline([('features', prep), ('regression', Ridge(alpha=2, solver='lsqr'))])
model.fit(train, np.log(train.price))
test_prediction = np.exp(model.predict(test))
cal_prediction = np.exp(model.predict(calibration))
# Held-out residual calibration; this interval is for historical unadjusted targets only.
residuals = np.abs(np.log(calibration.price.values) - np.log(cal_prediction))
q = float(np.quantile(residuals, min(1, np.ceil((len(residuals)+1)*.90)/len(residuals)), method='higher'))
city_medians = train.groupby('bike_name').price.median()
baseline = test.bike_name.map(city_medians).fillna(train.price.median())
metrics = {'mae': round(mean_absolute_error(test.price, test_prediction)), 'medianAbsoluteError': round(median_absolute_error(test.price, test_prediction)), 'r2': round(r2_score(test.price, test_prediction), 4), 'medianBaselineMAE': round(mean_absolute_error(test.price, baseline)), 'intervalCoverage': round(float(np.mean((test.price >= test_prediction*np.exp(-q)) & (test.price <= test_prediction*np.exp(q)))), 4)}
encoder = model.named_steps['features'].named_transformers_['category']
scaler = model.named_steps['features'].named_transformers_['numeric']
coef = model.named_steps['regression'].coef_.tolist()
offset = len(numeric)
categories = {}
for field, values in zip(categorical, encoder.categories_):
    categories[field] = {str(v): float(coef[offset+i]) for i,v in enumerate(values)}
    offset += len(values)
counts = train.bike_name.value_counts()
models = [{'name': name, 'brand': str(group.brand.mode().iloc[0]), 'rows': len(group), 'trainRows': int(counts.get(name, 0)), 'minAge': int(group.age.min()), 'maxAge': int(group.age.max()), 'minKm': int(group.kms_driven.min()), 'maxKm': int(group.kms_driven.max())} for name, group in df.groupby('bike_name') if counts.get(name, 0) >= 10]
artifact = {'version':'historical-ridge-1.0', 'snapshot':'2021-06-01', 'target':'Historical advertised listing price in INR; not verified sale price', 'intercept': float(model.named_steps['regression'].intercept_), 'numeric': {'names':numeric,'means':scaler.mean_.tolist(),'scales':scaler.scale_.tolist(),'coefficients':coef[:3]}, 'categories':categories, 'models':models, 'cities':sorted(df.city.value_counts().head(30).index.tolist()), 'logIntervalRadius':q, 'metrics':metrics, 'rows':{'raw':len(raw),'duplicatesRemoved':len(raw)-len(raw.drop_duplicates()),'clean':len(df),'train':len(train),'calibration':len(calibration),'test':len(test)}, 'split':'Exact rows deduplicated before seeded 70/15/15 random split; seed 42. No temporal validation: listing dates unavailable.', 'source':'https://www.kaggle.com/datasets/saisaathvik/used-bikes-prices-in-india', 'license':'CC0: Public Domain (publisher declaration)', 'sha256':hashlib.sha256(source.read_bytes()).hexdigest()}
(ROOT/'data/market-model.json').write_text(json.dumps(artifact, indent=2), encoding='utf8')
(ROOT/'data/model-metrics.json').write_text(json.dumps({k:artifact[k] for k in ['version','snapshot','target','metrics','rows','split','source','license','sha256']}, indent=2), encoding='utf8')
supported = {item['name'] for item in models}
fixtures = test[test.bike_name.isin(supported) & test.city.isin(categories['city'])].head(5)
expected = np.exp(model.predict(fixtures))
(ROOT/'data/inference-fixtures.json').write_text(json.dumps([{'input': {'model': row.bike_name, 'city': row.city, 'age': int(row.age), 'km': int(row.kms_driven), 'owners': int(row.owners)}, 'prediction': int(np.floor(value+.5))} for (_, row), value in zip(fixtures.iterrows(), expected)], indent=2), encoding='utf8')
# A compact training feature table permits inspection without exposing any personal fields.
print(json.dumps({'metrics':metrics,'rows':artifact['rows'],'supportedModels':len(models)},indent=2))
