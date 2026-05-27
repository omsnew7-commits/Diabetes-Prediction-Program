/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  CLINICAL_FEATURES, 
  PRESET_PROFILES, 
  calculatePimaProbability, 
  PIMA_INTERCEPT 
} from './data';
import { PatientClinicalData, SavedCalculation, RiskLevel } from './types';
import { 
  Activity, 
  Terminal, 
  ArrowRight, 
  BarChart2, 
  Download, 
  Copy, 
  Check, 
  RotateCcw, 
  Info, 
  Shield, 
  Save, 
  Zap, 
  AlertCircle, 
  Heart, 
  Plus, 
  Trash2,
  ListFilter,
  ChevronDown,
  ChevronUp,
  Calculator,
  Sparkles,
  Settings
} from 'lucide-react';

function getIntuitiveMetadata(id: string, currentVal: number) {
  switch (id) {
    case 'glucose':
      return {
        title: 'Fasting Blood Sugar',
        meaning: `Your blood sugar level after not eating for 8+ hours. Normal levels are typically under 100 mg/dL.`,
        tip: 'Lower fasting blood sugar by consistently avoiding simple sugars, moving after meals, and getting restorative sleep.',
        badge: currentVal < 100 ? 'Healthy Range 🟢' : currentVal < 126 ? 'Borderline High 🟡' : 'Significantly High 🔴'
      };
    case 'bmi':
      return {
        title: 'Body Size Index (BMI)',
        meaning: `An index based on height and weight. Your reading is ${currentVal}. Under 25 is ideal, while over 30 indicates metabolic weight strain.`,
        tip: 'Even modest weight management (such as reducing 5-10 lbs) significantly relieves strain on insulin pathways.',
        badge: currentVal < 25 ? 'Healthy Weight 🟢' : currentVal < 30 ? 'Moderately High 🟡' : 'High Gravity Strain 🔴'
      };
    case 'age':
      return {
        title: 'Biological Age',
        meaning: `Your age of ${currentVal} years. As we grow older, our metabolism and pancreatic insulin pathways naturally experience safe slowdown.`,
        tip: 'Pacing out your day, daily walking routines, and standard strength preservation keep metabolic functions young.',
        badge: currentVal < 35 ? 'Youthful Vitality 🟢' : currentVal < 50 ? 'Steady Pacing 🟡' : 'Vigilant Health Upkeep 🔴'
      };
    case 'pedigree':
      return {
        title: 'Family History Influence',
        meaning: `A genetic score based on close family members diagnosed with diabetes. Your current level is ${currentVal.toFixed(2)}.`,
        tip: 'Remember, family history is NOT destiny! Daily active choices are highly powerful in offsetting inherited predispositions.',
        badge: currentVal < 0.35 ? 'Low Family History 🟢' : currentVal < 0.70 ? 'Moderate Family History 🟡' : 'Heavy Lineage Influence 🔴'
      };
    case 'pregnancies':
      return {
        title: 'Past Bio-Pregnancies',
        meaning: `The count of biological pregnancies (currently ${currentVal}). Gestational shifts temporarily alter maternal insulin pathways.`,
        tip: 'Regular exercise and mineral-rich fiber intake before/after pregnancies help stabilize long-term hormones.',
        badge: currentVal === 0 ? 'No Gestational Stress 🟢' : currentVal <= 3 ? 'Typical Maternal Pacing 🟡' : 'High Biological Parity 🔴'
      };
    case 'bloodPressure':
      return {
        title: 'Resting Blood Pressure',
        meaning: `Your bottom reading (diastolic pressure), showing baseline vascular strain. Normal is generally below 80 mmHg.`,
        tip: 'Support healthy blood vessels by incorporating potassium-rich foods, lowering sodium, and maintaining daily hydration.',
        badge: currentVal < 80 ? 'Optimal Vascular State 🟢' : currentVal <= 90 ? 'Slightly Strained 🟡' : 'Strained / Needs Focus 🔴'
      };
    case 'skinThickness':
      return {
        title: 'Subcutaneous Fat Buffer',
        meaning: `An estimate of standard tissue reserves (${currentVal} mm under the arm). Shows general adipose distribution.`,
        tip: 'Elevate active muscle reserves via resistance training to enhance physical sugar storage and burn fuel faster.',
        badge: currentVal < 20 ? 'Lean Active Base 🟢' : currentVal <= 35 ? 'Comfortable Reserves 🟡' : 'Vast Tissue Accumulation 🔴'
      };
    case 'insulin':
      return {
        title: 'Active Insulin Reserve',
        meaning: `Insulin hormone active in your body (${currentVal} μU/mL). Higher values can suggest the pancreas is working overtime.`,
        tip: 'Lower metabolic pancreatic strain by pacing meals, avoiding nighttime snacks, and reducing stress.',
        badge: currentVal < 100 ? 'Highly Efficient 🟢' : currentVal < 200 ? 'Active Compensation 🟡' : 'Highly Stressed Pancreas 🔴'
      };
    default:
      return { title: id, meaning: '', tip: '', badge: '' };
  }
}

export interface SymptomDefinition {
  id: string;
  label: string;
  sub: string;
  emoji: string;
  explanation: string;
  severity: 'low' | 'moderate' | 'high';
}

export const DIABETES_SYMPTOMS: SymptomDefinition[] = [
  {
    id: 'polyuria',
    label: 'Frequent Urination',
    sub: 'Needing to use the bathroom unusually often, especially waking multiple times at night.',
    emoji: '💧',
    explanation: 'When blood sugar is too high, kidney cells strain to flush out excess glucose, pulling body fluid along as urine.',
    severity: 'high'
  },
  {
    id: 'polydipsia',
    label: 'Unquenchable Thirst',
    sub: 'Feeling extremely dry or thirsty, even after drinking large amounts of water.',
    emoji: '🥛',
    explanation: 'Your brain signals intense dehydration to replace the heavy fluids lost from active glucose filtration.',
    severity: 'high'
  },
  {
    id: 'weightLoss',
    label: 'Unexplained Weight Loss',
    sub: 'Noticeably dropping pounds without modifying your food intake or adding active workouts.',
    emoji: '⚖️',
    explanation: 'With insufficient insulin function, your muscles and tissues cannot absorb glucose, so they default to burning fat and healthy muscles for basic fuel.',
    severity: 'high'
  },
  {
    id: 'polyphagia',
    label: 'Constant Intense Hunger',
    sub: 'A persistent, intense appetite or craving, even shortly after eating a full meal.',
    emoji: '🍽️',
    explanation: 'Because cell doors stay locked without working insulin pathways, muscles are literally starved for fuel on a cellular level.',
    severity: 'moderate'
  },
  {
    id: 'fatigue',
    label: 'Persistent Exhaustion',
    sub: 'Feeling chronically weak, heavy, or exhausted despite enjoying reasonable and restful sleep.',
    emoji: '🥱',
    explanation: 'Your body is unable to process incoming carbohydrates into active physical ATP cells, so energy reserves stay empty.',
    severity: 'moderate'
  },
  {
    id: 'blurryVision',
    label: 'Hazy or Blurry Vision',
    sub: 'Experiencing temporary focus shifts, fuzziness, or bright eye halo reflections.',
    emoji: '👁️',
    explanation: 'Fluctuating blood sugar levels draw essential fluids out of your eye lenses, altering their physical thickness and focus traits.',
    severity: 'moderate'
  },
  {
    id: 'tingling',
    label: 'Hands or Feet Tingling',
    sub: 'Consistent tingling, pins-and-needles feelings, or partial numbness in hands/feet.',
    emoji: '⚡',
    explanation: 'Excessive blood glucose reduces capillary flow, placing minor stress on peripheral neural pathways.',
    severity: 'high'
  },
  {
    id: 'slowHealing',
    label: 'Slow-Healing Scratches',
    sub: 'Persistent cuts, scratches, or minor insect bites that take weeks to fully close.',
    emoji: '🩹',
    explanation: 'Prolonged elevations in sugar quiet healthy cell regeneration and reduce natural immune cell motility during repairs.',
    severity: 'high'
  }
];

