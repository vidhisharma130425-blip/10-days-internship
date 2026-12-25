
# Day 4 - Machine Learning: Facility Hygiene Risk Prediction

## Objective
Build a machine learning classification system to predict facility hygiene risk as Low, Medium, or High.

## Technologies Used
- Python
- Pandas
- NumPy
- Scikit-learn
- Joblib
- Matplotlib

## Dataset
The project uses 5,000 facility records from the Day 3 dataset.

### Features Used
1. cleanliness_score
2. odor_score
3. waste_level
4. complaints
5. footfall
6. hours_since_cleaning

### Target Variable
hygiene_risk: Low, Medium, or High.

The original dataset did not contain hygiene-risk labels or hours since cleaning. Therefore, hours_since_cleaning was generated using a seeded random number generator, and hygiene-risk labels were created using a rule-based scoring formula.

## Project Structure

```text
day_04/
├── dataset/
│   ├── facilities.csv
│   └── facilities_prepared.csv
├── preprocessing/
│   ├── prepare_data.py
│   └── eda.py
├── models/
│   ├── train_models.py
│   ├── decision_tree_model.joblib
│   └── random_forest_model.joblib
├── evaluation/
│   ├── risk_distribution.png
│   ├── cleanliness_by_risk.png
│   ├── model_comparison.csv
│   ├── decision_tree_confusion_matrix.csv
│   └── random_forest_confusion_matrix.csv
├── predictions/
│   ├── predict_facility.py
│   └── test_predictions.csv
└── README.md
```

## Preprocessing
- Removed duplicate records.
- Handled missing numeric values.
- Prepared categorical data.
- Validated numerical ranges.
- Generated hours_since_cleaning.
- Created hygiene-risk labels using a scoring formula.

## Exploratory Data Analysis
- Examined dataset structure and statistical summaries.
- Studied hygiene-risk distribution.
- Compared average features across risk categories.
- Performed correlation analysis.
- Generated two visualizations.

## Feature Engineering
Created the hours_since_cleaning feature and generated the hygiene_risk target using a weighted scoring formula.

## Machine Learning Algorithms

Two supervised classification algorithms were trained:

1. Decision Tree Classifier
2. Random Forest Classifier

The Decision Tree was selected as the final model because both algorithms achieved identical evaluation scores, while Decision Tree is simpler and easier to interpret.

## Model Performance

Dataset split:
- Training records: 4,000 (80%)
- Testing records: 1,000 (20%)

| Metric | Decision Tree | Random Forest |
|---|---:|---:|
| Accuracy | 100% | 100% |
| Precision | 100% | 100% |
| Recall | 100% | 100% |
| F1 Score | 100% | 100% |

## Prediction Example

Sample facility input:
- Cleanliness score: 4
- Odor score: 8
- Waste level: High
- Complaints: 12
- Footfall: 4000
- Hours since cleaning: 36

Predicted hygiene risk: High

## Problems Encountered
- The original dataset did not contain a hygiene-risk target.
- Hours since cleaning was not available in the original data.
- Synthetic labels and generated feature values were required to build a working classification example.
- Both models achieved unusually high scores because the target labels were generated from the same features used for training.

## Possible Improvements
- Collect real facility hygiene inspection labels.
- Use actual cleaning-time records.
- Apply cross-validation.
- Test models on independent real-world data.
- Tune model hyperparameters.
- Explore additional algorithms such as Logistic Regression.
- Monitor model performance with new facility records.

## Conclusion
A facility hygiene risk prediction system was developed using Decision Tree and Random Forest classifiers. Both models were trained, evaluated, and compared successfully. The system can accept facility details and generate a hygiene-risk prediction.

The current results demonstrate learning on synthetic labels and should not be interpreted as proven real-world prediction accuracy.
