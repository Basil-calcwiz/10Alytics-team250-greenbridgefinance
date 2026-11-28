def generate_recommendations(
    financial_access, digital_readiness, innovation, sustainability
):

    recommendations = []

    if financial_access < 40:
        recommendations.append(
            {
                "area": "Financial Access",
                "priority": "High",
                "recommendation": "Increase participation in formal banking services and savings products.",
            }
        )

    if digital_readiness < 40:
        recommendations.append(
            {
                "area": "Digital Adoption",
                "priority": "High",
                "recommendation": "Increase digital payment usage and access to online financial services.",
            }
        )

    if innovation < 40:
        recommendations.append(
            {
                "area": "Financial Innovation",
                "priority": "Medium",
                "recommendation": "Promote mobile banking, digital lending and fintech adoption.",
            }
        )

    if sustainability < 40:
        recommendations.append(
            {
                "area": "Sustainability",
                "priority": "High",
                "recommendation": "Reduce emissions and improve resource efficiency.",
            }
        )

    if sustainability < 60:
        recommendations.append(
            {
                "area": "Resource Efficiency",
                "priority": "Medium",
                "recommendation": "Reduce water and energy consumption.",
            }
        )

    if sustainability >= 80:
        recommendations.append(
            {
                "area": "Investment",
                "priority": "Opportunity",
                "recommendation": "Eligible for green financing and sustainable investment programmes.",
            }
        )

    return recommendations
