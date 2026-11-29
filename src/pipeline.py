from feauture_engineering.build_scores import build_scores
from models.train_esg_model import train_esg_model
from models.train_financial_model import train_financial_model
from preprocessing.create_greenfi_dataset import create_greenfi_dataset


def run_pipeline():

    print("Creating GreenFi Dataset...")
    create_greenfi_dataset()

    print("Building Scores...")
    build_scores()

    print("Training Financial Inclusion Model...")
    train_financial_model()

    print("Training Sustainability Model...")
    train_esg_model()

    print("Pipeline Complete ✅")


if __name__ == "__main__":
    run_pipeline()
