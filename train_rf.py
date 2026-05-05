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

def train_rf(data_path, n_estimators=100, max_depth=None):
    logging.info("Loading training data...")
    train_features = pd.read_pickle(os.path.join(data_path, "processed", "train", "train_features.pkl"))
    train_labels = pd.read_pickle(os.path.join(data_path, "processed", "train", "train_labels.pkl"))
    
    logging.info("Loading validation data...")
    val_features = pd.read_pickle(os.path.join(data_path, "processed", "val", "val_features.pkl"))
    val_labels = pd.read_pickle(os.path.join(data_path, "processed", "val", "val_labels.pkl"))
    
    logging.info("Training Random Forest model...")
    rf = RandomForestClassifier(n_estimators=n_estimators, max_depth=max_depth, random_state=42, n_jobs=-1)
    rf.fit(train_features, train_labels)
    
    logging.info("Evaluating on validation set...")
    val_preds = rf.predict(val_features)
    acc = accuracy_score(val_labels, val_preds)
    report = classification_report(val_labels, val_preds)
    
    logging.info(f"Validation Accuracy: {acc}")
    logging.info(f"Classification Report:\n{report}")
    
    # Save model
    model_dir = "checkpoints"
    if not os.path.exists(model_dir):
        os.makedirs(model_dir)
    
    model_path = os.path.join(model_dir, "random_forest_baseline.pkl")
    with open(model_path, 'wb') as f:
        pickle.dump(rf, f)
    logging.info(f"Model saved to {model_path}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--data_path", type=str, default="./data", help="Path to data directory")
    parser.add_argument("--n_estimators", type=int, default=100, help="Number of trees in forest")
    args = parser.parse_args()
    
    train_rf(args.data_path, args.n_estimators)
