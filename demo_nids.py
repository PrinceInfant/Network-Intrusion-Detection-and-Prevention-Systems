import time
import torch
import pandas as pd
import numpy as np
import os
import logging
from sklearn.metrics import accuracy_score
from utils import models, utils

# Configuration
CONFIG_PATH = "configs/multilayerPerceptron.json"
MODEL_PATH = "checkpoints/multilayer_perceptron.pt"
DATA_DIR = "data"
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# Mapping labels back to names
LABEL_MAP = {
    0: "Benign",
    1: "Botnet ARES",
    2: "Brute Force",
    3: "DoS/DDoS",
    4: "Infiltration",
    5: "PortScan",
    6: "Web Attack"
}

def start_simulated_nids():
    print("\n" + "="*60)
    print("--- STARTING SIMULATED REAL-TIME NIDS (DEMO MODE) ---")
    print("="*60)
    print("Tip: This mode simulates live traffic by replaying the test dataset.")
    print("No Npcap/libpcap driver required for this demo.")
    print("="*60 + "\n")

    # Load Model
    try:
        config = utils.read_json(CONFIG_PATH)
        model = models.load_model(model_name=config["model"]["type"], params=config["model"]["args"])
        checkpoint = torch.load(MODEL_PATH, map_location=DEVICE)
        model.load_state_dict(checkpoint['model_state_dict'])
        model.to(DEVICE)
        model.eval()
        print(f"[*] Model Loaded: {MODEL_PATH}")
    except Exception as e:
        print(f"[!] Error loading model: {e}")
        return

    # Load Test Data
    print("[*] Loading test samples for simulation...")
    try:
        # Load the features and labels from the processed test set
        X_test = pd.read_pickle(os.path.join(DATA_DIR, 'processed', 'test', 'test_features.pkl'))
        y_test = pd.read_pickle(os.path.join(DATA_DIR, 'processed', 'test', 'test_labels.pkl'))
        
        # Take a slice for the demo
        samples_to_show = 50
        indices = np.random.choice(len(X_test), samples_to_show, replace=False)
        demo_X = X_test.iloc[indices]
        demo_y = y_test.iloc[indices]
    except Exception as e:
        print(f"[!] Error loading data: {e}. Ensure you have run training first.")
        return

    print(f"[*] Simulation ready. Replaying {samples_to_show} packets...\n")
    time.sleep(2)

    correct_predictions = 0

    for i in range(len(demo_X)):
        # Extract one sample
        sample_input = torch.tensor(demo_X.iloc[i].values, dtype=torch.float32).unsqueeze(0).to(DEVICE)
        actual_label_idx = demo_y.iloc[i, 0]
        actual_label_name = LABEL_MAP.get(actual_label_idx, "Unknown")

        # Start timer for simulation
        timestamp = time.strftime('%H:%M:%S')
        
        # Prediction
        with torch.no_grad():
            output = model(sample_input)
            _, predicted = torch.max(output, 1)
            pred_idx = predicted.item()
            pred_label_name = LABEL_MAP.get(pred_idx, "Unknown")

        # Flow Information (Simulated metadata)
        src_ip = f"192.168.1.{np.random.randint(1, 254)}"
        dst_ip = f"10.0.0.{np.random.randint(1, 254)}"
        
        # Output Logic
        if pred_idx != 0:
            status_tag = "!!! ALERT !!!"
            threat_info = f" | Threat Detected: {pred_label_name}"
            color_reset = "\033[0m"
            color_red = "\033[91m"
            print(f"[{timestamp}] {color_red}{status_tag} {src_ip} -> {dst_ip}{threat_info}{color_reset}")
        else:
            print(f"[{timestamp}] SAFE {src_ip} -> {dst_ip} | Status: Benign")

        if pred_idx == actual_label_idx:
            correct_predictions += 1
            
        # Random delay to simulate real-time packet arrival
        time.sleep(np.random.uniform(0.1, 0.8))

    print("\n" + "="*60)
    print("--- SIMULATION COMPLETE ---")
    print(f"Demo Accuracy: {(correct_predictions/samples_to_show)*100:.2f}%")
    print("="*60 + "\n")

if __name__ == "__main__":
    start_simulated_nids()
