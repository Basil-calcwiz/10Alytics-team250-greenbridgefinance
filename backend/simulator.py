def calculate_greenbridge_score(
    financial_access, digital_readiness, innovation, sustainability
):

    score = (
        financial_access * 0.35
        + digital_readiness * 0.15
        + innovation * 0.15
        + sustainability * 0.35
    )

    return round(score, 2)