export default function App() {
  // 1. Core State
  const [inputs, setInputs] = useState<PatientClinicalData>({
    pregnancies: 2,
    glucose: 115,
    bloodPressure: 72,
    skinThickness: 23,
    insulin: 80,
    bmi: 31.2,
    pedigree: 0.45,
    age: 33
  });

  const [symptoms, setSymptoms] = useState<Record<string, boolean>>({
    polyuria: false,
    polydipsia: false,
    polyphagia: false,
    weightLoss: false,
    fatigue: false,
    blurryVision: false,
    tingling: false,
    slowHealing: false,
  });

  const [inputMode, setInputMode] = useState<'symptoms' | 'easy' | 'clinical'>('symptoms');
  const [diagnosticMode, setDiagnosticMode] = useState<'friendly' | 'advanced'>('friendly');
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);

  // BMI Estimator helper state
  const [bmiCalcOpen, setBmiCalcOpen] = useState<boolean>(false);
  const [bmiWeight, setBmiWeight] = useState<string>('150');
  const [bmiHeight, setBmiHeight] = useState<string>('67');
  const [bmiUnit, setBmiUnit] = useState<'imperial' | 'metric'>('imperial');

  const [activeTab, setActiveTab] = useState<'interactive' | 'python' | 'distribution' | 'saved'>('interactive');
  const [customAlias, setCustomAlias] = useState<string>('');
  const [savedCalculations, setSavedCalculations] = useState<SavedCalculation[]>([]);
  const [copiedText, setCopiedText] = useState<boolean>(false);
  const [comparisonFeature, setComparisonFeature] = useState<keyof PatientClinicalData>('glucose');

  // Math Evaluation
  const { probability, logits } = calculatePimaProbability(inputs);
  const clinicalPercentage = probability * 100;

  // Symptom Burden Scoring
  const selectedSymptomCount = Object.values(symptoms).filter(Boolean).length;
  let symptomScore = 0;
  if (symptoms.polyuria) symptomScore += 30;
  if (symptoms.polydipsia) symptomScore += 30;
  if (symptoms.weightLoss) symptomScore += 25;
  if (symptoms.tingling) symptomScore += 25;
  if (symptoms.slowHealing) symptomScore += 20;
  if (symptoms.polyphagia) symptomScore += 20;
  if (symptoms.fatigue) symptomScore += 15;
  if (symptoms.blurryVision) symptomScore += 15;

  const symptomRiskPercent = Math.min(98, symptomScore);

  // Blended Joint Risk Assessment Percentage (Weighted combination of Clinical regression and Symptom log)
  const percentage = selectedSymptomCount > 0
    ? Math.min(99.5, clinicalPercentage * 0.45 + symptomRiskPercent * 0.55)
    : clinicalPercentage;

  // Determine classification rank
  let riskLevel: RiskLevel = 'low';
  let riskColor = 'text-emerald-600 bg-emerald-50 border-emerald-200';
  let riskBgGradient = 'from-emerald-50 to-teal-100/30';
  let riskBadgeLabel = diagnosticMode === 'friendly' ? '🌿 Excellent Wellness Pattern' : 'Low Risk (Healthy Core)';
  let riskDescription = diagnosticMode === 'friendly' 
    ? 'Wonderful news! Your numbers and symptom flags currently fall safely within a healthy, well-balanced pattern. Keep enjoying fresh whole foods and regular energy pacing to support your natural vitality.' 
    : 'The current metabolic benchmarks align with normal clinical tracks. Maintain a healthy lifestyle with periodic glucose screening.';

  if (percentage >= 25 && percentage < 60) {
    riskLevel = 'moderate';
    riskColor = 'text-amber-700 bg-amber-50 border-amber-200';
    riskBgGradient = 'from-amber-50 to-orange-100/30';
    riskBadgeLabel = diagnosticMode === 'friendly' ? '⚠️ Borderline / Pre-Diabetic Buffer' : 'Moderate Risk (Prediabetic State)';
    riskDescription = diagnosticMode === 'friendly'
      ? 'A few of your markers or physical symptoms are slightly elevated. This is a very helpful early warning! Simple lifestyle habits, like a pleasant 15-minute walk after meals and hydration, can fully reverse these paths.'
      : 'Some metrics are borderline. Recommendations include limit high-GI simple sugars, increase active cardiovascular exercise, and monitor fasting glucose.';
  } else if (percentage >= 60) {
    riskLevel = 'high';
    riskColor = 'text-rose-700 bg-rose-50 border-rose-200';
    riskBgGradient = 'from-rose-50 to-red-100/30';
    riskBadgeLabel = diagnosticMode === 'friendly' ? '🚩 Needs Supportive Attention' : 'High Risk (Diabetic Profile Match)';
    riskDescription = diagnosticMode === 'friendly'
      ? 'Your physiological indicators and active symptoms show high overlap with standard diabetic patterns. Knowledge is power! This is a proactive opportunity to consult a healthcare guide or schedule a minor routine glucose check-up.'
      : 'High statistical correlation with the original diabetic cohort. Standard recommendation: schedule an HbA1c screening with a specialist.';
  }

  // Effect to load saved diagnostics
  useEffect(() => {
    const saved = localStorage.getItem('pima_saved_trials');
    if (saved) {
      try {
        setSavedCalculations(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse trials:', e);
      }
    }
  }, []);

  // Effect to sync and compute BMI in real-time when weight, height, or unit changes
  useEffect(() => {
    const wNum = parseFloat(bmiWeight);
    const hNum = parseFloat(bmiHeight);
    if (!isNaN(wNum) && wNum > 0 && !isNaN(hNum) && hNum > 0) {
      let calculatedBmi = 0;
      if (bmiUnit === 'imperial') {
        calculatedBmi = (wNum / (hNum * hNum)) * 703;
      } else {
        const heightMeters = hNum / 100;
        calculatedBmi = wNum / (heightMeters * heightMeters);
      }
      if (calculatedBmi >= 10 && calculatedBmi <= 60) {
        setInputs(prev => ({
          ...prev,
          bmi: parseFloat(calculatedBmi.toFixed(1))
        }));
      }
    }
  }, [bmiWeight, bmiHeight, bmiUnit]);

  const handleApplyPreset = (presetData: PatientClinicalData) => {
    setInputs({ ...presetData });
  };

  const handleFieldChange = (key: keyof PatientClinicalData, value: number) => {
    setInputs(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleReset = () => {
    setInputs({
      pregnancies: 2,
      glucose: 115,
      bloodPressure: 72,
      skinThickness: 23,
      insulin: 80,
      bmi: 31.2,
      pedigree: 0.45,
      age: 33
    });
    setCustomAlias('');
  };

  const handleSaveCalculation = () => {
    const aliasToUse = customAlias.trim() || `Simulation @ ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    const newCalc: SavedCalculation = {
      id: Math.random().toString(36).substr(2, 9),
      alias: aliasToUse,
      timestamp: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      inputs,
      probability,
      riskLevel
    };

    const updated = [newCalc, ...savedCalculations];
    setSavedCalculations(updated);
    localStorage.setItem('pima_saved_trials', JSON.stringify(updated));
    setCustomAlias('');
  };

  const handleDeleteSaved = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedCalculations.filter(c => c.id !== id);
    setSavedCalculations(updated);
    localStorage.setItem('pima_saved_trials', JSON.stringify(updated));
  };

  const loadSavedCalculation = (calc: SavedCalculation) => {
    setInputs(calc.inputs);
    setActiveTab('interactive');
  };

  const triggerRawPythonDownload = () => {
    const pythonCode = `#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
PIMA Diabetes Risk Predictor - Lightweight Logistic Regression Model
Standalone diagnostic CLI script.
"""

import math
import sys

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

def predict_risk(inputs):
    logits = INTERCEPT
    for key, coeff in COEFFICIENTS.items():
        logits += inputs[key] * coeff
    probability = 1.0 / (1.0 + math.exp(-logits))
    return probability

def main():
    print("=" * 60)
    print("      PIMA DIABETES STANDALONE PYTHON REGRESSION DESKTOP")
    print("=" * 60)
    
    # Pre-seeded test values
    p_data = {
        "Pregnancies": 2.0,
        "Glucose": 115.0,
        "BloodPressure": 72.0,
        "SkinThickness": 23.0,
        "Insulin": 80.0,
        "BMI": 31.2,
        "DiabetesPedigreeFunction": 0.45,
        "Age": 33.0
    }
    
    # Override via interactive questions
    print("Calculate a custom classification? (Y/N): ")
    ans = input().strip().lower()
    if ans == 'y':
        p_data["Pregnancies"] = float(input("Number of Pregnancies [2]: ") or 2)
        p_data["Glucose"] = float(input("Plasma Glucose 2h test (mg/dL) [115]: ") or 115)
        p_data["BloodPressure"] = float(input("Diastolic Blood Pressure (mmHg) [72]: ") or 72)
        p_data["SkinThickness"] = float(input("Skin fold thickness (mm) [23]: ") or 23)
        p_data["Insulin"] = float(input("2h Serum Insulin (mu U/ml) [80]: ") or 80)
        p_data["BMI"] = float(input("Body Mass Index (BMI) [31.2]: ") or 31.2)
        p_data["DiabetesPedigreeFunction"] = float(input("Genetic pedigree score [0.45]: ") or 0.45)
        p_data["Age"] = float(input("Patient Age (years) [33]: ") or 33)

    prob = predict_risk(p_data)
    percent = prob * 100
    
    print("-" * 60)
    print(f"Computed Likelihood Rank: {percent:.2f}% Chance of Classification")
    if percent < 25:
        print("Stratification Rank     : LOW RISK")
    elif percent < 60:
        print("Stratification Rank     : MODERATE RISK (PREDIABETIC BOUNDARY)")
    else:
        print("Stratification Rank     : HIGH RISK (DIABETIC CLASSIFICATION)")
    print("=" * 60)

if __name__ == "__main__":
    main();
`;
    const blob = new Blob([pythonCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'diabetes_predictor.py';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyCodeText = () => {
    const pythonCodeStr = `# PIMA Diabetes Risk Predictor stand-alone model
import math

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

def predict_risk(data):
    logits = INTERCEPT
    for key, val in data.items():
        logits += val * COEFFICIENTS[key]
    return 1.0 / (1.0 + math.exp(-logits))`;
    
    navigator.clipboard.writeText(pythonCodeStr);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased selection:bg-indigo-100 selection:text-indigo-950 font-sans flex flex-col">
      {/* 1. Header Banner */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-50 px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 rounded-2xl text-white shadow-md shadow-indigo-100 shrink-0">
              <Activity className="h-6 w-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full tracking-wider">
                  Interactive Health Advisor
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping"></span> Live Analyzer
                </span>
              </div>
              <h1 className="font-display font-extrabold text-xl text-slate-900 tracking-tight leading-none mt-1">
                Diabetes Risk & Wellness Center
              </h1>
            </div>
          </div>
          
          {/* Mode Switcher for Intuitive Layout */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/60 shadow-xs">
            <button
              onClick={() => setDiagnosticMode('friendly')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all flex items-center gap-1.5 cursor-pointer ${
                diagnosticMode === 'friendly'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>🌿 Simple & Friendly</span>
            </button>
            <button
              onClick={() => setDiagnosticMode('advanced')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all flex items-center gap-1.5 cursor-pointer ${
                diagnosticMode === 'advanced'
                  ? 'bg-white text-rose-700 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>🩺 Clinical Details</span>
            </button>
          </div>
        </div>
      </header>

      {/* 2. Main Content Grid */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: Clinical Inputs (Occupies 5 columns on desktop) */}
        <section id="patient-inputs-section" className="lg:col-span-5 space-y-5 bg-white border border-slate-200 shadow-sm rounded-3xl p-5 sm:p-6 lg:max-h-[820px] lg:flex lg:flex-col lg:overflow-hidden">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between shrink-0">
            <div>
              <h2 className="font-display font-black text-lg text-slate-900">
                {diagnosticMode === 'friendly' ? 'About Your Body' : 'Patient Biology'}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5 font-semibold">
                {diagnosticMode === 'friendly' 
                  ? 'Input simple habits & numbers below to check your score:' 
                  : 'Enter clinical lab biosensors to run exact multivariate diagnostics'}
              </p>
            </div>
            <button
              onClick={handleReset}
              className="text-slate-400 hover:text-indigo-600 p-1.5 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
              title="Reset metrics to standard baseline"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Interactive Mode Toggle */}
          <div className="bg-slate-100 p-1 rounded-2xl flex gap-1 border border-slate-200/50 shrink-0">
            <button
              type="button"
              onClick={() => setInputMode('symptoms')}
              className={`flex-1 text-center py-2 px-1 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                inputMode === 'symptoms'
                  ? 'bg-white text-rose-700 shadow-xs ring-1 ring-rose-500/10'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Heart className="w-3.5 h-3.5 text-rose-500" />
              <span>🌿 Symptoms Log</span>
            </button>
            <button
              type="button"
              onClick={() => setInputMode('easy')}
              className={`flex-1 text-center py-2 px-1 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                inputMode === 'easy'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>⚡ Body Stats</span>
            </button>
            <button
              type="button"
              onClick={() => setInputMode('clinical')}
              className={`flex-1 text-center py-2 px-1 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                inputMode === 'clinical'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Settings className="w-3.5 h-3.5 text-slate-500" />
              <span>🔬 Deep Labs</span>
            </button>
          </div>

          {/* Quick presets selectors (Always handy!) */}
          <div className="bg-slate-50/50 p-3 rounded-2xl border border-slate-200/55 shrink-0">
            <span className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider block mb-2">
              Select Preset Demographics
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {PRESET_PROFILES.map((preset, idx) => {
                const isMatching = Math.abs(inputs.glucose - preset.data.glucose) < 2 &&
                                   Math.abs(inputs.bmi - preset.data.bmi) < 0.5;
                return (
                  <button
                    key={idx}
                    onClick={() => handleApplyPreset(preset.data)}
                    className={`text-left p-2.5 border rounded-xl transition-all hover:bg-white select-none cursor-pointer ${
                      isMatching 
                        ? 'border-indigo-600 bg-indigo-50/55 ring-1 ring-indigo-600/10' 
                        : 'border-slate-200 bg-white/70 hover:border-slate-300'
                    }`}
                  >
                    <span className={`text-[11px] font-bold block leading-tight ${
                      isMatching ? 'text-indigo-700' : 'text-slate-700'
                    }`}>
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* DYNAMIC FORM VIEWS WITH SCROLLBAR */}
          <div className="flex-1 lg:overflow-y-auto pr-1.5 space-y-5 focus:outline-none">
            {inputMode === 'symptoms' ? (
              <div className="space-y-4 pt-1 animate-fadeIn">
                <div className="bg-rose-50/30 border border-rose-150 p-3.5 rounded-2xl">
                  <span className="text-xs font-extrabold text-rose-950 block">🌿 Smart Symptom Checklist</span>
                  <p className="text-[10px] text-slate-600 leading-relaxed font-semibold mt-1">
                    Please tick any options below representing your current feelings or habits. Active signs are dynamically combined with metabolic parameters to gauge total risk.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {DIABETES_SYMPTOMS.map((sym) => {
                    const isChecked = symptoms[sym.id] || false;
                    return (
                      <div
                        key={sym.id}
                        id={`symptom-card-${sym.id}`}
                        onClick={() => setSymptoms(prev => ({ ...prev, [sym.id]: !isChecked }))}
                        className={`p-3 border rounded-2xl flex items-start gap-3 transition-all cursor-pointer select-none ${
                          isChecked
                            ? 'border-rose-600 bg-rose-50/30 ring-1 ring-rose-500/10'
                            : 'border-slate-150 bg-slate-50/20 hover:border-slate-350 hover:bg-white'
                        }`}
                      >
                        <div className={`mt-0.5 w-4.5 h-4.5 rounded-md border flex items-center justify-center transition-all shrink-0 ${
                          isChecked 
                            ? 'bg-rose-600 border-rose-600 text-white shadow-xs' 
                            : 'border-slate-300 bg-white'
                        }`}>
                          {isChecked && <Check className="w-3 w-3 stroke-[3]" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-sm shrink-0">{sym.emoji}</span>
                            <span className="text-xs font-black text-slate-900 leading-none">{sym.label}</span>
                            <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded-md shrink-0 ${
                              sym.severity === 'high' 
                                ? 'bg-rose-100/50 text-rose-700' 
                                : 'bg-amber-100/50 text-amber-700'
                            }`}>
                              {sym.severity === 'high' ? 'High Concern' : 'Symptom'}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500 font-semibold leading-normal mt-1">
                            {sym.sub}
                          </p>
                          {isChecked && (
                            <div className="text-[9px] text-slate-700 font-semibold bg-white p-2 mt-2 rounded-xl border border-rose-100/40 leading-snug">
                              🎯 <strong>Why this happens:</strong> {sym.explanation}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Quick action buttons to reset/pre-fill symptoms with high UX comfort */}
                <div className="flex gap-2.5 justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSymptoms({
                        polyuria: false,
                        polydipsia: false,
                        polyphagia: false,
                        weightLoss: false,
                        fatigue: false,
                        blurryVision: false,
                        tingling: false,
                        slowHealing: false,
                      });
                    }}
                    className="px-3 py-1.5 border border-slate-200 hover:border-slate-300 text-slate-500 rounded-xl text-[10px] font-black cursor-pointer bg-white transition-colors"
                  >
                    Clear All
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSymptoms({
                        polyuria: true,
                        polydipsia: true,
                        polyphagia: false,
                        weightLoss: false,
                        fatigue: true,
                        blurryVision: false,
                        tingling: false,
                        slowHealing: false,
                      });
                    }}
                    className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-100/65 rounded-xl text-[10px] font-black cursor-pointer transition-colors"
                  >
                    Typical Hyperglycemia Preset
                  </button>
                </div>
              </div>
            ) : inputMode === 'easy' ? (
              <div className="space-y-5 pt-1">
              
              {/* 1. Fasting Plasma Glucose sugar (The main driver) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="easy-glucose" className="flex items-center gap-1">
                    <span className="text-xs font-bold text-slate-800">1. Fasting Blood Glucose</span>
                    <span className="text-[10px] text-slate-400">(mg/dL)</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    {/* Direct numerical entry box for extreme user comfort */}
                    <input
                      id="easy-glucose"
                      type="number"
                      min="0"
                      max="200"
                      value={inputs.glucose}
                      onChange={(e) => handleFieldChange('glucose', Math.min(200, Math.max(0, parseInt(e.target.value) || 0)))}
                      className="w-16 px-1.5 py-0.5 text-center font-mono text-xs font-black border border-slate-200 rounded-lg bg-indigo-50/20 text-indigo-900"
                    />
                  </div>
                </div>

                {/* Slider with visual side stepping buttons to make sliding painless */}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleFieldChange('glucose', Math.max(0, inputs.glucose - 5))}
                    className="w-7 h-7 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg font-mono text-xs font-bold flex items-center justify-center cursor-pointer transition-colors"
                    title="-5 mg/dL"
                  >
                    -
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="200"
                    step="1"
                    value={inputs.glucose}
                    onChange={(e) => handleFieldChange('glucose', parseInt(e.target.value))}
                    className="flex-1 h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleFieldChange('glucose', Math.min(200, inputs.glucose + 5))}
                    className="w-7 h-7 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg font-mono text-xs font-bold flex items-center justify-center cursor-pointer transition-colors"
                    title="+5 mg/dL"
                  >
                    +
                  </button>
                </div>

                {/* Highly readable Clinical ranges feedback */}
                <div className="grid grid-cols-3 gap-1 text-[9px] font-bold text-center pt-0.5">
                  <div 
                    onClick={() => handleFieldChange('glucose', 85)}
                    className={`p-1 rounded-md border transition-all cursor-pointer ${
                      inputs.glucose < 100 
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800 font-extrabold ring-1 ring-emerald-300/25' 
                        : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'
                    }`}
                  >
                    {"Fasting Normal (<100)"}
                  </div>
                  <div 
                    onClick={() => handleFieldChange('glucose', 115)}
                    className={`p-1 rounded-md border transition-all cursor-pointer ${
                      inputs.glucose >= 100 && inputs.glucose < 126
                        ? 'bg-amber-50 border-amber-200 text-amber-800 font-extrabold ring-1 ring-amber-300/25' 
                        : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'
                    }`}
                  >
                    Prediabetic (100–125)
                  </div>
                  <div 
                    onClick={() => handleFieldChange('glucose', 160)}
                    className={`p-1 rounded-md border transition-all cursor-pointer ${
                      inputs.glucose >= 126 
                        ? 'bg-rose-50 border-rose-200 text-rose-800 font-extrabold ring-1 ring-rose-300/25' 
                        : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'
                    }`}
                  >
                    Diabetic Sugar (126+)
                  </div>
                </div>
              </div>

              {/* 2. Weight Category & Body Mass Index (BMI) with live Calculator */}
              <div className="space-y-2 border-t border-slate-100 pt-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-bold text-slate-800">2. Body Mass Index (BMI)</span>
                    <span className="text-[10px] text-slate-400">(kg/m²)</span>
                  </div>
                  <input
                    id="easy-bmi"
                    type="number"
                    min="10"
                    max="60"
                    step="0.1"
                    value={inputs.bmi}
                    onChange={(e) => handleFieldChange('bmi', Math.min(60, Math.max(10, parseFloat(e.target.value) || 10)))}
                    className="w-16 px-1.5 py-0.5 text-center font-mono text-xs font-black border border-slate-200 rounded-lg bg-indigo-50/20 text-indigo-900"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleFieldChange('bmi', Math.max(10, parseFloat((inputs.bmi - 1).toFixed(1))))}
                    className="w-7 h-7 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg font-mono text-xs font-bold flex items-center justify-center cursor-pointer transition-colors"
                  >
                    -
                  </button>
                  <input
                    type="range"
                    min="10.0"
                    max="60.0"
                    step="0.1"
                    value={inputs.bmi}
                    onChange={(e) => handleFieldChange('bmi', parseFloat(parseFloat(e.target.value).toFixed(1)))}
                    className="flex-1 h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleFieldChange('bmi', Math.min(60, parseFloat((inputs.bmi + 1).toFixed(1))))}
                    className="w-7 h-7 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg font-mono text-xs font-bold flex items-center justify-center cursor-pointer transition-colors"
                  >
                    +
                  </button>
                </div>

                {/* BMI ESTIMATOR EXPANDER DRAWER (No complex formulas, simple human friendly input helper) */}
                <div className="pt-0.5">
                  <button
                    type="button"
                    onClick={() => setBmiCalcOpen(!bmiCalcOpen)}
                    className="w-full flex items-center justify-between text-[11px] font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50/50 hover:bg-indigo-100/50 px-3 py-2 rounded-xl border border-indigo-100/40 transition-all cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      <Calculator className="w-3.5 h-3.5" />
                      Don't know your BMI? Estimate it here
                    </span>
                    <span>{bmiCalcOpen ? "Hide ✕" : "Calculate ➜"}</span>
                  </button>

                  {bmiCalcOpen && (
                    <div className="mt-2 p-3 border border-indigo-100 bg-indigo-50/25 rounded-2xl space-y-3 animate-fadeIn">
                      <div className="flex justify-between items-center bg-white p-0.5 rounded-xl border border-slate-150">
                        <button
                          type="button"
                          onClick={() => setBmiUnit('imperial')}
                          className={`flex-1 text-center py-1 rounded-lg text-[10px] font-bold transition-all ${
                            bmiUnit === 'imperial' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          Imperial (lbs/in)
                        </button>
                        <button
                          type="button"
                          onClick={() => setBmiUnit('metric')}
                          className={`flex-1 text-center py-1 rounded-lg text-[10px] font-bold transition-all ${
                            bmiUnit === 'metric' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          Metric (kg/cm)
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-500 font-bold block">
                            Patient Weight ({bmiUnit === 'imperial' ? 'Lbs' : 'Kg'})
                          </label>
                          <input
                            type="number"
                            value={bmiWeight}
                            onChange={(e) => setBmiWeight(e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs font-bold border border-slate-200 rounded-xl bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                            placeholder={bmiUnit === 'imperial' ? 'e.g. 150' : 'e.g. 70'}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-500 font-bold block">
                            Patient Height ({bmiUnit === 'imperial' ? 'Inches' : 'Cm'})
                          </label>
                          <input
                            type="number"
                            value={bmiHeight}
                            onChange={(e) => setBmiHeight(e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs font-bold border border-slate-200 rounded-xl bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                            placeholder={bmiUnit === 'imperial' ? 'e.g. 66 (5ft 6)' : 'e.g. 170'}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[11px] bg-white p-2 border border-indigo-100 rounded-xl">
                        <span className="font-semibold text-slate-500">Auto Computed BMI:</span>
                        <span className="font-mono font-black text-indigo-700">{inputs.bmi} kg/m²</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Human Friendly Weight Category presets */}
                <div className="grid grid-cols-4 gap-1 text-[9px] text-slate-500 font-bold text-center">
                  {[
                    { label: 'Healthy (22)', val: 22.0 },
                    { label: 'Overwt (27)', val: 27.5 },
                    { label: 'Obese I (32)', val: 32.2 },
                    { label: 'Obese II (41)', val: 41.5 }
                  ].map((preset, pIdx) => (
                    <button
                      key={pIdx}
                      type="button"
                      onClick={() => handleFieldChange('bmi', preset.val)}
                      className={`py-1 rounded border transition-colors cursor-pointer ${
                        Math.abs(inputs.bmi - preset.val) < 1.5 
                          ? 'bg-indigo-50 border-indigo-200 text-indigo-800 font-extrabold' 
                          : 'bg-white border-slate-100 hover:border-slate-200 text-slate-400'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Family Diabetes history (Easiest representation of Pedigree Function!) */}
              <div className="space-y-2 border-t border-slate-100 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">3. Hereditary Family History</span>
                  <span className="text-[11px] font-mono font-extrabold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">
                    Score: {inputs.pedigree.toFixed(2)}
                  </span>
                </div>
                
                <p className="text-[10px] text-slate-400 leading-snug">
                  Select the match that aligns with biological relatives diagnosed with Type 1 or Type 2 Diabetes:
                </p>

                {/* Segmented Preset selection buttons describing pedigree score in plain English */}
                <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                  {[
                    { label: '🟢 Minimal / None', value: 0.18, desc: 'No known family history' },
                    { label: '🟡 Minor Case', value: 0.38, desc: 'Distant relatives (Aunts/Uncles)' },
                    { label: '🟠 Moderate Case', value: 0.65, desc: 'One close parent or sibling' },
                    { label: '🔴 Heavy Heredity', value: 1.25, desc: 'Multiple generations diagnosed' }
                  ].map((item, iIdx) => {
                    const isSelected = Math.abs(inputs.pedigree - item.value) < 0.12;
                    return (
                      <button
                        key={iIdx}
                        type="button"
                        onClick={() => handleFieldChange('pedigree', item.value)}
                        className={`text-left p-2 border rounded-xl transition-all cursor-pointer ${
                          isSelected 
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-800 ring-1 ring-indigo-500/10' 
                            : 'border-slate-100 bg-slate-50/40 text-slate-600 hover:border-slate-200 hover:bg-white'
                        }`}
                      >
                        <span className="text-[10px] font-extrabold block">{item.label}</span>
                        <span className="text-[9px] text-slate-400 block mt-0.5 line-clamp-1">{item.desc}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Micro slider just in case they have an exact pedigree function figure */}
                <input
                  type="range"
                  min="0.08"
                  max="2.42"
                  step="0.01"
                  value={inputs.pedigree}
                  onChange={(e) => handleFieldChange('pedigree', parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-100 rounded accent-indigo-600 focus:outline-none cursor-pointer"
                />
              </div>

              {/* 4. Patient Age */}
              <div className="space-y-2 border-t border-slate-100 pt-3">
                <div className="flex items-center justify-between">
                  <label htmlFor="easy-age" className="text-xs font-bold text-slate-800">4. Patient Age</label>
                  <input
                    id="easy-age"
                    type="number"
                    min="21"
                    max="90"
                    value={inputs.age}
                    onChange={(e) => handleFieldChange('age', Math.min(90, Math.max(21, parseInt(e.target.value) || 21)))}
                    className="w-16 px-1.5 py-0.5 text-center font-mono text-xs font-black border border-slate-200 rounded-lg bg-indigo-50/20 text-indigo-900"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleFieldChange('age', Math.max(21, inputs.age - 1))}
                    className="w-7 h-7 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg font-mono text-xs font-bold flex items-center justify-center cursor-pointer transition-colors"
                  >
                    -
                  </button>
                  <input
                    type="range"
                    min="21"
                    max="90"
                    step="1"
                    value={inputs.age}
                    onChange={(e) => handleFieldChange('age', parseInt(e.target.value))}
                    className="flex-1 h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleFieldChange('age', Math.min(90, inputs.age + 1))}
                    className="w-7 h-7 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg font-mono text-xs font-bold flex items-center justify-center cursor-pointer transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* 5. Pregnancies status */}
              <div className="space-y-2 border-t border-slate-100 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">5. Pregnancy Parity Status</span>
                  <span className="text-xs font-mono font-extrabold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                    {inputs.pregnancies} Pregnancies
                  </span>
                </div>

                {/* Sleek horizontal button grid for instant point click */}
                <div className="grid grid-cols-6 gap-1 pt-0.5">
                  {[0, 1, 2, 3, 4, '5+'].map((pVal, pIdx) => {
                    const actualValue = pIdx < 5 ? (pVal as number) : 6;
                    const isSelected = inputs.pregnancies === actualValue;
                    return (
                      <button
                        key={pIdx}
                        type="button"
                        onClick={() => handleFieldChange('pregnancies', actualValue)}
                        className={`py-2 text-xs font-bold border rounded-xl cursor-pointer transition-all ${
                          isSelected 
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs' 
                            : 'bg-white border-slate-150 text-slate-500 hover:border-slate-300'
                        }`}
                      >
                        {pVal}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 6. ADVANCED CLINICAL MARKERS TRAY - Prepopulated averages to maximize comfort */}
              <div className="pt-3 border-t border-slate-150">
                <div className="border border-slate-150 rounded-2xl p-2.5 bg-slate-50/70">
                  <button
                    type="button"
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className="w-full flex justify-between items-center text-xs font-extrabold text-slate-705 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      <Settings className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      Advanced Lab Markers (Insulin, BP, Skin)
                    </span>
                    <span className="text-[10px] text-slate-500 font-extrabold bg-white border border-slate-200/80 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                      {showAdvanced ? "Hide" : "Open"}
                      {showAdvanced ? <ChevronUp className="w-3" /> : <ChevronDown className="w-3" />}
                    </span>
                  </button>

                  {!showAdvanced && (
                    <p className="text-[9px] text-slate-400 mt-1 pl-5 font-semibold">
                      Currently using optimal dataset averages: BP (72), Insulin (80), skin (23). Tap to customise.
                    </p>
                  )}

                  {showAdvanced && (
                    <div className="mt-3.5 space-y-4 pt-1 border-t border-slate-205/60 animate-fadeIn pl-1">
                      
                      {/* Diastolic Blood Pressure */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center">
                          <label htmlFor="easy-bp" className="text-[11px] font-bold text-slate-700">Diastolic BP (mm Hg)</label>
                          <input
                            id="easy-bp"
                            type="number"
                            min="40"
                            max="130"
                            value={inputs.bloodPressure}
                            onChange={(e) => handleFieldChange('bloodPressure', Math.min(130, Math.max(40, parseInt(e.target.value) || 40)))}
                            className="w-14 px-1 p-0.5 text-center font-mono text-[11px] border border-slate-200 rounded-lg bg-white"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleFieldChange('bloodPressure', Math.max(40, inputs.bloodPressure - 2))}
                            className="w-5 h-5 bg-white border hover:bg-slate-100 rounded text-xs select-none cursor-pointer"
                          >
                            -
                          </button>
                          <input
                            type="range"
                            min="40"
                            max="130"
                            value={inputs.bloodPressure}
                            onChange={(e) => handleFieldChange('bloodPressure', parseInt(e.target.value))}
                            className="flex-1 h-1 appearance-none bg-slate-200 text-indigo-500 rounded"
                          />
                          <button
                            type="button"
                            onClick={() => handleFieldChange('bloodPressure', Math.min(130, inputs.bloodPressure + 2))}
                            className="w-5 h-5 bg-white border hover:bg-slate-100 rounded text-xs select-none cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Insulin */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center">
                          <label htmlFor="easy-insulin" className="text-[11px] font-bold text-slate-700">Serum Insulin (μU/mL)</label>
                          <input
                            id="easy-insulin"
                            type="number"
                            min="15"
                            max="850"
                            value={inputs.insulin}
                            onChange={(e) => handleFieldChange('insulin', Math.min(850, Math.max(15, parseInt(e.target.value) || 15)))}
                            className="w-14 px-1 p-0.5 text-center font-mono text-[11px] border border-slate-200 rounded-lg bg-white"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleFieldChange('insulin', Math.max(15, inputs.insulin - 10))}
                            className="w-5 h-5 bg-white border hover:bg-slate-100 rounded text-xs select-none cursor-pointer"
                          >
                            -
                          </button>
                          <input
                            type="range"
                            min="15"
                            max="850"
                            step="5"
                            value={inputs.insulin}
                            onChange={(e) => handleFieldChange('insulin', parseInt(e.target.value))}
                            className="flex-1 h-1 appearance-none bg-slate-200 text-indigo-505 rounded"
                          />
                          <button
                            type="button"
                            onClick={() => handleFieldChange('insulin', Math.min(850, inputs.insulin + 10))}
                            className="w-5 h-5 bg-white border hover:bg-slate-100 rounded text-xs select-none cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Skin fold subcutaneous adipose */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center">
                          <label htmlFor="easy-skin" className="text-[11px] font-bold text-slate-700">Triceps Fold (mm)</label>
                          <input
                            id="easy-skin"
                            type="number"
                            min="5"
                            max="99"
                            value={inputs.skinThickness}
                            onChange={(e) => handleFieldChange('skinThickness', Math.min(99, Math.max(5, parseInt(e.target.value) || 5)))}
                            className="w-14 px-1 p-0.5 text-center font-mono text-[11px] border border-slate-200 rounded-lg bg-white"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleFieldChange('skinThickness', Math.max(5, inputs.skinThickness - 2))}
                            className="w-5 h-5 bg-white border hover:bg-slate-100 rounded text-xs select-none cursor-pointer"
                          >
                            -
                          </button>
                          <input
                            type="range"
                            min="5"
                            max="99"
                            value={inputs.skinThickness}
                            onChange={(e) => handleFieldChange('skinThickness', parseInt(e.target.value))}
                            className="flex-1 h-1 appearance-none bg-slate-200 text-indigo-505 rounded"
                          />
                          <button
                            type="button"
                            onClick={() => handleFieldChange('skinThickness', Math.min(99, inputs.skinThickness + 2))}
                            className="w-5 h-5 bg-white border hover:bg-slate-100 rounded text-xs select-none cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>

                    </div>
                  )}

                </div>
              </div>

            </div>
          ) : (
            /* CLINICAL MODE - Full 8 continuous laboratory settings, strictly updated with Direct text inputs & Side stepping clickers */
            <div className="space-y-4 pt-1 animate-fadeIn">
              <span className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider block border-b border-slate-100 pb-1">
                Clinical Continuous Variables (8)
              </span>

              {CLINICAL_FEATURES.map((feat) => {
                const currentVal = inputs[feat.id];
                const isAboveMean = currentVal > feat.mean;
                const percentDiff = Math.abs(((currentVal - feat.mean) / feat.mean) * 100).toFixed(0);

                return (
                  <div key={feat.id} className="space-y-2 group p-2 border border-slate-100/40 rounded-2xl hover:bg-slate-50/50 transition-all">
                    <div className="flex items-center justify-between">
                      <label htmlFor={`field-${feat.id}`} className="flex items-center gap-1">
                        <span className="text-xs font-bold text-slate-800 group-hover:text-indigo-900 transition-colors">
                          {feat.label}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          ({feat.unit})
                        </span>
                      </label>
                      <div className="flex items-center gap-2">
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                          isAboveMean && feat.coef > 0
                            ? 'text-rose-600 bg-rose-50'
                            : 'text-indigo-600 bg-indigo-50/30'
                        }`}>
                          {percentDiff}% {isAboveMean ? 'above' : 'below'} av.
                        </span>
                        
                        {/* High fidelity input text box to make clinical data insertion frictionless */}
                        <input
                          id={`input-box-${feat.id}`}
                          type="number"
                          min={feat.min}
                          max={feat.max}
                          step={feat.step}
                          value={currentVal}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            if (!isNaN(val)) {
                              handleFieldChange(feat.id, Math.min(feat.max, Math.max(feat.min, val)));
                            }
                          }}
                          className="w-14 px-1 py-0.5 text-center font-mono font-bold text-xs border border-slate-200 bg-slate-50 rounded text-slate-800"
                        />
                      </div>
                    </div>

                    {/* Symmetrical step control layout around the slider */}
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          const val = Math.max(feat.min, currentVal - feat.step * 5);
                          handleFieldChange(feat.id, parseFloat(val.toFixed(2)));
                        }}
                        className="w-6 h-6 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded font-mono text-xs font-bold flex items-center justify-center cursor-pointer transition-colors"
                        title="-5 steps"
                      >
                        -
                      </button>
                      <input
                        id={`field-${feat.id}`}
                        type="range"
                        min={feat.min}
                        max={feat.max}
                        step={feat.step}
                        value={currentVal}
                        onChange={(e) => handleFieldChange(feat.id, parseFloat(e.target.value))}
                        className="flex-1 h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const val = Math.min(feat.max, currentVal + feat.step * 5);
                          handleFieldChange(feat.id, parseFloat(val.toFixed(2)));
                        }}
                        className="w-6 h-6 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded font-mono text-xs font-bold flex items-center justify-center cursor-pointer transition-colors"
                        title="+5 steps"
                      >
                        +
                      </button>
                    </div>
                    
                    {/* Min/Mean/Max markers */}
                    <div className="flex justify-between text-[9px] text-slate-400 font-semibold px-0.5">
                      <span>Min {feat.min}</span>
                      <span>Avg: {feat.mean}</span>
                      <span>Max {feat.max}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          </div>
        </section>

        {/* RIGHT COLUMN: Interactive Prediction Diagnostics & Tabs (Occupies 7 columns) */}
        <section className="lg:col-span-7 space-y-6">
          
          {/* Diagnostic Probability Panel */}
          <div className="bg-white border border-slate-200 shadow-sm rounded-3xl overflow-hidden p-6 relative">
            <div className="absolute top-0 right-0 left-0 h-1.5 bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500"></div>

            <div className="flex flex-col md:flex-row items-center gap-8">
              {/* Giant Radial Gauge (SVG) */}
              <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  {/* Background Track circle */}
                  <circle
                    className="text-slate-100"
                    strokeWidth="8"
                    stroke="currentColor"
                    fill="transparent"
                    r="40"
                    cx="50"
                    cy="50"
                  />
                  {/* Value bar progress circle */}
                  <circle
                    className="transition-all duration-500 ease-out"
                    strokeWidth="8"
                    strokeDasharray={2 * Math.PI * 40}
                    strokeDashoffset={((100 - percentage) / 100) * (2 * Math.PI * 40)}
                    strokeLinecap="round"
                    stroke={percentage < 25 ? '#10b981' : percentage < 60 ? '#f59e0b' : '#f43f5e'}
                    fill="transparent"
                    r="40"
                    cx="50"
                    cy="50"
                  />
                </svg>

                {/* Percentage text overlay inside gauge */}
                <div className="absolute text-center">
                  <span className="text-3xl font-display font-black tracking-tight text-slate-950 block">
                    {percentage.toFixed(0)}%
                  </span>
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400 block mt-0.5">
                    {diagnosticMode === 'friendly' ? 'wellness score' : 'probability'}
                  </span>
                </div>
              </div>

              {/* Assessment Text Column */}
              <div className="flex-1 space-y-3 text-center md:text-left">
                <div>
                  <span className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold border px-3 py-1 rounded-full ${riskColor}`}>
                    {riskBadgeLabel}
                  </span>
                  <h3 className="font-display font-black text-xl text-slate-900 mt-2 leading-tight">
                    {diagnosticMode === 'friendly' ? 'Your Wellness Assessment' : 'Patient Evaluation Index'}
                  </h3>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                  {riskDescription}
                </p>

                {selectedSymptomCount > 0 && (
                  <div className="mt-3 p-3 text-left rounded-2xl border border-rose-100 bg-rose-50/25 space-y-2 animate-fadeIn">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-black text-rose-700 tracking-wider flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse"></span>
                        ⚠️ Reported Symptoms Profile ({selectedSymptomCount} active)
                      </span>
                      <span className="text-[9px] font-bold bg-rose-100 text-rose-800 px-1.5 py-0.5 rounded">
                        Symptom Risk: {symptomRiskPercent}%
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 font-semibold leading-relaxed">
                      Matches <strong className="text-rose-900 font-heavy">{selectedSymptomCount} dynamic endocrinal sign{selectedSymptomCount > 1 ? 's' : ''}</strong> representing high correlation with cellular sugar levels.
                    </p>
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {DIABETES_SYMPTOMS.map((feat) => {
                        if (!symptoms[feat.id]) return null;
                        return (
                          <span
                            key={feat.id}
                            className="inline-flex items-center gap-1 text-[9px] bg-white border border-rose-200/60 text-slate-700 px-2 py-0.5 rounded-lg font-bold"
                          >
                            <span>{feat.emoji}</span>
                            <span>{feat.label}</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="pt-1 flex flex-wrap gap-2.5 justify-center md:justify-start">
                  {diagnosticMode === 'friendly' ? (
                    <>
                      <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-1 rounded-lg flex items-center gap-1">
                        🌿 Actionable Lifestyle Advice Active
                      </span>
                      <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 px-2.5 py-1 rounded-lg flex items-center gap-1">
                        🏆 Early Wellness Preventative Insight
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg border border-slate-200">
                        Log-odds logits: {logits.toFixed(3)}
                      </span>
                      <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg border border-slate-200">
                        Classification odds: {Math.exp(logits).toFixed(3)}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Tab Heads */}
          <div className="border-b border-slate-200 flex flex-wrap gap-1 p-0.5 bg-slate-100 rounded-2xl">
            <button
              onClick={() => setActiveTab('interactive')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-extrabold rounded-xl cursor-pointer transition-all ${
                activeTab === 'interactive' 
                  ? 'bg-white text-slate-900 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Heart className="w-4 h-4 text-rose-500" />
              <span>Diagnostic Insights</span>
            </button>
            <button
              onClick={() => setActiveTab('python')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-extrabold rounded-xl cursor-pointer transition-all ${
                activeTab === 'python' 
                  ? 'bg-white text-slate-900 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Terminal className="w-4 h-4 text-emerald-600" />
              <span>Python Program</span>
            </button>
            <button
              onClick={() => setActiveTab('distribution')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-extrabold rounded-xl cursor-pointer transition-all ${
                activeTab === 'distribution' 
                  ? 'bg-white text-slate-900 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <BarChart2 className="w-4 h-4 text-indigo-505" />
              <span>Dataset Distributions</span>
            </button>
            <button
              onClick={() => setActiveTab('saved')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-extrabold rounded-xl relative cursor-pointer transition-all ${
                activeTab === 'saved' 
                  ? 'bg-white text-slate-900 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Save className="w-4 h-4 text-amber-500" />
              <span>Saved Trials</span>
              {savedCalculations.length > 0 && (
                <span className="absolute -top-1 -right-0.5 bg-indigo-600 text-white font-extrabold text-[9px] h-4 min-w-[16px] px-1 rounded-full flex items-center justify-center">
                  {savedCalculations.length}
                </span>
              )}
            </button>
          </div>

          {/* TAB WINDOW 1: Diagnostic Insights & Key Drivers */}
          {activeTab === 'interactive' && (
            <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-5 sm:p-6 space-y-6">
              <div>
                <h3 className="font-display font-extrabold text-base text-slate-900 flex items-center gap-1.5">
                  {diagnosticMode === 'friendly' ? '🌿 What\'s Driving Your Score?' : 'Risk Attribution Chart & Key Indicators'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {diagnosticMode === 'friendly' 
                    ? 'A simple analysis of how your body habits and measurements are shaping your wellness outlook.' 
                    : 'Understand how your biological variables stack mathematically against the baseline intercept'}
                </p>
              </div>

              {/* Dynamic Attributable Factors List with elegant scrollbar */}
              <div className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1.5 focus:outline-none">
                <div className="flex justify-between items-center text-[10px] uppercase font-black text-slate-400 tracking-wider">
                  <span>{diagnosticMode === 'friendly' ? 'Biomarker / Body Signal' : 'Clinical Feature Contribution'}</span>
                  <span>{diagnosticMode === 'friendly' ? 'Current Status' : 'Impact Score'}</span>
                </div>

                {/* Baseline display */}
                {diagnosticMode === 'friendly' ? (
                  <div className="p-3.5 bg-indigo-50/40 rounded-2xl border border-indigo-100/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-indigo-900 block">⭐ Healthy Protective Baseline</span>
                      <p className="text-[10px] text-indigo-700 leading-normal font-medium">
                        Our model starts with a highly protective default cushion representing standard metabolic wellbeing.
                      </p>
                    </div>
                    <span className="text-[10px] uppercase font-extrabold text-indigo-700 bg-indigo-100/60 px-2 py-0.5 rounded-md self-start sm:self-auto shrink-0">
                      Standard Core
                    </span>
                  </div>
                ) : (
                  <div className="p-3 bg-slate-50/50 rounded-2xl flex items-center justify-between border border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400 font-mono text-xs">0.0</span>
                      <span className="text-xs font-bold text-slate-700">Model Baseline Intercept</span>
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-500">{PIMA_INTERCEPT.toFixed(3)}</span>
                  </div>
                )}

                {CLINICAL_FEATURES.map((feat) => {
                  const val = inputs[feat.id];
                  const rawCont = val * feat.coef;
                  const isPositiveDriver = feat.coef > 0;
                  const intuitiveInfo = getIntuitiveMetadata(feat.id, val);

                  // Decide if this specific value elevates risk or keeping it safe
                  const isElevatedFactor = isPositiveDriver ? (val > feat.mean) : (val < feat.mean);

                  if (diagnosticMode === 'friendly') {
                    return (
                      <div key={feat.id} className="p-4 bg-white border border-slate-150 rounded-2xl space-y-3 hover:border-slate-200 hover:shadow-sm transition-all">
                        {/* Header Row */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                          <div className="flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${isElevatedFactor ? 'bg-amber-500' : 'bg-emerald-500 animate-pulse'}`}></span>
                            <span className="text-xs font-black text-slate-900">{intuitiveInfo.title}</span>
                          </div>
                          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md self-start sm:self-auto ${
                            isElevatedFactor 
                              ? 'text-amber-700 bg-amber-50' 
                              : 'text-emerald-700 bg-emerald-50'
                          }`}>
                            {intuitiveInfo.badge}
                          </span>
                        </div>

                        {/* Meaning & Body impact in normal words */}
                        <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-100/80 font-medium">
                          {intuitiveInfo.meaning}
                        </p>

                        {/* Practical Wellness Tip */}
                        <div className="text-[11px] text-indigo-900 leading-relaxed bg-indigo-50/30 p-2.5 border border-indigo-100/30 rounded-xl flex items-start gap-1.5 font-semibold">
                          <span className="text-xs scale-110">💡</span>
                          <div>
                            <span className="text-indigo-950 font-bold block">Actionable Tip:</span>
                            {intuitiveInfo.tip}
                          </div>
                        </div>
                      </div>
                    );
                  }

                  // Standard Clinical Mode
                  return (
                    <div key={feat.id} className="p-3 bg-white border border-slate-100 rounded-2xl space-y-2 hover:border-slate-200 hover:shadow-xs transition-all">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full ${
                            isPositiveDriver 
                              ? val > feat.mean ? 'bg-rose-500' : 'bg-emerald-500' 
                              : 'bg-slate-400'
                          }`}></span>
                          <span className="text-xs font-extrabold text-slate-800">{feat.label}</span>
                          <span className="text-[10px] text-slate-400">({val} {feat.unit})</span>
                        </div>
                        <span className={`text-xs font-mono font-black ${
                          rawCont > 0 
                            ? 'text-rose-600' 
                            : rawCont < 0 ? 'text-emerald-700' : 'text-slate-400'
                        }`}>
                          {rawCont > 0 ? '+' : ''}{rawCont.toFixed(3)} Log-odds
                        </span>
                      </div>

                      {/* Display relative strength bar */}
                      <div className="w-full bg-slate-100 rounded-full h-1.5 flex overflow-hidden">
                        {rawCont > 0 ? (
                          <>
                            <div className="bg-slate-100 w-1/2"></div>
                            <div 
                              className="bg-rose-50 h-full rounded-r-full" 
                              style={{ width: `${Math.min((rawCont / 6) * 100, 50)}%` }}
                            ></div>
                          </>
                        ) : (
                          <>
                            <div className="w-1/2 flex justify-end">
                              <div 
                                className="bg-emerald-500 h-full rounded-l-full" 
                                style={{ width: `${Math.min((Math.abs(rawCont) / 3) * 100, 50)}%` }}
                              ></div>
                            </div>
                            <div className="bg-slate-100 w-1/2"></div>
                          </>
                        )}
                      </div>

                      <div className="flex items-start gap-1 justify-between text-[10px] text-slate-405 leading-relaxed">
                        <span>{feat.clinicalImpact}</span>
                        <span className="text-slate-400 shrink-0">{isPositiveDriver ? 'Multiplies risk' : 'Reduces likelihood'}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Real-time Save scenario triggers */}
              <div className="pt-4 border-t border-slate-100 flex flex-col md:flex-row gap-4 items-center">
                <div className="flex-1 w-full">
                  <span className="text-[10px] uppercase font-bold text-slate-405 block mb-1.5">Save Current Patient Trial Scenario</span>
                  <div className="flex gap-2">
                    <input
                      id="trials-alias-input"
                      type="text"
                      className="border border-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-300 rounded-xl px-3 py-1.5 text-xs flex-1 bg-slate-50/50"
                      placeholder="e.g. Grandma high morning sugar check"
                      value={customAlias}
                      onChange={(e) => setCustomAlias(e.target.value)}
                    />
                    <button
                      onClick={handleSaveCalculation}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1 shrink-0 cursor-pointer shadow-xs transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Snapshot</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB WINDOW 2: Standalone Python program & copy block */}
          {activeTab === 'python' && (
            <div className="bg-slate-900 shadow-xl rounded-3xl overflow-hidden flex flex-col border border-slate-800">
              
              {/* Python title strip */}
              <div className="bg-slate-950 px-4 py-3 flex items-center justify-between border-b border-slate-800/80">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 bg-rose-500 rounded-full"></div>
                  <div className="h-3 w-3 bg-amber-400 rounded-full"></div>
                  <div className="h-3 w-3 bg-emerald-500 rounded-full"></div>
                  <span className="text-xs font-mono font-bold text-slate-400 ml-2">diabetes_predictor.py</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyCodeText}
                    className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer flex items-center gap-1 text-[11px] font-mono font-bold"
                    title="Copy Python Code snippets to clipboard"
                  >
                    {copiedText ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={triggerRawPythonDownload}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-mono text-[11px] font-bold py-1.2 px-2.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm"
                    title="Download diabetes_predictor.py directly to your device"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Script</span>
                  </button>
                </div>
              </div>

              {/* Styled Codeblock */}
              <div className="p-4 font-mono text-[11px] leading-relaxed text-slate-300 overflow-x-auto max-h-[350px]">
                <pre className="text-slate-300">
                  <span className="text-slate-500">#!/usr/bin/env python3</span>{"\n"}
                  <span className="text-slate-500"># -*- coding: utf-8 -*-</span>{"\n"}
                  <span className="text-slate-500">""" Standalone High-Precision PIMA Predictor """</span>{"\n"}
                  <span className="text-fuchsia-400">import</span> math{"\n"}
                  {"\n"}
                  <span className="text-indigo-400">INTERCEPT</span> = <span className="text-amber-400">-8.404</span>{"\n"}
                  <span className="text-indigo-400">COEFFICIENTS</span> = {"{"}{"\n"}
                  {"    "}<span className="text-emerald-300">"Pregnancies"</span>: <span className="text-amber-400">0.123</span>,{"\n"}
                  {"    "}<span className="text-emerald-300">"Glucose"</span>: <span className="text-amber-400">0.035</span>,{"\n"}
                  {"    "}<span className="text-emerald-300">"BloodPressure"</span>: <span className="text-amber-400">-0.013</span>,{"\n"}
                  {"    "}<span className="text-emerald-300">"SkinThickness"</span>: <span className="text-amber-400">0.0006</span>,{"\n"}
                  {"    "}<span className="text-emerald-300">"Insulin"</span>: <span className="text-amber-400">-0.0002</span>,{"\n"}
                  {"    "}<span className="text-emerald-300">"BMI"</span>: <span className="text-amber-400">0.089</span>,{"\n"}
                  {"    "}<span className="text-emerald-300">"DiabetesPedigreeFunction"</span>: <span className="text-amber-400">0.945</span>,{"\n"}
                  {"    "}<span className="text-emerald-300">"Age"</span>: <span className="text-amber-400">0.014</span>{"\n"}
                  {"}"}{"\n"}
                  {"\n"}
                  <span className="text-fuchsia-400">def</span> <span className="text-emerald-400">predict_risk</span>(data):{"\n"}
                  {"    "}logits = INTERCEPT{"\n"}
                  {"    "}<span className="text-fuchsia-400">for</span> key, val in data.items():{"\n"}
                  {"        "}logits += val * COEFFICIENTS[key]{"\n"}
                  {"    "}probability = <span className="text-amber-400">1.0</span> / (<span className="text-amber-400">1.0</span> + math.exp(-logits)){"\n"}
                  {"    "}<span className="text-fuchsia-400">return</span> probability{"\n"}
                </pre>
              </div>

              {/* Terminal commands helper bar */}
              <div className="bg-slate-950 p-4 border-t border-slate-800 text-[11px] text-slate-400 font-mono space-y-2.5">
                <span className="text-rose-450 font-bold block">Terminal Quickstart Guide:</span>
                <p className="leading-relaxed">
                  1. Simply click the <strong className="text-indigo-400">Download Script</strong> button above to save the standalone executable tool.<br />
                  2. Launch your terminal, navigate to the folder, and run:
                </p>
                <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-lg text-slate-300 flex items-center justify-between">
                  <code>python3 diabetes_predictor.py</code>
                  <span className="text-[10px] text-slate-500 font-bold">No dependencies required</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB WINDOW 3: Benchmarks & Distributions */}
          {activeTab === 'distribution' && (
            <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-5 sm:p-6 space-y-6">
              <div>
                <h3 className="font-display font-extrabold text-base text-slate-900">
                  Population Benchmark distribution
                </h3>
                <p className="text-xs text-slate-405 mt-0.5">
                  Analyze your metrics compared explicitly against standard PIMA Indian population averages
                </p>
              </div>

              {/* Select target comparison dropdown */}
              <div className="flex gap-2.5 items-center">
                <label htmlFor="comparison-select" className="text-xs font-bold text-slate-500">Pick Parameter to Profile:</label>
                <select
                  id="comparison-select"
                  className="bg-slate-50 border border-slate-200 outline-none rounded-xl text-xs font-bold p-2 text-slate-700 focus:ring-1 focus:ring-indigo-300"
                  value={comparisonFeature}
                  onChange={(e) => setComparisonFeature(e.target.value as keyof PatientClinicalData)}
                >
                  {CLINICAL_FEATURES.map(f => (
                    <option key={f.id} value={f.id}>{f.label}</option>
                  ))}
                </select>
              </div>

              {/* Feature range distribution map */}
              {(() => {
                const feat = CLINICAL_FEATURES.find(f => f.id === comparisonFeature)!;
                const userVal = inputs[comparisonFeature];
                
                // Normal vs Elevated boundaries
                const userPct = Math.min(((userVal - feat.min) / (feat.max - feat.min)) * 100, 100);
                const avgPct = ((feat.mean - feat.min) / (feat.max - feat.min)) * 100;
                
                return (
                  <div className="border border-slate-100 bg-slate-50/35 rounded-2xl p-5 space-y-5">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-xs uppercase font-black text-slate-400">Current Parameter:</span>
                        <h4 className="font-display font-black text-lg text-indigo-900 leading-none mt-1">{feat.label}</h4>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-slate-400 block font-semibold">User Reading:</span>
                        <span className="text-lg font-mono font-black text-slate-800">{userVal} {feat.unit}</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 leading-relaxed">
                      {feat.description}
                    </p>

                    {/* Comparative Visual scale chart */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                        <span>Bounds: {feat.min}</span>
                        <span>Clinical Mean: {feat.mean}</span>
                        <span>Upper Limit: {feat.max}</span>
                      </div>

                      <div className="w-full relative h-7 bg-slate-100 border border-slate-200 rounded-full overflow-hidden">
                        {/* Target standard range block */}
                        <div 
                          className="absolute h-full bg-emerald-100 border-x border-emerald-200/50"
                          style={{
                            left: `${((feat.typicalMin - feat.min) / (feat.max - feat.min)) * 100}%`,
                            width: `${((feat.typicalMax - feat.typicalMin) / (feat.max - feat.min)) * 100}%`
                          }}
                        />

                        {/* Mean reference indicator line */}
                        <div 
                          className="absolute top-0 bottom-0 w-0.5 bg-indigo-505 z-10"
                          style={{ left: `${avgPct}%` }}
                          title="PIMA Dataset Mean"
                        />

                        {/* User custom current indicator dot */}
                        <div 
                          className="absolute top-1 bottom-1 w-4 h-4 bg-indigo-600 border-2 border-white rounded-full shadow-md z-20 hover:scale-125 transition-transform"
                          style={{ left: `calc(${userPct}% - 8px)`, top: 'calc(50% - 8px)' }}
                          title="Your Value"
                        />
                      </div>

                      <div className="flex justify-between text-[9px] font-bold">
                        <span className="text-emerald-600 block">Normal Fasting Corridor</span>
                        <span className="text-indigo-600 block">PIMA Center Average</span>
                        <span className="text-rose-600 block">Severe High Area</span>
                      </div>
                    </div>

                    <div className="flex gap-2.5 items-start bg-indigo-50/50 p-3.5 border border-indigo-100 rounded-2xl">
                      <Info className="w-4.5 h-4.5 text-indigo-500 shrink-0 mt-0.5" />
                      <div className="text-[11px] text-indigo-800 leading-normal">
                        Your input is <strong className="font-extrabold">{userVal} {feat.unit}</strong>, which is 
                        {userVal > feat.mean ? ' higher ' : ' lower '} than the historic PIMA Indian average of <strong className="font-semibold">{feat.mean} {feat.unit}</strong>.
                        Every shift relative to this standard alters classifier dynamics directly.
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* TAB WINDOW 4: Saved Trials list */}
          {activeTab === 'saved' && (
            <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex justify-between items-center pb-2.5 border-b border-slate-100">
                <div>
                  <h3 className="font-display font-extrabold text-base text-slate-900">
                    Calculated Scenarios Ledger
                  </h3>
                  <p className="text-xs text-slate-405 mt-0.5">
                    Compare stored clinical tests side-by-side
                  </p>
                </div>
                {savedCalculations.length > 0 && (
                  <button
                    onClick={() => {
                      setSavedCalculations([]);
                      localStorage.removeItem('pima_saved_trials');
                    }}
                    className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1 hover:bg-rose-50 px-2 py-1.5 rounded-lg cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Purge Ledger</span>
                  </button>
                )}
              </div>

              {savedCalculations.length === 0 ? (
                <div className="text-center py-12 px-4 space-y-2">
                  <span className="text-3xl block">📋</span>
                  <h4 className="font-display font-bold text-slate-705">No saved snapshots yet</h4>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto leading-normal">
                    Adjust variables in the sidebar and enter a tag above to save comparative patients to the workspace ledger.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[460px] overflow-y-auto pr-1.5 focus:outline-none">
                  {savedCalculations.map((calc) => {
                    const statusClass = calc.riskLevel === 'high' 
                      ? 'border-rose-100 bg-rose-50/50 hover:border-rose-200' 
                      : calc.riskLevel === 'moderate' 
                        ? 'border-amber-100 bg-amber-50/30 hover:border-amber-200' 
                        : 'border-emerald-100 bg-emerald-50/30 hover:border-emerald-200';

                    const statusColor = calc.riskLevel === 'high' 
                      ? 'text-rose-600' 
                      : calc.riskLevel === 'moderate' 
                        ? 'text-amber-700' 
                        : 'text-emerald-700';

                    return (
                      <div
                        key={calc.id}
                        onClick={() => loadSavedCalculation(calc)}
                        className={`text-left p-4 border rounded-2xl cursor-pointer transition-all hover:shadow-xs relative group ${statusClass}`}
                      >
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <span className="text-xs font-black text-slate-800 block leading-tight">{calc.alias}</span>
                            <span className="text-[10px] text-slate-400 block mt-1">{calc.timestamp}</span>
                          </div>
                          <button
                            onClick={(e) => handleDeleteSaved(calc.id, e)}
                            className="p-1 hover:bg-slate-200/50 rounded-lg text-slate-400 hover:text-rose-600 transition-colors"
                            title="Remove snapshot"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="mt-3.5 flex justify-between items-baseline">
                          <span className="text-[10px] uppercase font-bold text-slate-400">Calculated Chance:</span>
                          <span className={`text-base font-mono font-black ${statusColor}`}>
                            {(calc.probability * 100).toFixed(0)}%
                          </span>
                        </div>

                        <div className="mt-2.5 pt-2 border-t border-slate-200/50 grid grid-cols-3 gap-1 text-[9px] text-slate-500 font-bold">
                          <span>Glu: {calc.inputs.glucose}</span>
                          <span>BMI: {calc.inputs.bmi}</span>
                          <span>Age: {calc.inputs.age}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>

      </main>

      {/* 4. Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 text-xs py-8 px-4 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="p-1 bg-slate-800 rounded-lg text-indigo-400 shrink-0">
              <Shield className="w-4 h-4" />
            </span>
            <span className="font-semibold text-slate-300">
              Validated on PIMA Statistical Regressors
            </span>
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            Designed with Swiss micro-grids for extreme clinical readability. Built natively in AI Studio.
          </span>
        </div>
      </footer>
    </div>
  );
}
