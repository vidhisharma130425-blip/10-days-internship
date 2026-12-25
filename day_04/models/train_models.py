
import pandas as pd
import joblib

from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
    confusion_matrix
)

# Project paths
BASE_DIR = Path(__file__).resolve().parent.parent
DATA_FILE = BASE_DIR / "dataset" / "facilities_prepared.csv"
MODEL_DIR = BASE_DIR / "models"
EVALUATION_DIR = BASE_DIR / "evaluation"
PREDICTION_DIR = BASE_DIR / "predictions"

MODEL_DIR.mkdir(exist_ok=True)
EVALUATION_DIR.mkdir(exist_ok=True)
PREDICTION_DIR.mkdir(exist_ok=True)

# Load dataset
df = pd.read_csv(DATA_FILE)

print("=" * 55)
print("FACILITY HYGIENE RISK - MODEL TRAINING")
print("=" * 55)

# Select features and target
features = [
    "cleanliness_score",
    "odor_score",
    "waste_level",
    "complaints",
    "footfall",
    "hours_since_cleaning"
]

X = df[features]
y = df["hygiene_risk"]

# Identify categorical and numerical features
categorical_features = ["waste_level"]

numerical_features = [
    "cleanliness_score",
    "odor_score",
    "complaints",
    "footfall",
    "hours_since_cleaning"
]

# Convert categorical values into numerical form
preprocessor = ColumnTransformer(
    transformers=[
        (
            "categorical",
            OneHotEncoder(handle_unknown="ignore"),
            categorical_features
        ),
        ("numerical", "passthrough", numerical_features)
    ]
)

# Split dataset into training and testing sets
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

print("\nTraining records:", len(X_train))
print("Testing records:", len(X_test))

# Define two ML algorithms
models = {
    "Decision Tree": DecisionTreeClassifier(
        max_depth=5,
        random_state=42
    ),

    "Random Forest": RandomForestClassifier(
        n_estimators=100,
        max_depth=8,
        random_state=42
    )
}

results = []
saved_predictions = pd.DataFrame({
    "Actual_Risk": y_test.reset_index(drop=True)
})

# Train and evaluate each model
for name, algorithm in models.items():

    print("\n" + "=" * 55)
    print("MODEL:", name)
    print("=" * 55)

    pipeline = Pipeline([
        ("preprocessor", preprocessor),
        ("classifier", algorithm)
    ])

    # Train model
    pipeline.fit(X_train, y_train)

    # Generate predictions
    predictions = pipeline.predict(X_test)

    # Calculate evaluation metrics
    accuracy = accuracy_score(y_test, predictions)
    precision = precision_score(
        y_test, predictions, average="macro", zero_division=0
    )
    recall = recall_score(
        y_test, predictions, average="macro", zero_division=0
    )
    f1 = f1_score(
        y_test, predictions, average="macro", zero_division=0
    )

    print(f"\nAccuracy:  {accuracy:.4f}")
    print(f"Precision: {precision:.4f}")
    print(f"Recall:    {recall:.4f}")
    print(f"F1 Score:  {f1:.4f}")

    print("\nClassification Report:")
    print(classification_report(y_test, predictions))

    # Save confusion matrix
    matrix = confusion_matrix(
        y_test,
        predictions,
        labels=["Low", "Medium", "High"]
    )

    matrix_df = pd.DataFrame(
        matrix,
        index=["Actual_Low", "Actual_Medium", "Actual_High"],
        columns=["Predicted_Low", "Predicted_Medium", "Predicted_High"]
    )

    safe_name = name.lower().replace(" ", "_")
    matrix_df.to_csv(
        EVALUATION_DIR / f"{safe_name}_confusion_matrix.csv"
    )

    # Save trained model
    joblib.dump(
        pipeline,
        MODEL_DIR / f"{safe_name}_model.joblib"
    )

    # Store predictions
    saved_predictions[f"{safe_name}_prediction"] = predictions

    # Store evaluation results
    results.append({
        "Model": name,
        "Accuracy": accuracy,
        "Precision": precision,
        "Recall": recall,
        "F1_Score": f1
    })

    print(f"\n{name} model saved successfully.")

# Save model comparison
results_df = pd.DataFrame(results)
results_df.to_csv(
    EVALUATION_DIR / "model_comparison.csv",
    index=False
)

# Save test predictions
saved_predictions.to_csv(
    PREDICTION_DIR / "test_predictions.csv",
    index=False
)

print("\n" + "=" * 55)
print("FINAL MODEL COMPARISON")
print("=" * 55)
print(results_df.to_string(index=False))

print("\nTraining and evaluation completed successfully!")
print("Models saved in:", MODEL_DIR)
print("Evaluation results saved in:", EVALUATION_DIR)
print("Predictions saved in:", PREDICTION_DIR)
