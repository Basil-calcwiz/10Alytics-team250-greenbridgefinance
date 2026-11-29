def calculate_greenbridge_score(
    financial_access,
    digital_readiness,
    innovation,
    sustainability,
):

    return round(
        (
            financial_access * 0.35
            + digital_readiness * 0.15
            + innovation * 0.15
            + sustainability * 0.35
        ),
        2,
    )


def classify_readiness(score):

    if score >= 75:
        return "Very High"

    elif score >= 60:
        return "High"

    elif score >= 40:
        return "Moderate"

    return "Low"


def simulate_growth(
    financial_access,
    digital_readiness,
    innovation,
    sustainability,
    delta_financial_access=0,
    delta_digital=0,
    delta_innovation=0,
    delta_sustainability=0,
):

    current_score = calculate_greenbridge_score(
        financial_access,
        digital_readiness,
        innovation,
        sustainability,
    )

    projected_score = calculate_greenbridge_score(
        financial_access + delta_financial_access,
        digital_readiness + delta_digital,
        innovation + delta_innovation,
        sustainability + delta_sustainability,
    )

    return {
        "current_score": current_score,
        "projected_score": projected_score,
        "current_level": classify_readiness(current_score),
        "projected_level": classify_readiness(projected_score),
    }
