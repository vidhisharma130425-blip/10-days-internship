
import pandas as pd
import matplotlib.pyplot as plt
from pathlib import Path

# Project paths
BASE_DIR = Path(__file__).resolve().parent.parent
INPUT_FILE = BASE_DIR / "dataset" / "facilities_prepared.csv"

# Load prepared dataset
df = pd.read_csv(INPUT_FILE)

print("=" * 50)
print("FACILITY HYGIENE RISK - EXPLORATORY DATA ANALYSIS")
print("=" * 50)

# 1. Dataset overview
print("\n1. DATASET OVERVIEW")
print("Shape:", df.shape)
print("\nColumns:")
print(df.columns.tolist())

# 2. Statistical summary
print("\n2. STATISTICAL SUMMARY")
print(df.describe())

# 3. Risk category distribution
print("\n3. HYGIENE RISK DISTRIBUTION")
print(df["hygiene_risk"].value_counts())

# 4. Average scores by risk category
print("\n4. AVERAGE FEATURES BY RISK CATEGORY")
print(
    df.groupby("hygiene_risk", observed=False)[
        ["cleanliness_score", "odor_score",
         "complaints", "footfall", "hours_since_cleaning"]
    ].mean()
)

# 5. Correlation analysis
print("\n5. CORRELATION MATRIX")
numeric_df = df.select_dtypes(include="number")
print(numeric_df.corr().round(2))

# 6. Save risk distribution chart
output_dir = BASE_DIR / "evaluation"
output_dir.mkdir(exist_ok=True)

df["hygiene_risk"].value_counts().reindex(
    ["Low", "Medium", "High"]
).plot(kind="bar", title="Facility Hygiene Risk Distribution")

plt.xlabel("Hygiene Risk")
plt.ylabel("Number of Facilities")
plt.tight_layout()
plt.savefig(output_dir / "risk_distribution.png")
plt.close()

# 7. Save cleanliness comparison chart
df.groupby("hygiene_risk", observed=False)[
    "cleanliness_score"
].mean().reindex(["Low", "Medium", "High"]).plot(
    kind="bar", title="Average Cleanliness Score by Hygiene Risk"
)

plt.xlabel("Hygiene Risk")
plt.ylabel("Average Cleanliness Score")
plt.tight_layout()
plt.savefig(output_dir / "cleanliness_by_risk.png")
plt.close()

print("\nEDA completed successfully!")
print("Charts saved in:", output_dir)
