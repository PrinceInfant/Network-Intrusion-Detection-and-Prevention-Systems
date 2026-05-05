# 🛡️ DefendX: Autoencoder-MLP Network Intrusion Detection System

[![Python](https://img.shields.io/badge/python-3.8+-blue.svg?style=flat&logo=python)](https://www.python.org/)
[![Pytorch](https://img.shields.io/badge/pytorch-1.9.0-orange.svg?style=flat&logo=pytorch)](https://pytorch.org/)
[![License](https://img.shields.io/badge/license-Apache%202.0-green.svg)](LICENSE)

**DefendX** is a state-of-the-art Network Intrusion Detection & Prevention System (NIDS/NIPS). It combines advanced deep learning architectures with real-time network traffic analysis to detect, log, and automatically mitigate cyber attacks like DDoS, Botnets, and Brute Force attempts.

---

## 🚀 Key Features

*   **🧠 Hybrid Deep Learning**: Utilizes an **Autoencoder-MLP** architecture. The Autoencoder performs unsupervised feature extraction to reduce noise, while the MLP classifies traffic with high precision.
*   **📡 Real-time Sniffing**: Live packet capture using `Scapy`, calculating 50+ network features (IAT, segment sizes, flag counts) in real-time.
*   **🛡️ Active Mitigation**: Automatically blocks malicious IP addresses using the **Windows Firewall (`netsh`)** integration.
*   **📊 Web Dashboard**: A modern React-based dashboard for real-time traffic visualization, attack logging, and manual IP management.
*   **📱 SMS Alerts**: Instant notification sent to administrators via **Textbee API** when critical threats are neutralized.
*   **🔍 Physical Adapter Support**: Intelligent interface selection to monitor actual physical network traffic rather than just loopback.

---

## 📂 Project Structure

```text
├── autoencoder-mlp-nids/
│   ├── web_interface/         # Flask Backend & React Frontend
│   ├── checkpoints/           # Trained models (.pt) and Scalers (.pkl)
│   ├── configs/               # Training & Inference JSON configurations
│   ├── models/                # PyTorch model definitions (Autoencoder, MLP, RBM)
│   ├── preprocessing/         # Data cleaning & CICIDS2017 processing scripts
│   ├── prince/                # Simulation scripts for testing attacks
│   ├── realtime_sniffer.py    # Core NIDS engine (Sniffing + Inference + Mitigation)
│   ├── main.py                # Entry point for model training
│   └── requirements.txt       # System dependencies
└── Kaggle_Dataset/            # Raw data for training (Parquet format)
```

---

## 🛠️ Installation

1.  **Clone the Repository**:
    ```bash
    git clone https://github.com/othmbela/autoencoder-mlp-nids.git
    cd autoencoder-mlp-nids
    ```

2.  **Initialize Environment**:
    ```bash
    make init
    ```
    *This creates a virtual environment and installs all dependencies listed in `requirements.txt`.*

---

## 🏃 Usage

### 1. Start the Monitoring Dashboard
To run the full system with the web interface, you need to start both the frontend and the backend.

**Terminal 1 (Frontend)**:
```bash
cd web_interface/frontend
npm install
npm run dev
```

**Terminal 2 (Backend)**:
```bash
# Must be run as Administrator for Firewall Mitigation
python web_interface/app.py
```

### 2. Testing the System (Simulation)
You can simulate attacks to test the detection and blocking capabilities.
```bash
python prince/web_attack.py [TARGET_IP]
```

### 3. Model Training
To train the models from scratch using the CICIDS2017 dataset:
```bash
python main.py --config ./configs/autoencoderMLP.json
```

---

## 📊 Dataset
The system is trained and evaluated on the **CICIDS2017** dataset, covering:
*   Benign Traffic
*   DoS / DDoS
*   Botnet
*   Brute Force
*   PortScan
*   Web Attacks

---

## 📜 References & Citation
This project is based on the research article:
> **"An Intrusion Detection System Based on Autoencoder-MLP"**
> *Belarbi, O., Khan, A., Carnelli, P., & Spyridopoulos, T. (2022)*

---

## ⚖️ License
Released under the [Apache 2.0 License](LICENSE).
