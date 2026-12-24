
import pandas as pd
import numpy as np
from pathlib import Path

# Project paths
BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_DIR = BASE_DIR / "dataset"

INPUT_FILE = DATASET_DIR / "facilities.csv"
OUTPUT_FILE = DATASET_DIR / "facilities_cleaned.csv"

# Load dataset
df = pd.read_csv(INPUT_FILE)

print("Original Dataset Shape:", df.shape)
print("\nMissing Values Before Cleaning:")
print(df.isnull().sum())

# Remove duplicate records
df = df.drop_duplicates()

# Remove duplicate facility IDs
df = df.drop_duplicates(subset="facility_id", keep="first")

# Numeric columns
numeric_columns = [
    "cleanliness_score",
    "odor_score",
    "footfall",
    "complaints"
]

for column in numeric_columns:
    df[column] = pd.to_numeric(df[column], errors="coerce")

# Validate scores (0–100)
score_columns = ["cleanliness_score", "odor_score"]

for column in score_columns:
    df.loc[~df[column].between(0, 100), column] = np.nan

# Validate non-negative values
for column in ["footfall", "complaints"]:
    df.loc[df[column] < 0, column] = np.nan

# Clean waste level categories
df["waste_level"] = (
    df["waste_level"]
    .astype("string")
    .str.strip()
    .str.capitalize()
)

df.loc[
    ~df["waste_level"].isin(["Low", "Medium", "High"]),
    "waste_level"
] = np.nan

# Clean water availability
df["water_availability"] = (
    df["water_availability"]
    .astype("string")
    .str.strip()
    .str.lower()
)

df["water_availability"] = df["water_availability"].replace({
    "yes": "Yes",
    "no": "No"
})

df.loc[
    ~df["water_availability"].isin(["Yes", "No"]),
    "water_availability"
] = np.nan

# Clean location
df["location"] = df["location"].astype("string").str.strip()
df.loc[df["location"] == "", "location"] = np.nan

# Convert inspection dates
df["inspection_date"] = pd.to_datetime(
    df["inspection_date"],
    errors="coerce"
)

# Fill missing numeric values using median
for column in numeric_columns:
    df[column] = df[column].fillna(df[column].median())

# Fill missing categorical values using mode
categorical_columns = [
    "location",
    "waste_level",
    "water_availability"
]

for column in categorical_columns:
    mode_value = df[column].mode()

    if not mode_value.empty:
        df[column] = df[column].fillna(mode_value[0])

# Fill missing dates using most frequent date
date_mode = df["inspection_date"].mode()

if not date_mode.empty:
    df["inspection_date"] = df["inspection_date"].fillna(date_mode[0])

# Format dates
df["inspection_date"] = df["inspection_date"].dt.strftime("%Y-%m-%d")

# Save cleaned dataset
df.to_csv(OUTPUT_FILE, index=False)

print("\nMissing Values After Cleaning:")
print(df.isnull().sum())

print("\nCleaned Dataset Shape:", df.shape)
print("\nCleaned dataset saved successfully at:")
print(OUTPUT_FILE)
