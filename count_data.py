import pandas as pd
import os

data_dir = r"f:/final_year_project/project/ddos - pytorch/autoencoder-mlp-nids/data/processed"

train_labels = pd.read_pickle(os.path.join(data_dir, "train/train_labels.pkl"))
val_labels = pd.read_pickle(os.path.join(data_dir, "val/val_labels.pkl"))
test_labels = pd.read_pickle(os.path.join(data_dir, "test/test_labels.pkl"))

print(f"Train samples: {len(train_labels)}")
print(f"Validation samples: {len(val_labels)}")
print(f"Test samples: {len(test_labels)}")
print(f"Total samples: {len(train_labels) + len(val_labels) + len(test_labels)}")
