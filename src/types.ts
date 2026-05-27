/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface PatientClinicalData {
  pregnancies: number;
  glucose: number;
  bloodPressure: number;
  skinThickness: number;
  insulin: number;
  bmi: number;
  pedigree: number;
  age: number;
}

export interface FeatureBenchmark {
  id: keyof PatientClinicalData;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  mean: number;
  typicalMin: number;
  typicalMax: number;
  coef: number;
  description: string;
  clinicalImpact: string;
}

export type RiskLevel = 'low' | 'moderate' | 'high';

export interface SavedCalculation {
  id: string;
  alias: string;
  timestamp: string;
  inputs: PatientClinicalData;
  probability: number;
  riskLevel: RiskLevel;
}
