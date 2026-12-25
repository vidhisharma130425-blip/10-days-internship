
import pandas as pd
import numpy as np
from pathlib import Path

# Project paths
BASE_DIR = Path(__file__).resolve().parent.parent
INPUT_FILE = BASE_DIR / "dataset" / "facilities.csv"
OUTPUT_FILE = BASE_DIR / "dataset" / "facilities_prepared.csv"

# Load dataset
df = pd.read_csv(INPUT_FILE)

print("=" * 50)
print("FACILITY HYGIENE DATA PREPROCESSING")
print("=" * 50)

print("\nOriginal dataset shape:", df.shape)

# Remove duplicate records
df = df.drop_duplicates()
df = df.drop_duplicates(subset="facility_id")

# Clean categorical columns
df["location"] = df["location"].astype(str).str.strip()
df["waste_level"] = df["waste_level"].astype(str).str.strip().str.title()

# Convert numeric columns
numeric_columns = [
    "cleanliness_score",
    "odor_score",
    "footfall",
    "complaints"
]

for column in numeric_columns:
    df[column] = pd.to_numeric(df[column], errors="coerce")
    df[column] = df[column].fillna(df[column].median())

# Handle missing categorical values
df["waste_level"] = df["waste_level"].fillna(
    df["waste_level"].mode()[0]
)

# Validate score ranges
df["cleanliness_score"] = df["cleanliness_score"].clip(1, 10)
df["odor_score"] = df["odor_score"].clip(1, 10)
df["footfall"] = df["footfall"].clip(lower=0)
df["complaints"] = df["complaints"].clip(lower=0)

# Feature engineering: hours since last cleaning
rng = np.random.default_rng(42)

df["hours_since_cleaning"] = rng.integers(
    1, 49, size=len(df)
)

# Generate a hygiene risk score
risk_score = (
    (10 - df["cleanliness_score"]) * 0.30
    + df["odor_score"] * 0.20
    + df["waste_level"].map({
        "Low": 1,
        "Medium": 5,
        "High": 10
    }).fillna(5) * 0.15
    + df["complaints"] / 15 * 10 * 0.15
    + df["hours_since_cleaning"] / 48 * 10 * 0.20
)

# Convert risk score into three categories
df["hygiene_risk"] = pd.cut(
    risk_score,
    bins=[-np.inf, 3.5, 6.0, np.inf],
    labels=["Low", "Medium", "High"]
)

# Save prepared dataset
df.to_csv(OUTPUT_FILE, index=False)

print("\nMissing values after preprocessing:")
print(df.isnull().sum())

print("\nHygiene risk distribution:")
print(df["hygiene_risk"].value_counts())

print("\nFinal dataset shape:", df.shape)
print("\nPrepared dataset saved successfully:")
print(OUTPUT_FILE)
