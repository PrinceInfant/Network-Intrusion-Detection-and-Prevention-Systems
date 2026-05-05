import pandas as pd
import numpy as np
import os
import argparse
import logging
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, accuracy_score
import pickle

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

def evaluate_rf(data_path, model_path):
    if not os.path.exists(model_path):
        logging.error(f"Model file not found at {model_path}")
        return

    logging.info(f"Loading Random Forest model from {model_path}...")
    with open(model_path, 'rb') as f:
        rf = pickle.load(f)

    logging.info("Loading test data...")
    test_features_path = os.path.join(data_path, "processed", "test", "test_features.pkl")
    test_labels_path = os.path.join(data_path, "processed", "test", "test_labels.pkl")
    
    if not os.path.exists(test_features_path) or not os.path.exists(test_labels_path):
        logging.error("Test data files not found. Ensure data is preprocessed.")
        return

    test_features = pd.read_pickle(test_features_path)
    test_labels = pd.read_pickle(test_labels_path)
    
    logging.info("Evaluating on test set...")
    test_preds = rf.predict(test_features)
    acc = accuracy_score(test_labels, test_preds)
    
    # Use the same labels as in main.py for consistency if possible, 
    # but RF might have encoded them differently if not using the same pipeline.
    # Assuming labels are integers matching the other models.
    target_names = ["Benign", "Botnet ARES", "Brute Force", "DoS/DDoS", "Infiltration", "PortScan", "Web Attack"]
    
    # Check if unique labels in test set match expectation
    unique_labels = sorted(np.unique(test_labels))
    # Filter target names based on present labels if needed, or pass full list if indices align
    # For now, we'll let sklearn handle unique labels automatically or pass target_names if indices 0-6 match
    
    try:
        report = classification_report(test_labels, test_preds, target_names=target_names, digits=4)
    except Exception as e:
        logging.warning(f"Could not use predefined target names: {e}. Using default.")
        report = classification_report(test_labels, test_preds, digits=4)
    
    print("\n" + "="*50)
    print("EVALUATION RESULTS FOR: Random Forest Baseline")
    print("="*50)
    print(f"Overall Accuracy: {acc * 100:.2f}%")
    print("\nClassification Report:")
    print(report)
    print("="*50)

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--data_path", type=str, default="./data", help="Path to data directory")
    parser.add_argument("--model_path", type=str, default="./checkpoints/random_forest_baseline.pkl", help="Path to saved model")
    args = parser.parse_args()
    
    evaluate_rf(args.data_path, args.model_path)
