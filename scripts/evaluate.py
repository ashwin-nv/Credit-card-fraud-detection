"""
Model Evaluation Report Generator.
Reads trained model performance metrics and prints detailed benchmark comparison reports.
"""

import os
import sys
import json

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

def print_evaluation_report(results_path: str = "ml/artifacts/model_results.json"):
    if not os.path.exists(results_path):
        print(f"Results file {results_path} not found! Please run 'python scripts/train.py' first.")
        return
        
    with open(results_path, "r") as f:
        data = json.load(f)
        
    metrics = data.get("metrics", {})
    fin = data.get("financial_impact", {})
    
    print("\n" + "=" * 90)
    print("       CREDIT CARD FRAUD DETECTION - ACADEMIC BENCHMARK EVALUATION REPORT")
    print("=" * 90)
    print(f"{'MODEL NAME':<30} | {'PRECISION':<9} | {'RECALL':<8} | {'F1-SCORE':<8} | {'ROC-AUC':<8} | {'PR-AUC':<8}")
    print("-" * 90)
    
    for model_name, m in metrics.items():
        print(f"{model_name:<30} | {m['precision']:<9.4f} | {m['recall']:<8.4f} | {m['f1_score']:<8.4f} | {m['roc_auc']:<8.4f} | {m['pr_auc']:<8.4f}")
        
    print("=" * 90)
    
    print("\n[CONFUSION MATRICES]")
    for model_name, m in metrics.items():
        cm = m.get("confusion_matrix", {})
        print(f" -> {model_name}: TN={cm.get('TN', 0)}, FP={cm.get('FP', 0)}, FN={cm.get('FN', 0)}, TP={cm.get('TP', 0)}")
        
    print("\n[SIMULATED FINANCIAL SAVINGS & LOSS PREVENTION]")
    print(f" Total Transaction Volume Evaluated: ${fin.get('total_transaction_value', 0):,.2f}")
    print(f" Total Actual Fraud Exposure:       ${fin.get('total_fraud_value', 0):,.2f}")
    print(f" Prevented Fraud Loss:              ${fin.get('prevented_fraud_value', 0):,.2f}")
    print(f" False Positive Manual Review Cost: ${fin.get('false_positive_review_cost', 0):,.2f}")
    print(f" Net Estimated Financial Savings:   ${fin.get('net_simulated_savings', 0):,.2f} ({fin.get('savings_percentage', 0)}%)")
    print("=" * 90 + "\n")

if __name__ == "__main__":
    print_evaluation_report()
