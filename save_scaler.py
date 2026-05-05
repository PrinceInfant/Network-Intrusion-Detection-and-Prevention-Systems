import os
import joblib
import pandas as pd
import numpy as np
from preprocessing.cicids2017 import CICIDS2017Preprocessor
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import QuantileTransformer, OneHotEncoder

def export_scaler():
    DATA_DIR = os.path.join(os.path.abspath("."), "data")
    MODEL_DIR = os.path.join(os.path.abspath("."), "checkpoints")

    print("Step 1: Initializing Preprocessor and reading data...")
    preprocessor = CICIDS2017Preprocessor(
        data_path=DATA_DIR,
        training_size=0.6,
        validation_size=0.2,
        testing_size=0.2
    )

    # Replicate the preprocessing steps exactly
    preprocessor.read_data()
    preprocessor.remove_duplicate_values()
    preprocessor.remove_missing_values()
    preprocessor.remove_infinite_values()
    preprocessor.remove_constant_features()
    preprocessor.remove_correlated_features()
    preprocessor.group_labels()

    print("Step 2: Splitting data to get training set...")
    training_set, _, _ = preprocessor.train_valid_test_split()
    X_train, _ = training_set

    print("Step 3: Fitting Scaler (ColumnTransformer)...")
    # This logic matches preprocessing/cicids2017.py:scale()
    categorical_features = preprocessor.features.select_dtypes(exclude=["number"]).columns
    numeric_features = preprocessor.features.select_dtypes(exclude=[object]).columns

    scaler = ColumnTransformer(transformers=[
        ('categoricals', OneHotEncoder(drop='first', sparse_output=False, handle_unknown='ignore'), categorical_features),
        ('numericals', QuantileTransformer(), numeric_features)
    ])

    scaler.fit(X_train)
    
    # Save the column names used to fit
    feature_metadata = {
        'numeric_features': numeric_features.tolist(),
        'categorical_features': categorical_features.tolist(),
        'final_columns': numeric_features.tolist() # Preprocessor.scale sets columns to numeric_features
    }
    
    print(f"Step 4: Saving scaler and metadata to {MODEL_DIR}...")
    if not os.path.exists(MODEL_DIR):
        os.makedirs(MODEL_DIR)
        
    joblib.dump(scaler, os.path.join(MODEL_DIR, "scaler.pkl"))
    joblib.dump(feature_metadata, os.path.join(MODEL_DIR, "feature_metadata.pkl"))
    
    print("Export Complete! scaler.pkl and feature_metadata.pkl generated.")

if __name__ == "__main__":
    export_scaler()
