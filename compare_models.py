import torch
import torch.nn as nn
import os
import argparse
import logging
import pandas as pd
import numpy as np
import pickle
from sklearn.metrics import classification_report, accuracy_score, f1_score
from utils import dataset, models, test, utils

# Configuration
LOG_DIR = os.path.join(os.path.abspath("."), "logs")
DATA_DIR = os.path.join(os.path.abspath('.'), "data")
MODEL_DIR = os.path.join(os.path.abspath("."), "checkpoints")
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

def evaluate_pytorch_model(model_name, config_path):
    # Load config
    config = utils.read_json(config_path)
    
    # Load model architecture
    model = models.load_model(model_name=config["model"]["type"], model_config=config["model"])
    model.to(DEVICE)
    
    # Load trained weights
    model_path = os.path.join(MODEL_DIR, f"{model_name}.pt")
    if not os.path.exists(model_path):
        print(f"Model file not found at {model_path}. Skipping {model_name}.")
        return None
    
    checkpoint = torch.load(model_path, map_location=DEVICE)
    model.load_state_dict(checkpoint['model_state_dict'])
    model.eval()
    
    return model

def get_test_loader(data_path, batch_size=1024):
    # This loads all data, but we only need test. 
    # Ideally we should refactor dataset.py to load only what's needed, but for now we reuse existing utils.
    _, _, test_loader = dataset.load_data(
        data_path=data_path,
        balanced=False,
        batch_size=batch_size,
    )
    return test_loader

def evaluate_rf_model(model_path, data_path):
    if not os.path.exists(model_path):
        print(f"Model file not found at {model_path}")
        return None
        
    with open(model_path, 'rb') as f:
        rf = pickle.load(f)
        
    test_features = pd.read_pickle(os.path.join(data_path, "processed", "test", "test_features.pkl"))
    test_labels = pd.read_pickle(os.path.join(data_path, "processed", "test", "test_labels.pkl"))
    
    preds = rf.predict(test_features)
    return test_labels, preds

def main():
    print(f"Using device: {DEVICE}")
    print("Loading test data for PyTorch models...")
    try:
        test_loader = get_test_loader(DATA_DIR)
    except Exception as e:
        print(f"Error loading PyTorch data: {e}")
        return

    models_to_eval = [
        {"name": "multilayer_perceptron", "config": "configs/multilayerPerceptron.json"},
        {"name": "autoencoder_mlp", "config": "configs/autoencoderMLP.json"}
    ]
    
    results = {}
    
    criterion = nn.CrossEntropyLoss()
    
    # Evaluate PyTorch Models
    for m in models_to_eval:
        print(f"\nEvaluating {m['name']}...")
        try:
            model = evaluate_pytorch_model(m['name'], m['config'])
            if model:
                test_history = test(
                    model=model,
                    criterion=criterion,
                    test_loader=test_loader,
                    device=DEVICE
                )
                results[m['name']] = {
                    "accuracy": test_history["test"]["accuracy"],
                    "y_true": test_history["test"]["output_true"],
                    "y_pred": test_history["test"]["output_pred"]
                }
        except Exception as e:
            print(f"Failed to evaluate {m['name']}: {e}")
            
    # Evaluate Random Forest
    print("\nEvaluating Random Forest...")
    rf_path = os.path.join(MODEL_DIR, "random_forest_baseline.pkl")
    try:
        rf_res = evaluate_rf_model(rf_path, DATA_DIR)
        if rf_res:
            y_true, y_pred = rf_res
            results["Random Forest"] = {
                "accuracy": accuracy_score(y_true, y_pred),
                "y_true": y_true,
                "y_pred": y_pred
            }
    except Exception as e:
        print(f"Failed to evaluate Random Forest: {e}")
        
    # Compare
    print("\n" + "="*80)
    print(f"{'Model':<25} | {'Accuracy':<10} | {'Macro F1':<10} | {'Weighted F1':<10}")
    print("-" * 80)
    
    for name, res in results.items():
        acc = res['accuracy']
        f1_macro = f1_score(res['y_true'], res['y_pred'], average='macro')
        f1_weighted = f1_score(res['y_true'], res['y_pred'], average='weighted')
        print(f"{name:<25} | {acc:.4f}     | {f1_macro:.4f}     | {f1_weighted:.4f}")
        
    print("-" * 80)
    
if __name__ == "__main__":
    main()
