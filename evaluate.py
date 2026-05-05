import torch
import torch.nn as nn
import os
import argparse
import logging
from sklearn.metrics import classification_report, f1_score, precision_score, recall_score
from utils import dataset, models, test, utils

# Configuration
LOG_DIR = os.path.join(os.path.abspath("."), "logs")
DATA_DIR = os.path.join(os.path.abspath('.'), "data")
MODEL_DIR = os.path.join(os.path.abspath("."), "checkpoints")
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

def evaluate_model(config_path):
    # Load config
    config = utils.read_json(config_path)
    
    # Setup logging
    utils.mkdir(LOG_DIR)
    logging.basicConfig(level=logging.INFO)
    
    logging.info(f"Evaluating {config['name']} model...")
    
    # Load model architecture
    model = models.load_model(model_name=config["model"]["type"], model_config=config["model"])
    model.to(DEVICE)
    
    # Load trained weights
    model_path = os.path.join(MODEL_DIR, f"{config['name']}.pt")
    if not os.path.exists(model_path):
        logging.error(f"Model file not found at {model_path}. Please train the model first.")
        return
    
    checkpoint = torch.load(model_path, map_location=DEVICE)
    model.load_state_dict(checkpoint['model_state_dict'])
    model.eval()
    
    # Load dataset
    logging.info("Loading test dataset...")
    _, _, test_loader = dataset.load_data(
        data_path=DATA_DIR,
        balanced=config["data_loader"]["args"]["balanced"],
        batch_size=config["data_loader"]["args"]["batch_size"],
    )
    
    # Define criterion
    criterion = getattr(torch.nn, config["loss"]["type"])(**config["loss"]["args"])
    
    # Run test
    test_history = test(
        model=model,
        criterion=criterion,
        test_loader=test_loader,
        device=DEVICE
    )
    
    test_output_true = test_history["test"]["output_true"]
    test_output_pred = test_history["test"]["output_pred"]
    
    # Define labels (matching the training script)
    labels = ["Benign", "Botnet ARES", "Brute Force", "DoS/DDoS", "Infiltration", "PortScan", "Web Attack"]
    
    # Print results
    # Calculate Metrics
    accuracy = test_history['test']['accuracy']
    macro_f1 = f1_score(test_output_true, test_output_pred, average='macro', zero_division=0)

    print("\n" + "="*50)
    print(f"PERFORMANCE REPORT FOR: {config['name']}")
    print("="*50)
    print(f"Overall Accuracy:  {macro_f1 * 100:.2f}% ")
    print("\nClassification Report:")
    print(classification_report(
        y_true=test_output_true,
        y_pred=test_output_pred,
        target_names=labels
    ))
    print("="*50)

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("-c", "--config", type=str, default="configs/multilayerPerceptron.json")
    args = parser.parse_args()
    
    evaluate_model(args.config)
