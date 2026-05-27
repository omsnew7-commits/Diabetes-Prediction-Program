/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FeatureBenchmark, SavedCalculation } from './types';

// Raw Logistic Regression Intercept trained on classic PIMA Dataset
export const PIMA_INTERCEPT = -8.404;

export const CLINICAL_FEATURES: FeatureBenchmark[] = [
  {
    id: 'glucose',
    label: 'Plasma Glucose',
    unit: 'mg/dL',
    min: 0,
    max: 200,
    step: 1,
    mean: 120.9,
    typicalMin: 70,
    typicalMax: 100,
    coef: 0.035,
    description: 'Glucose concentration 2 hours in an oral glucose tolerance test. The primary diagnostic biomarker for insulin resistance.',
    clinicalImpact: 'Extremely Strong. Every +10 mg/dL increases log-odds of classification by +0.35.'
  },
  {
    id: 'bmi',
    label: 'Body Mass Index (BMI)',
    unit: 'kg/m²',
    min: 10.0,
    max: 60.0,
    step: 0.1,
    mean: 32.0,
    typicalMin: 18.5,
    typicalMax: 24.9,
    coef: 0.089,
    description: 'Ratio of body weight to squared height. High adipose tissue presence correlates with peripheral insulin resistance.',
    clinicalImpact: 'Very High. Each increment increases cellular block. Correlates highly with metabolic syndrome.'
  },
  {
    id: 'age',
    label: 'Patient Age',
    unit: 'years',
    min: 21,
    max: 90,
    step: 1,
    mean: 33.2,
    typicalMin: 21,
    typicalMax: 45,
    coef: 0.014,
    description: 'Age in completed years. Metabolic rates, beta-cell function, and insulin production curve down naturally with advanced age.',
    clinicalImpact: 'Moderate. Represents cumulative wear-and-tear on glucose control and endocrine pathways.'
  },
  {
    id: 'pedigree',
    label: 'Diabetes Pedigree Function',
    unit: 'score',
    min: 0.05,
    max: 2.50,
    step: 0.01,
    mean: 0.47,
    typicalMin: 0.10,
    typicalMax: 0.50,
    coef: 0.945,
    description: 'Score reflecting hereditary genetic predisposition based on family tree and prevalence of diabetic history.',
    clinicalImpact: 'Strong. High scores indicate heavy genetic risk factor components, multiplying other physical vulnerabilities.'
  },
  {
    id: 'pregnancies',
    label: 'Pregnancies',
    unit: 'times',
    min: 0,
    max: 17,
    step: 1,
    mean: 3.8,
    typicalMin: 0,
    typicalMax: 2,
    coef: 0.123,
    description: 'Number of times pregnant. Gestational shifts and hormonal variations impact permanent insulin responses.',
    clinicalImpact: 'Moderate. High parity influences general maternal endocrine balance and future risk.'
  },
  {
    id: 'bloodPressure',
    label: 'Diastolic Blood Pressure',
    unit: 'mm Hg',
    min: 40,
    max: 130,
    step: 1,
    mean: 69.1,
    typicalMin: 60,
    typicalMax: 80,
    coef: -0.013,
    description: 'Diastolic pressure reflects baseline arterial resistance. Often comorbid with metabolic syndromes.',
    clinicalImpact: 'Minor negative correlation in raw multi-variable models due to glucose interaction traits.'
  },
  {
    id: 'skinThickness',
    label: 'Skin Fold Thickness',
    unit: 'mm',
    min: 5,
    max: 99,
    step: 1,
    mean: 20.5,
    typicalMin: 10,
    typicalMax: 30,
    coef: 0.0006,
    description: 'Triceps skinfold thickness. Measures subcutaneous adipose thickness levels.',
    clinicalImpact: 'Negligible individual raw impact; highly interactive alongside BMI.'
  },
  {
    id: 'insulin',
    label: '2-Hour Insulin Level',
    unit: 'μU/mL',
    min: 15,
    max: 850,
    step: 5,
    mean: 79.8,
    typicalMin: 16,
    typicalMax: 166,
    coef: -0.0002,
    description: '2-Hour serum insulin. Reflects pancreatic compensate levels. Extreme highs show pancreatic strain.',
    clinicalImpact: 'Slight negative raw weight due to variance when glucose and BMI are already accounted for.'
  }
];

export const PRESET_PROFILES: { label: string; description: string; data: any }[] = [
  {
    label: 'Healthy Young Adult',
    description: 'Excellent metabolic profile, active, normal BMI, normal fasting glucose.',
    data: {
      pregnancies: 0,
      glucose: 85,
      bloodPressure: 68,
      skinThickness: 15,
      insulin: 65,
      bmi: 21.5,
      pedigree: 0.18,
      age: 24
    }
  },
  {
    label: 'Pre-diabetic Boundary',
    description: 'Middling sugar retention, slightly elevated weight, moderate historic family tree.',
    data: {
      pregnancies: 1,
      glucose: 118,
      bloodPressure: 74,
      skinThickness: 28,
      insulin: 110,
      bmi: 27.8,
      pedigree: 0.42,
      age: 35
    }
  },
  {
    label: 'High-Risk Obesity & Genetics',
    description: 'High systemic glucose, advanced BMI, heavy genetic pedigree scores.',
    data: {
      pregnancies: 3,
      glucose: 168,
      bloodPressure: 82,
      skinThickness: 42,
      insulin: 280,
      bmi: 39.4,
      pedigree: 1.15,
      age: 44
    }
  },
  {
    label: 'Elderly Metabolic Syndrome',
    description: 'Aged endocrine system, high glucose, moderate BMI, weak insulin production.',
    data: {
      pregnancies: 4,
      glucose: 142,
      bloodPressure: 78,
      skinThickness: 22,
      insulin: 85,
      bmi: 29.5,
      pedigree: 0.55,
      age: 68
    }
  }
];

// Helper to calculate exact Logistic Regression Risk Probability
export function calculatePimaProbability(data: any): { probability: number; logits: number } {
  let logits = PIMA_INTERCEPT;
  CLINICAL_FEATURES.forEach((feat) => {
    const val = data[feat.id] ?? feat.mean;
    logits += val * feat.coef;
  });

  const probability = 1.0 / (1.0 + Math.exp(-logits));
  return { probability, logits };
}
