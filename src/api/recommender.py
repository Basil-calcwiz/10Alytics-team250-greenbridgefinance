def generate_recommendations(
    financial_access,
    digital_readiness,
    innovation,
    sustainability,
):

    recommendations = []

    if financial_access < 40:
        recommendations.append("Expand access to formal financial services.")

    if digital_readiness < 40:
        recommendations.append("Increase digital payment adoption.")

    if innovation < 40:
        recommendations.append("Promote fintech and mobile lending solutions.")

    if sustainability < 40:
        recommendations.append(
            "Reduce carbon emissions and improve resource efficiency."
        )

    if sustainability < 60:
        recommendations.append("Improve energy and water consumption efficiency.")

    if sustainability >= 80:
        recommendations.append(
            "Eligible for green investment and sustainability financing."
        )

    return recommendations
