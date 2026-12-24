
# Day 3 – Data Analysis & Python for AI/ML

## Project: Facility Data Analysis

### Objective
To clean, analyze, and visualize facility inspection data using Python libraries.

### Technologies Used
- Python
- NumPy
- Pandas
- Matplotlib
- VS Code

### Project Structure

```text
day_03/
├── dataset/
│   ├── facilities.csv
│   └── facilities_cleaned.csv
├── data-cleaning/
│   └── clean_data.py
├── analysis/
│   ├── analyze_data.py
│   └── analysis_report.txt
├── visualizations/
│   ├── visualize_data.py
│   ├── cleanliness_by_location.png
│   ├── cleanliness_distribution.png
│   ├── complaints_by_location.png
│   ├── footfall_vs_complaints.png
│   └── water_availability.png
└── README.md
```

### Dataset Description

The dataset contains 5,000 facility inspection records with the following fields:

- facility_id
- location
- cleanliness_score
- odor_score
- waste_level
- water_availability
- footfall
- complaints
- inspection_date

### Tasks Performed

**1. Data Cleaning**
- Removed duplicate records.
- Validated numeric values and score ranges.
- Corrected categorical values.
- Handled missing values using median and mode.
- Converted inspection dates into a consistent format.
- Generated a cleaned CSV dataset.

**2. Data Analysis**
- Calculated mean, median, minimum, maximum and standard deviation.
- Performed location-wise analysis.
- Examined waste-level distribution.
- Analyzed water availability.
- Calculated correlations between numerical columns.
- Identified important data insights.

**3. Data Visualization**

Created five visualizations:
1. Average cleanliness by location.
2. Average complaints by location.
3. Cleanliness score distribution.
4. Footfall vs complaints.
5. Water availability distribution.

### Key Findings

- Total facilities analyzed: 5,000.
- Average cleanliness score: 6.50.
- Nagpur recorded the highest average cleanliness score (9.00).
- Pune recorded the lowest average cleanliness score (4.00).
- Average complaints per facility: 5.83.
- Water availability: 66.68%.
- Cleanliness and complaints showed a strong negative correlation (-0.95).

### How to Run the Project

Install the required libraries:

```bash
python -m pip install pandas numpy matplotlib
```

Run the data-cleaning script:

```bash
python data-cleaning/clean_data.py
```

Run the analysis script:

```bash
python analysis/analyze_data.py
```

Generate visualizations:

```bash
python visualizations/visualize_data.py
```

### Conclusion

This project demonstrates how Python can be used to clean, analyze, and visualize real-world-style facility inspection data. The analysis helps identify cleanliness patterns, complaints, waste levels, and water availability across different locations.
