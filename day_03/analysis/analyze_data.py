
import pandas as pd
import numpy as np
from pathlib import Path

# Project paths
BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_DIR = BASE_DIR / "dataset"

INPUT_FILE = DATASET_DIR / "facilities_cleaned.csv"
REPORT_FILE = BASE_DIR / "analysis" / "analysis_report.txt"
OUTLIER_FILE = BASE_DIR / "analysis" / "outlier_records.csv"

# Load cleaned dataset
df = pd.read_csv(INPUT_FILE)

print("=" * 55)
print("FACILITY DATA ANALYSIS")
print("=" * 55)

# 1. Basic dataset information
print("\n1. DATASET OVERVIEW")
print("-" * 55)

print("Total Facilities:", len(df))
print("Total Columns:", len(df.columns))
print("\nDataset Information:")
df.info()

# 2. Descriptive statistics
print("\n2. DESCRIPTIVE STATISTICS")
print("-" * 55)

numeric_columns = [
    "cleanliness_score",
    "odor_score",
    "footfall",
    "complaints"
]

statistics = df[numeric_columns].describe()
print(statistics)

# 3. Location-wise analysis
print("\n3. LOCATION-WISE ANALYSIS")
print("-" * 55)

location_analysis = df.groupby("location").agg({
    "cleanliness_score": "mean",
    "odor_score": "mean",
    "complaints": "mean",
    "footfall": "mean"
}).round(2)

print(location_analysis)

# 4. Waste-level distribution
print("\n4. WASTE LEVEL DISTRIBUTION")
print("-" * 55)

waste_distribution = df["waste_level"].value_counts()
print(waste_distribution)

# 5. Water availability
print("\n5. WATER AVAILABILITY")
print("-" * 55)

water_distribution = df["water_availability"].value_counts()

print(water_distribution)

water_percentage = (
    df["water_availability"].eq("Yes").mean() * 100
)

print(
    f"Facilities with water availability: "
    f"{water_percentage:.2f}%"
)

# 6. Correlation analysis
print("\n6. CORRELATION ANALYSIS")
print("-" * 55)

correlation = df[numeric_columns].corr().round(2)
print(correlation)

# 7. Outlier detection using IQR method
print("\n7. OUTLIER DETECTION (IQR METHOD)")
print("-" * 55)

outlier_summary = []
outlier_indices = set()

for column in numeric_columns:

    Q1 = df[column].quantile(0.25)
    Q3 = df[column].quantile(0.75)

    IQR = Q3 - Q1

    lower_limit = Q1 - (1.5 * IQR)
    upper_limit = Q3 + (1.5 * IQR)

    column_outliers = df[
        (df[column] < lower_limit) |
        (df[column] > upper_limit)
    ]

    outlier_indices.update(column_outliers.index)

    outlier_summary.append({
        "Column": column,
        "Q1": round(Q1, 2),
        "Q3": round(Q3, 2),
        "IQR": round(IQR, 2),
        "Lower Limit": round(lower_limit, 2),
        "Upper Limit": round(upper_limit, 2),
        "Outliers Found": len(column_outliers)
    })

    print(f"\nColumn: {column}")
    print(f"Q1: {Q1:.2f}")
    print(f"Q3: {Q3:.2f}")
    print(f"IQR: {IQR:.2f}")
    print(f"Lower Limit: {lower_limit:.2f}")
    print(f"Upper Limit: {upper_limit:.2f}")
    print(f"Outliers Found: {len(column_outliers)}")

outlier_summary_df = pd.DataFrame(outlier_summary)

# Save all records that are outliers in at least one numeric column
outlier_records = df.loc[sorted(outlier_indices)].copy()

outlier_records.to_csv(OUTLIER_FILE, index=False)

print("\nTotal unique records containing outliers:", len(outlier_records))
print("Outlier records saved to:", OUTLIER_FILE)

# 8. Important insights
print("\n8. DATA INSIGHTS")
print("-" * 55)

average_cleanliness = df["cleanliness_score"].mean()
average_complaints = df["complaints"].mean()

best_location = location_analysis["cleanliness_score"].idxmax()
worst_location = location_analysis["cleanliness_score"].idxmin()

highest_waste = waste_distribution.idxmax()
lowest_waste = waste_distribution.idxmin()

print(
    f"1. Average cleanliness score across all facilities: "
    f"{average_cleanliness:.2f}"
)

print(
    f"2. {best_location} has the highest average cleanliness score "
    f"({location_analysis.loc[best_location, 'cleanliness_score']:.2f})."
)

print(
    f"3. {worst_location} has the lowest average cleanliness score "
    f"({location_analysis.loc[worst_location, 'cleanliness_score']:.2f})."
)

print(
    f"4. {highest_waste} is the most common waste level "
    f"({waste_distribution[highest_waste]} facilities)."
)

print(
    f"5. Average complaints per facility: {average_complaints:.2f}"
)

print(
    f"6. {water_percentage:.2f}% of facilities have water availability."
)

print(
    f"7. Total records containing at least one outlier: "
    f"{len(outlier_records)}"
)

# 9. Save complete analysis report
with open(REPORT_FILE, "w", encoding="utf-8") as report:

    report.write("FACILITY DATA ANALYSIS REPORT\n")
    report.write("=" * 55 + "\n\n")

    report.write("1. DATASET OVERVIEW\n")
    report.write(f"Total Facilities: {len(df)}\n")
    report.write(f"Total Columns: {len(df.columns)}\n\n")

    report.write("2. DESCRIPTIVE STATISTICS\n")
    report.write(statistics.to_string())
    report.write("\n\n3. LOCATION-WISE ANALYSIS\n")
    report.write(location_analysis.to_string())

    report.write("\n\n4. WASTE LEVEL DISTRIBUTION\n")
    report.write(waste_distribution.to_string())

    report.write("\n\n5. WATER AVAILABILITY\n")
    report.write(water_distribution.to_string())
    report.write(f"\nWater Availability: {water_percentage:.2f}%\n")

    report.write("\n\n6. CORRELATION ANALYSIS\n")
    report.write(correlation.to_string())

    report.write("\n\n7. OUTLIER DETECTION (IQR METHOD)\n")
    report.write(outlier_summary_df.to_string(index=False))
    report.write(
        f"\n\nTotal unique records containing outliers: "
        f"{len(outlier_records)}\n"
    )
    report.write(f"Outlier records saved in: {OUTLIER_FILE.name}\n")

    report.write("\n\n8. DATA INSIGHTS\n")

    report.write(
        f"1. Average cleanliness score: {average_cleanliness:.2f}\n"
    )
    report.write(f"2. Highest cleanliness: {best_location}\n")
    report.write(f"3. Lowest cleanliness: {worst_location}\n")
    report.write(f"4. Most common waste level: {highest_waste}\n")
    report.write(f"5. Average complaints: {average_complaints:.2f}\n")
    report.write(f"6. Water availability: {water_percentage:.2f}%\n")
    report.write(
        f"7. Records containing outliers: {len(outlier_records)}\n"
    )

print("\nAnalysis report saved successfully!")
print("Report location:", REPORT_FILE)
print("\nOutlier records saved successfully!")
print("Outlier file:", OUTLIER_FILE)
print("\nDATA ANALYSIS COMPLETED")
