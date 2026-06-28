# Generates sample clinic price lists in different formats and layouts.
# Run: python sample-pricelists/generate.py
import csv
import os

from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

HERE = os.path.dirname(os.path.abspath(__file__))


def _register_cyrillic_font() -> tuple[str, str]:
    """Registers a Cyrillic-capable TTF so the PDF text layer is real Unicode."""
    candidates = [
        ("Arial", r"C:\Windows\Fonts\arial.ttf", r"C:\Windows\Fonts\arialbd.ttf"),
        ("DejaVu", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
         "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"),
    ]
    for name, regular, bold in candidates:
        if os.path.exists(regular):
            pdfmetrics.registerFont(TTFont(name, regular))
            bold_name = f"{name}-Bold"
            pdfmetrics.registerFont(TTFont(bold_name, bold if os.path.exists(bold) else regular))
            return name, bold_name
    return "Helvetica", "Helvetica-Bold"


FONT, FONT_BOLD = _register_cyrillic_font()


# --- Clinic A — «Сункар», Excel, RU columns: услуга / категория / цена -------
def make_sunkar_xlsx():
    rows = [
        ("Консультация терапевта первичная", "Консультации", 7500),
        ("Прием врача-кардиолога", "Консультации", 9000),
        ("Осмотр невропатолога", "Консультации", 8000),
        ("УЗИ органов брюшной полости", "Диагностика", 8500),
        ("МРТ головного мозга без контраста", "Диагностика", 36000),
        ("ЭКГ с расшифровкой", "Диагностика", 3700),
        ("Общий анализ крови (ОАК)", "Лабораторные анализы", 3100),
        ("Биохимия крови, расширенная", "Лабораторные анализы", 14500),
        ("Удаление зуба простое", "Стоматология", 9000),
        ("Прием педиатра", "Консультации", 6500),
    ]
    wb = Workbook()
    ws = wb.active
    ws.title = "Прайс-лист"

    ws["A1"] = "Медицинский центр «Сункар» — прайс-лист (июль 2026)"
    ws["A1"].font = Font(bold=True, size=13)
    ws.merge_cells("A1:C1")
    ws["A2"] = "г. Алматы, ул. Сатпаева 90 · валюта: KZT"
    ws["A2"].font = Font(italic=True, color="666666")
    ws.merge_cells("A2:C2")

    headers = ["Наименование услуги", "Категория", "Цена, ₸"]
    header_fill = PatternFill("solid", fgColor="1C8D66")
    thin = Side(style="thin", color="DDDDDD")
    border = Border(left=thin, right=thin, top=thin, bottom=thin)
    for col, title in enumerate(headers, start=1):
        cell = ws.cell(row=4, column=col, value=title)
        cell.font = Font(bold=True, color="FFFFFF")
        cell.fill = header_fill
        cell.alignment = Alignment(horizontal="center")
        cell.border = border

    for i, (name, category, price) in enumerate(rows, start=5):
        ws.cell(row=i, column=1, value=name).border = border
        ws.cell(row=i, column=2, value=category).border = border
        c = ws.cell(row=i, column=3, value=price)
        c.number_format = "# ##0"
        c.border = border

    ws.column_dimensions["A"].width = 42
    ws.column_dimensions["B"].width = 22
    ws.column_dimensions["C"].width = 12

    path = os.path.join(HERE, "sunkar_pricelist.xlsx")
    wb.save(path)
    return path


# --- Clinic B — «Достар Мед», CSV, EN columns, ';' separator -----------------
def make_dostar_csv():
    rows = [
        ("Doctor consultation - therapist", "Consultation", 7800, "KZT"),
        ("Cardiologist appointment", "Consultation", 9500, "KZT"),
        ("Abdominal ultrasound (full)", "Diagnostics", 8900, "KZT"),
        ("Brain MRI", "Diagnostics", 38500, "KZT"),
        ("Chest CT scan", "Diagnostics", 34500, "KZT"),
        ("Complete blood count", "Laboratory", 3300, "KZT"),
        ("Spine MRI (1 section)", "Diagnostics", 38500, "KZT"),
        ("Gynecologist appointment", "Consultation", 9500, "KZT"),
    ]
    path = os.path.join(HERE, "dostar_med_prices.csv")
    with open(path, "w", newline="", encoding="utf-8-sig") as f:
        writer = csv.writer(f, delimiter=";")
        writer.writerow(["Service", "Category", "Price", "Currency"])
        writer.writerows(rows)
    return path


# --- Clinic C — «Медикер Central», CSV, code + name + price, ',' separator ----
def make_mediker_csv():
    rows = [
        ("THR-001", "Прием врача-терапевта (первичный)", 7400),
        ("CARD-002", "Консультация кардиолога", 10100),
        ("USG-014", "УЗ-исследование брюшной полости", 7800),
        ("LAB-101", "ОАК", 2900),
        ("LAB-220", "Биохимический анализ крови", 13800),
        ("ECG-003", "Электрокардиография + описание", 3900),
        ("GYN-005", "Прием гинеколога", 9500),
        ("PED-006", "Осмотр педиатра", 6200),
    ]
    path = os.path.join(HERE, "mediker_central.csv")
    with open(path, "w", newline="", encoding="utf-8-sig") as f:
        writer = csv.writer(f)
        writer.writerow(["code", "service_name", "price_kzt"])
        writer.writerows(rows)
    return path


# --- Clinic D — «Эмирмед», PDF (exercises the OCR branch) --------------------
def make_emirmed_pdf():
    rows = [
        ("Консультация терапевта", "7 900"),
        ("Прием кардиолога", "9 800"),
        ("МРТ головного мозга", "41 000"),
        ("КТ грудной клетки", "35 000"),
        ("УЗИ брюшной полости", "9 100"),
        ("Общий анализ крови", "3 400"),
        ("ЭКГ", "3 900"),
    ]
    path = os.path.join(HERE, "emirmed_scan_prices.pdf")
    c = canvas.Canvas(path, pagesize=A4)
    width, height = A4
    y = height - 30 * mm

    c.setFont(FONT_BOLD, 15)
    c.drawString(25 * mm, y, "Медцентр «Эмирмед» — прайс-лист")
    c.setFont(FONT, 10)
    c.setFillColor(colors.grey)
    c.drawString(25 * mm, y - 7 * mm, "г. Актобе, пр. Абилкайыр хана 40  ·  валюта: KZT  ·  июнь 2026")
    c.setFillColor(colors.black)

    y -= 20 * mm
    c.setFont(FONT_BOLD, 11)
    c.drawString(25 * mm, y, "Услуга")
    c.drawString(150 * mm, y, "Цена")
    c.line(25 * mm, y - 2 * mm, 185 * mm, y - 2 * mm)

    c.setFont(FONT, 11)
    for name, price in rows:
        y -= 9 * mm
        c.drawString(25 * mm, y, name)
        c.drawRightString(180 * mm, y, price)

    c.showPage()
    c.save()
    return path


if __name__ == "__main__":
    created = [
        make_sunkar_xlsx(),
        make_dostar_csv(),
        make_mediker_csv(),
        make_emirmed_pdf(),
    ]
    print("Created sample price lists:")
    for p in created:
        print(" -", os.path.basename(p))
