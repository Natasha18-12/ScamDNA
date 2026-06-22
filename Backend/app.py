from fastapi import FastAPI
import pandas as pd
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from services.gemini_service import generate_summary


app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Excel Load
df = pd.read_excel("data/scam_data.xlsx")


def find_target_and_network(query: str):
    target = df[
        (df["Phone"].astype(str) == query) |
        (df["Telegram"].astype(str) == query) |
        (df["Website"].astype(str) == query) |
        (df["Wallet"].astype(str) == query)
    ]

    if target.empty:
        return None, None, None

    target_record = target.iloc[0]

    network = df[
        (df["Telegram"] == target_record["Telegram"]) |
        (df["Website"] == target_record["Website"]) |
        (df["Wallet"] == target_record["Wallet"])
    ]

    risk_score = min(len(network) * 10, 100)

    return target_record, network, risk_score


@app.get("/")
def home():
    return {"message": "ScamDNA Backend Running"}


@app.get("/cases")
def get_cases():
    return df.head(5).to_dict(orient="records")

@app.get("/search")
def search_case(q: str):
    target_record, network, risk_score = find_target_and_network(q)

    if target_record is None:
        return {"message": "No record found"}

    return {
        "target": target_record.to_dict(),
        "network": network.to_dict(orient="records"),
        "related_cases": len(network),
        "risk_score": risk_score
    }


@app.get("/summary")
def get_summary(q: str):
    target_record, network, risk_score = find_target_and_network(q)

    if target_record is None:
        return {"message": "No record found"}

    summary = generate_summary(
        scam_type=target_record["ScamType"],
        telegram=target_record["Telegram"],
        wallet=target_record["Wallet"],
        related_cases=len(network),
        risk_score=risk_score,
    )

    return {"summary": summary}

@app.get("/generate-report")
def generate_report():

    pdf_path = "reports/ScamDNA_Report.pdf"

    doc = SimpleDocTemplate(pdf_path)

    styles = getSampleStyleSheet()

    content = []

    content.append(
        Paragraph("ScamDNA Investigation Report",
                  styles["Title"])
    )

    content.append(Spacer(1, 20))

    content.append(
        Paragraph(
            "Generated from ScamDNA Cyber Investigation Platform",
            styles["Normal"]
        )
    )

    content.append(Spacer(1, 20))

    content.append(
        Paragraph(
            f"Total Cases Loaded: {len(df)}",
            styles["Heading2"]
        )
    )

    high_risk = len(
        df[df["RiskLevel"] == "High"]
    )

    content.append(
        Paragraph(
            f"High Risk Cases: {high_risk}",
            styles["Normal"]
        )
    )

    content.append(
        Paragraph(
            f"Networks Identified: {len(df['Wallet'].unique())}",
            styles["Normal"]
        )
    )

    doc.build(content)

    return FileResponse(
        pdf_path,
        media_type="application/pdf",
        filename="ScamDNA_Report.pdf"
    )

@app.get("/generate-report/{query}")
def generate_case_report(query: str):
    record, network, risk_score = find_target_and_network(query)

    if record is None:
        return {"message": "No record found"}

    threat = (
        "HIGH"
        if risk_score >= 70
        else "MEDIUM"
        if risk_score >= 40
        else "LOW"
    )

    pdf_path = f"reports/{query}_report.pdf"

    doc = SimpleDocTemplate(pdf_path)

    styles = getSampleStyleSheet()

    content = []

    content.append(
        Paragraph(
            "ScamDNA Investigation Report",
            styles["Title"]
        )
    )

    content.append(Spacer(1, 20))

    content.append(
        Paragraph(
            f"Target: {query}",
            styles["Heading2"]
        )
    )

    content.append(
        Paragraph(
            f"Telegram: {record['Telegram']}",
            styles["Normal"]
        )
    )

    content.append(
        Paragraph(
            f"Website: {record['Website']}",
            styles["Normal"]
        )
    )

    content.append(
        Paragraph(
            f"Wallet: {record['Wallet']}",
            styles["Normal"]
        )
    )

    content.append(
        Paragraph(
            f"Scam Type: {record['ScamType']}",
            styles["Normal"]
        )
    )

    content.append(
        Paragraph(
            f"Risk Level: {record['RiskLevel']}",
            styles["Normal"]
        )
    )

    content.append(
        Paragraph(
            f"Related Cases: {len(network)}",
            styles["Normal"]
        )
    )

    content.append(
        Paragraph(
            f"Risk Score: {risk_score}/100",
            styles["Normal"]
        )
    )

    content.append(
        Paragraph(
            f"Threat Level: {threat}",
            styles["Normal"]
        )
    )

    content.append(Spacer(1, 20))

    content.append(
        Paragraph(
            "Recommendation: Immediate Investigation Recommended",
            styles["Heading3"]
        )
    )

    doc.build(content)

    return FileResponse(
        pdf_path,
        media_type="application/pdf",
        filename="ScamDNA_Investigation_Report.pdf"
    )

@app.get("/stats")
def get_stats():

    total_cases = len(df)

    high_risk = len(
        df[df["RiskLevel"] == "High"]
    )

    medium_risk = len(
        df[df["RiskLevel"] == "Medium"]
    )

    networks = len(
        df["Wallet"].unique()
    )

    return {
        "total_cases": total_cases,
        "high_risk": high_risk,
        "medium_risk": medium_risk,
        "networks": networks
    }

