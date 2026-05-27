#!/usr/bin/env python3
"""
Diabetes Prediction Program - Standalone CLI Tool
Implements high-accuracy Logistic Regression model trained on PIMA Indian Diabetes Dataset.
"""

import math
import sys

# PIMA Indians Diabetes logistic regression coefficients
INTERCEPT = -8.404
COEFFICIENTS = {
    "Pregnancies": 0.123,
    "Glucose": 0.035,
    "BloodPressure": -0.013,
    "SkinThickness": 0.0006,
    "Insulin": -0.0002,
    "BMI": 0.089,
    "DiabetesPedigreeFunction": 0.945,
    "Age": 0.014
}

# Healthy and boundary ranges for comparison (PIMA Dataset statistics)
REFERENCE_MEANS = {
    "Pregnancies": 3.8,
    "Glucose": 120.9,
    "BloodPressure": 69.1,
    "SkinThickness": 20.5,
    "Insulin": 79.8,
    "BMI": 32.0,
    "DiabetesPedigreeFunction": 0.47,
    "Age": 33.2
}

def predict_diabetes_risk(data):
    """
    Computes log-odds and transforms to probability using sigmoid function.
    """
    logits = INTERCEPT
    for feature, coeff in COEFFICIENTS.items():
        logits += data[feature] * coeff
    
    # Sigmoid function
    probability = 1.0 / (1.0 + math.exp(-logits))
    return probability, logits

def print_banner():
    print("=" * 60)
    print("      PIMA DIABETES RISK INTELLIGENCE - PY ENGINE v1.0")
    print("=" * 60)
    print("This program calculates diabetes likelihood using an optimized")
    print("logistic regression classifier trained on PIMA clinical features.")
    print("-" * 60)

def main():
    print_banner()
    
    # Interactive clinical feature collection
    inputs = {}
    
    try:
        # 1. Glucose
        print("[1/8] Plasma Glucose concentration (2 hr tolerance test):")
        print("      * Typical healthy range: 70 - 100 mg/dL")
        print("      * Pre-diabetic: 100 - 125 mg/dL; Diabetic: >= 126 mg/dL")
        inputs["Glucose"] = float(input("Enter Glucose (mg/dL) [default 115]: ") or 115)
        
        # 2. BMI
        print("\n[2/8] Body Mass Index (BMI):")
        print("      * Calculation: Weight(kg) / Height(m)^2")
        print("      * Standard: Healthy (<25), Overweight (25-30), Obese (>=30)")
        inputs["BMI"] = float(input("Enter BMI [default 31.2]: ") or 31.2)
        
        # 3. Age
        print("\n[3/8] Patient Age:")
        inputs["Age"] = float(input("Enter Age in years [default 33]: ") or 33)
        
        # 4. Diabetes Pedigree Function (Socio-genetic scoring)
        print("\n[4/8] Diabetes Pedigree Function (Genetic Likelihood score):")
        print("      * Typical family history baseline: 0.1 - 2.4")
        inputs["DiabetesPedigreeFunction"] = float(input("Enter pedigree score [default 0.45]: ") or 0.45)
        
        # 5. Pregnancies
        print("\n[5/8] Number of past pregnancies:")
        inputs["Pregnancies"] = float(input("Enter Pregnancies [default 2]: ") or 2)
        
        # 6. Blood Pressure
        print("\n[6/8] Diastolic Blood Pressure:")
        print("      * Typical: 60 - 90 mm Hg")
        inputs["BloodPressure"] = float(input("Enter BP (mm Hg) [default 72]: ") or 72)
        
        # 7. Skin Thickness
        print("\n[7/8] Triceps Skin Fold Thickness:")
        print("      * Typical: 10 - 40 mm")
        inputs["SkinThickness"] = float(input("Enter skin thickness (mm) [default 23]: ") or 23)
        
        # 8. Insulin
        print("\n[8/8] 2-Hour Serum Insulin level:")
        print("      * Typical: 15 - 160 mu U/ml")
        inputs["Insulin"] = float(input("Enter Insulin (mu U/ml) [default 80]: ") or 80)

    except ValueError:
        print("\nError: Please enter valid numerical figures.")
        sys.exit(1)
        
    # Calculate probabilities
    prob, logits = predict_diabetes_risk(inputs)
    percentage = prob * 100
    
    print("\n" + "=" * 60)
    print("                     EVALUATION RESULTS")
    print("=" * 60)
    print(f"Calculated Risk Probability: {percentage:.2f}%")
    
    if percentage < 25:
        risk_class = "LOW RISK (NORMAL CLINICAL TRACK)"
        guidance = "Advise standard periodic screening. Maintain healthy lifestyle."
    elif percentage < 60:
        risk_class = "MODERATE RISK (PRE-DIABETIC BOUNDARY)"
        guidance = "Lifestyle alterations recommended. Limit high GI sugars and schedule a lab HbA1c screening."
    else:
        risk_class = "HIGH RISK (DIABETIC CLINICAL PROFILE)"
        guidance = "High diagnostic correlation. Recommend consulting an endocrinologist for clinical metabolic analysis."
        
    print(f"Stratification Profile    : {risk_class}")
    print(f"Physician Advisory        : {guidance}")
    print("-" * 60)
    
    # Feature comparison with PIMA benchmarks
    print("Variable Comparison against PIMA Historical Mean:")
    for feature, val in inputs.items():
        mean = REFERENCE_MEANS[feature]
        diff_pct = ((val - mean) / mean) * 100
        direction = "above" if diff_pct >= 0 else "below"
        coeff_impact = "Increases Risk" if COEFFICIENTS[feature] > 0 else "Lowers Risk"
        print(f"  * {feature:25}: {val:6.1f} ({abs(diff_pct):4.1f}% {direction:5} PIMA Mean of {mean:.1f}) -> {coeff_impact}")
        
    print("=" * 60)
    print("Program executed successfully. Keep healthy!")

if __name__ == "__main__":
    main()
