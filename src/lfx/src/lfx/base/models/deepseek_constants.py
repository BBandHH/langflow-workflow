from .model_metadata import create_model_metadata

DEEPSEEK_MODELS_DETAILED = [
    create_model_metadata(
        provider="DeepSeek",
        name="deepseek-v4-flash",
        icon="DeepSeek",
        tool_calling=True,
    ),
    create_model_metadata(
        provider="DeepSeek",
        name="deepseek-v4-pro",
        icon="DeepSeek",
        tool_calling=True,
    ),
    create_model_metadata(
        provider="DeepSeek",
        name="deepseek-reasoner",
        icon="DeepSeek",
        reasoning=True,
    ),
]
