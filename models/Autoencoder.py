import torch
import torch.nn as nn

class Autoencoder(nn.Module):
    def __init__(self, input_dim=49, encoding_dim=32):
        super(Autoencoder, self).__init__()
        
        # Encoder
        self.encoder = nn.Sequential(
            nn.Linear(input_dim, 64),
            nn.ReLU(),
            nn.Linear(64, encoding_dim),
            nn.ReLU()
        )
        
        # Decoder
        self.decoder = nn.Sequential(
            nn.Linear(encoding_dim, 64),
            nn.ReLU(),
            nn.Linear(64, input_dim),
            nn.Sigmoid() # Assuming input features are normalized [0, 1]
        )

    def forward(self, x):
        encoded = self.encoder(x)
        decoded = self.decoder(encoded)
        return decoded

    def get_encoded(self, x):
        return self.encoder(x)

class AutoencoderMLP(nn.Module):
    def __init__(self, autoencoder, num_classes=7, hidden_dim=64):
        super(AutoencoderMLP, self).__init__()
        self.encoder = autoencoder.encoder
        # Freeze encoder weights if we want to use it purely as a feature extractor
        # for param in self.encoder.parameters():
        #     param.requires_grad = False
            
        self.classifier = nn.Sequential(
            nn.Linear(32, hidden_dim), # 32 is encoding_dim
            nn.ReLU(),
            nn.Linear(hidden_dim, num_classes)
        )

    def forward(self, x):
        features = self.encoder(x)
        logits = self.classifier(features)
        return logits

