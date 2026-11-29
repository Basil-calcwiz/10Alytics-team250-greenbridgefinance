import pandas as pd


def create_greenfi_dataset():

    findex = pd.read_csv("data/raw/findex/WB_FINDEX.csv")

    priority_indicators = [
        "Account ownership",
        "Bank or similar financial institution account",
        "Borrowed from a formal bank or similar financial institution",
        "Saved at a bank or similar financial institution",
        "Applied for a loan using a mobile phone",
        "Used a card or mobile phone to make payments",
        "Accessed government services/info online in past three months",
        "Accessed online info to learn/train/educate in past three months",
    ]

    greenfi = findex[findex["INDICATOR_LABEL"].isin(priority_indicators)].copy()

    greenfi_wide = greenfi.pivot_table(
        index=["REF_AREA_LABEL", "TIME_PERIOD"],
        columns="INDICATOR_LABEL",
        values="OBS_VALUE",
        aggfunc="mean",
    )

    greenfi_wide.reset_index(inplace=True)

    greenfi_2024 = greenfi_wide[greenfi_wide["TIME_PERIOD"] == 2024].copy()

    greenfi_2024 = greenfi_2024.fillna(greenfi_2024.mean(numeric_only=True))

    greenfi_2024.to_csv("data/processed/greenfi_2024.csv", index=False)

    print("✅ greenfi_2024.csv created")
