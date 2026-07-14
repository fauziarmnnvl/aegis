import os
from io import BytesIO
from datetime import datetime
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch, cm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image, HRFlowable, KeepTogether
from reportlab.pdfgen import canvas

from schemas import PDFExportRequest

LOGO_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "aegis-logo.jpg")

class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.pages = []
        
    def showPage(self):
        self.pages.append(dict(self.__dict__))
        self._startPage()
        
    def save(self):
        page_count = len(self.pages)
        for page in self.pages:
            self.__dict__.update(page)
            self.draw_footer(page_count)
            super().showPage()
        super().save()
        
    def draw_footer(self, page_count):
        self.saveState()
        self.setStrokeColor(colors.HexColor("#E5E7EB"))
        self.setLineWidth(0.5)
        self.line(inch, 0.75 * inch, A4[0] - inch, 0.75 * inch)
        
        self.setFont("Helvetica", 8)
        self.setFillColor(colors.HexColor("#6B7280"))
        
        date_str = datetime.now().strftime("%d %B %Y")
        footer_text_left = f"Laporan ini dihasilkan secara otomatis oleh Aegis. | {date_str}"
        self.drawString(inch, 0.5 * inch, footer_text_left)
        
        page_text = f"Halaman {self._pageNumber} dari {page_count}"
        self.drawRightString(A4[0] - inch, 0.5 * inch, page_text)
        self.restoreState()


def get_risk_color(category_name: str) -> colors.Color:
    cat = category_name.upper()
    if "SANGAT TINGGI" in cat:
        return colors.HexColor("#DC2626")  # Red
    elif "TINGGI" in cat:
        return colors.HexColor("#F97316")  # Orange
    elif "SEDANG" in cat:
        return colors.HexColor("#EAB308")  # Yellow
    else:
        return colors.HexColor("#22C55E")  # Green


