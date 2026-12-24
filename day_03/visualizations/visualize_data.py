
import pandas as pd
import matplotlib.pyplot as plt
from pathlib import Path

# Project paths
BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_DIR = BASE_DIR / "dataset"
OUTPUT_DIR = BASE_DIR / "visualizations"

INPUT_FILE = DATASET_DIR / "facilities_cleaned.csv"

# Load cleaned dataset
df = pd.read_csv(INPUT_FILE)

# Create output folder if needed
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# 1. Average cleanliness score by location
cleanliness = df.groupby("location")["cleanliness_score"].mean()

plt.figure(figsize=(9, 5))
cleanliness.plot(kind="bar")
plt.title("Average Cleanliness Score by Location")
plt.xlabel("Location")
plt.ylabel("Average Cleanliness Score")
plt.xticks(rotation=45)
plt.tight_layout()
plt.savefig(OUTPUT_DIR / "cleanliness_by_location.png")
plt.close()

# 2. Average complaints by location
complaints = df.groupby("location")["complaints"].mean()

plt.figure(figsize=(9, 5))
complaints.plot(kind="bar")
plt.title("Average Complaints by Location")
plt.xlabel("Location")
plt.ylabel("Average Complaints")
plt.xticks(rotation=45)
plt.tight_layout()
plt.savefig(OUTPUT_DIR / "complaints_by_location.png")
plt.close()

# 3. Cleanliness score distribution
plt.figure(figsize=(8, 5))
plt.hist(df["cleanliness_score"], bins=10, edgecolor="black")
plt.title("Distribution of Cleanliness Scores")
plt.xlabel("Cleanliness Score")
plt.ylabel("Number of Facilities")
plt.tight_layout()
plt.savefig(OUTPUT_DIR / "cleanliness_distribution.png")
plt.close()

# 4. Footfall vs complaints
plt.figure(figsize=(8, 5))
plt.scatter(df["footfall"], df["complaints"], alpha=0.5)
plt.title("Footfall vs Complaints")
plt.xlabel("Footfall")
plt.ylabel("Complaints")
plt.tight_layout()
plt.savefig(OUTPUT_DIR / "footfall_vs_complaints.png")
plt.close()

# 5. Water availability distribution
water_counts = df["water_availability"].value_counts()

plt.figure(figsize=(7, 7))
plt.pie(
    water_counts,
    labels=water_counts.index,
    autopct="%1.1f%%",
    startangle=90
)
plt.title("Water Availability Across Facilities")
plt.tight_layout()
plt.savefig(OUTPUT_DIR / "water_availability.png")
plt.close()

print("All visualizations generated successfully!")

print("\nGenerated Files:")
for file in sorted(OUTPUT_DIR.glob("*.png")):
    print("-", file.name)
