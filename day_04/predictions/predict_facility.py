
import joblib
import pandas as pd
from pathlib import Path

# Project paths
BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_FILE = BASE_DIR / "models" / "decision_tree_model.joblib"

# Load trained model
model = joblib.load(MODEL_FILE)

print("=" * 50)
print("FACILITY HYGIENE RISK PREDICTION")
print("=" * 50)

try:
    # Get facility details
    cleanliness = float(input("\nEnter cleanliness score (1-10): "))
    odor = float(input("Enter odor score (1-10): "))
    waste = input("Enter waste level (Low/Medium/High): ").strip().title()
    complaints = float(input("Enter number of complaints: "))
    footfall = float(input("Enter daily footfall: "))
    hours = float(input("Enter hours since cleaning: "))

    # Validate inputs
    if not 1 <= cleanliness <= 10:
        raise ValueError("Cleanliness score must be between 1 and 10.")

    if not 1 <= odor <= 10:
        raise ValueError("Odor score must be between 1 and 10.")

    if waste not in ["Low", "Medium", "High"]:
        raise ValueError("Waste level must be Low, Medium, or High.")

    if complaints < 0 or footfall < 0:
        raise ValueError("Complaints and footfall cannot be negative.")

    if not 1 <= hours <= 48:
        raise ValueError("Hours since cleaning must be between 1 and 48.")

    # Prepare input data
    facility = pd.DataFrame([{
        "cleanliness_score": cleanliness,
        "odor_score": odor,
        "waste_level": waste,
        "complaints": complaints,
        "footfall": footfall,
        "hours_since_cleaning": hours
    }])

    # Predict hygiene risk
    prediction = model.predict(facility)[0]

    print("\n" + "=" * 50)
    print("PREDICTION RESULT")
    print("=" * 50)

    print("Predicted Hygiene Risk:", prediction)

    if prediction == "Low":
        print("Facility hygiene condition: Good")
    elif prediction == "Medium":
        print("Facility hygiene condition: Needs attention")
    else:
        print("Facility hygiene condition: Requires immediate attention")

except ValueError as error:
    print("\nInvalid input:", error)

except Exception as error:
    print("\nPrediction failed:", error)