def generate_assessment_pdf(payload: PDFExportRequest) -> BytesIO:
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=inch,
        leftMargin=inch,
        topMargin=inch,
        bottomMargin=inch,
        title="Aegis - Laporan Hasil Analisis Risiko Bencana",
        author="Aegis",
        subject="Analisis Risiko Bencana",
        creator="Aegis PDF Generator"
    )
    
    styles = getSampleStyleSheet()
    
    # Custom Styles
    style_title = ParagraphStyle(
        'AegisTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=20,
        textColor=colors.HexColor("#1E293B"),
        spaceAfter=6
    )
    style_subtitle = ParagraphStyle(
        'AegisSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        textColor=colors.HexColor("#64748B"),
        spaceAfter=20
    )
    style_heading = ParagraphStyle(
        'AegisHeading',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=14,
        textColor=colors.HexColor("#0F172A"),
        spaceBefore=16,
        spaceAfter=12
    )
    style_normal = ParagraphStyle(
        'AegisNormal',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        textColor=colors.HexColor("#334155"),
        leading=14
    )
    style_disclaimer = ParagraphStyle(
        'AegisDisclaimer',
        parent=styles['Italic'],
        fontName='Helvetica-Oblique',
        fontSize=9,
        textColor=colors.HexColor("#94A3B8"),
        leading=12,
        alignment=1 # Center
    )
    
    story = []
    
    # 1. HEADER
    if os.path.exists(LOGO_PATH):
        img = Image(LOGO_PATH, width=1.0*inch, height=1.0*inch)
        img.hAlign = 'LEFT'
        story.append(img)
        story.append(Spacer(1, 10))
        
    story.append(Paragraph("Laporan Hasil Analisis Risiko Bencana", style_title))
    story.append(Paragraph("Laporan ini merupakan ringkasan hasil analisis berdasarkan data yang telah dimasukkan pengguna.", style_subtitle))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#E2E8F0"), spaceAfter=20))
    
    intel = payload.disaster_result.intelligence
    res = payload.disaster_result
    date_str = datetime.now().strftime("%d %B %Y")
    region_full = f"{payload.region_name}, {payload.province}"
    
    # 2. RINGKASAN HASIL
    summary_data = [
        [Paragraph("<b>Jenis Bencana</b>", style_normal), Paragraph(res.disaster_name, style_normal)],
        [Paragraph("<b>Wilayah</b>", style_normal), Paragraph(region_full, style_normal)],
        [Paragraph("<b>Kategori Risiko</b>", style_normal), Paragraph(f"<font color='{get_risk_color(res.risk_category).hexval()}'><b>{res.risk_category}</b></font>", style_normal)],
        [Paragraph("<b>Tanggal Analisis</b>", style_normal), Paragraph(date_str, style_normal)],
        [Paragraph("<b>Status</b>", style_normal), Paragraph("Selesai", style_normal)]
    ]
    
    summary_table = Table(summary_data, colWidths=[2*inch, 4*inch])
    summary_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
    ]))
    
    story.append(summary_table)
    story.append(Spacer(1, 20))
    
    # 3. FAKTOR PALING BERPENGARUH
    story.append(Paragraph("Faktor yang Paling Mempengaruhi", style_heading))
    factors = [f for f in intel.key_findings if f.explanation_role in ["PRIMARY_DRIVER", "SECONDARY_DRIVER"]]
    # Limit to top 3
    factors = factors[:3]
    
    number_circles = ["\u2460", "\u2461", "\u2462"]
    
    for idx, f in enumerate(factors):
        circle = number_circles[idx] if idx < 3 else f"{idx+1}."
        factor_title = Paragraph(f"<font size=12 color='#F97316'>{circle}</font> <b>{f.title}</b>", style_normal)
        factor_desc = Paragraph(f.description, style_normal)
        story.append(KeepTogether([
            factor_title,
            Spacer(1, 4),
            factor_desc,
            Spacer(1, 12)
        ]))
        
    story.append(Spacer(1, 10))
    
    # 4. REKOMENDASI PRIORITAS
    story.append(Paragraph("Rekomendasi Prioritas", style_heading))
    for rec in intel.priority_mitigations:
        bullet = Paragraph("<font color='#F97316'>\u2022</font>", style_normal)
        title = Paragraph(f"<b>{rec.title}</b>", style_normal)
        why = Paragraph(f"<i>Mengapa penting:</i> {rec.why_important}", style_normal)
        step = Paragraph(f"<i>Langkah pertama:</i> {rec.first_step}", style_normal)
        
        rec_data = [
            [bullet, title],
            ["", why],
            ["", step]
        ]
        rec_table = Table(rec_data, colWidths=[0.2*inch, 6*inch])
        rec_table.setStyle(TableStyle([
            ('VALIGN', (0,0), (-1,-1), 'TOP'),
            ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ]))
        story.append(KeepTogether([rec_table, Spacer(1, 10)]))

    story.append(Spacer(1, 10))
    
    # 5. RINGKASAN JAWABAN
    story.append(Paragraph("Ringkasan Jawaban", style_heading))
    ans_data = [["No", "Pertanyaan", "Jawaban"]]
    for idx, ans in enumerate(payload.answers):
        ans_data.append([
            str(idx+1),
            Paragraph(ans.question_text, style_normal),
            Paragraph(f"<b>{ans.selected_text}</b>", style_normal)
        ])
        
    ans_table = Table(ans_data, colWidths=[0.4*inch, 3.8*inch, 2*inch], repeatRows=1)
    ans_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#F1F5F9")),
        ('TEXTCOLOR', (0,0), (-1,0), colors.HexColor("#0F172A")),
        ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
        ('BOTTOMPADDING', (0,0), (-1,0), 8),
        ('TOPPADDING', (0,0), (-1,0), 8),
        ('ALIGN', (0,0), (0,-1), 'CENTER'),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#E2E8F0")),
        ('BOTTOMPADDING', (0,1), (-1,-1), 8),
        ('TOPPADDING', (0,1), (-1,-1), 8),
    ]))
    
    story.append(ans_table)
    story.append(Spacer(1, 40))
    
    # 6. DISCLAIMER
    disclaimer_text = (
        "Hasil analisis ini merupakan estimasi berdasarkan data yang dimasukkan pengguna dan "
        "digunakan sebagai media edukasi kesiapsiagaan bencana. Hasil ini bukan merupakan "
        "penilaian teknis terhadap kondisi bangunan maupun wilayah."
    )
    story.append(Paragraph(disclaimer_text, style_disclaimer))
    
    # Build
    doc.build(story, canvasmaker=NumberedCanvas)
    buffer.seek(0)
    return buffer
