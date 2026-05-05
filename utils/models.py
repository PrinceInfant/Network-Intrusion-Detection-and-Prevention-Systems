import torch

from models import (
    MLP,
    AutoencoderMLP_Legacy,
    Autoencoder,
    AutoencoderMLP
)


def load_model(model_name: str, model_config: dict) -> torch.nn.Module:
    """Load Model."""
    params = model_config.get("args", {})
    if model_name == "MLP":
        return MLP(**params)
    elif model_name == "AutoencoderMLP_Legacy" or model_name == "DBN":
        return AutoencoderMLP_Legacy(**params)
    elif model_name == "Autoencoder":
        return Autoencoder(**params)
    elif model_name == "AutoencoderMLP":
        # Extract AE specific args from the model config
        ae_params = model_config.get("autoencoder_args", {"input_dim": 50, "encoding_dim": 32})
        ae = Autoencoder(**ae_params)
        return AutoencoderMLP(ae, num_classes=params.get("num_classes", 7), hidden_dim=params.get("hidden_dim", 64))
    else:
        raise NotImplementedError(f"The model {model_name} is not implemented")
