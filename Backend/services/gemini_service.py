import os

import google.generativeai as genai


def _build_fallback_summary(scam_type, telegram, wallet, related_cases, risk_score):
    threat_level = (
        "high"
        if risk_score >= 70
        else "medium"
        if risk_score >= 40
        else "low"
    )

    return (
        f"This case is categorized as a {scam_type} pattern with a {threat_level} threat profile. "
        f"The primary linked Telegram handle is {telegram} and the associated wallet is {wallet}. "
        f"The current entity map connects this target to {related_cases} related case records. "
        f"The calculated risk score is {risk_score}/100, indicating that the asset cluster should be monitored closely. "
        "Recommended action: preserve evidence, trace linked assets, and prioritize deeper review of the wider network."
    )


def generate_summary(
    scam_type,
    telegram,
    wallet,
    related_cases,
    risk_score
):
    api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")

    if not api_key:
        return _build_fallback_summary(
            scam_type,
            telegram,
            wallet,
            related_cases,
            risk_score,
        )

    genai.configure(api_key=api_key)
    model = genai.GenerativeModel("gemini-1.5-flash")

    prompt = f"""
    You are a cyber crime intelligence analyst.

    Scam Type: {scam_type}
    Telegram: {telegram}
    Wallet: {wallet}
    Related Cases: {related_cases}
    Risk Score: {risk_score}/100

    Generate a professional investigation summary
    in 5-6 lines.

    Mention:
    - scam type
    - linked assets
    - network size
    - threat level
    - investigation recommendation
    """
    try:
        response = model.generate_content(prompt)
        text = getattr(response, "text", "").strip()
        if text:
            return text
    except Exception:
        pass

    return _build_fallback_summary(
        scam_type,
        telegram,
        wallet,
        related_cases,
        risk_score,
    )
