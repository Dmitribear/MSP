"""Email notification sender (SMTP).

Configure via environment variables:
  SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, FROM_EMAIL

If SMTP_HOST is not set, emails are only logged (dev mode).
"""
from __future__ import annotations

import logging
import os
import smtplib
from decimal import Decimal
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

logger = logging.getLogger(__name__)

_HOST = os.getenv("SMTP_HOST", "")
_PORT = int(os.getenv("SMTP_PORT", "587"))
_USER = os.getenv("SMTP_USER", "")
_PASS = os.getenv("SMTP_PASS", "")
_FROM = os.getenv("FROM_EMAIL", "noreply@medserviceprice.kz")
_SITE = os.getenv("SITE_URL", "http://localhost:3001")


def _build_price_change_html(
    service_name: str,
    clinic_name: str,
    old_price: Decimal,
    new_price: Decimal,
    service_id: str,
) -> str:
    change = new_price - old_price
    direction = "снизилась ↓" if change < 0 else "выросла ↑"
    color = "#16a34a" if change < 0 else "#dc2626"
    abs_change = abs(change)
    url = f"{_SITE}/prices/{service_id}"

    return f"""
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;color:#1a1a1a">
  <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:24px;margin-bottom:20px">
    <h2 style="margin:0 0 8px;color:#15803d">Изменение цены на MedServicePrice.kz</h2>
    <p style="margin:0;color:#166534;font-size:14px">Цена на услугу <b>{service_name}</b> в клинике <b>{clinic_name}</b> {direction}</p>
  </div>

  <table style="width:100%;border-collapse:collapse;margin-bottom:20px">
    <tr>
      <td style="padding:12px;background:#f9fafb;border-radius:8px 0 0 8px;color:#6b7280;font-size:14px">Старая цена</td>
      <td style="padding:12px;background:#f9fafb;font-size:18px;text-decoration:line-through;color:#9ca3af">{int(old_price):,} ₸</td>
    </tr>
    <tr>
      <td style="padding:12px;color:#6b7280;font-size:14px">Новая цена</td>
      <td style="padding:12px;font-size:24px;font-weight:bold;color:{color}">{int(new_price):,} ₸</td>
    </tr>
    <tr>
      <td style="padding:12px;background:#f9fafb;border-radius:0 0 0 8px;color:#6b7280;font-size:14px">Изменение</td>
      <td style="padding:12px;background:#f9fafb;border-radius:0 0 8px 0;font-size:14px;color:{color}">{'+' if change > 0 else ''}{int(change):,} ₸</td>
    </tr>
  </table>

  <div style="text-align:center;margin:24px 0">
    <a href="{url}" style="background:#16a34a;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;font-size:14px">
      Смотреть все цены →
    </a>
  </div>

  <p style="font-size:12px;color:#9ca3af;text-align:center;margin-top:24px">
    Вы получили это письмо, потому что подписались на изменения цен на MedServicePrice.kz.<br>
    <a href="{_SITE}/subscriptions" style="color:#16a34a">Управление подписками</a>
  </p>
</body>
</html>
"""


def send_price_change_email(
    to_email: str,
    service_name: str,
    clinic_name: str,
    old_price: Decimal,
    new_price: Decimal,
    service_id: str = "",
) -> bool:
    """Send a price change notification email. Returns True on success."""
    subject = f"Цена изменилась: {service_name} в {clinic_name}"
    html = _build_price_change_html(service_name, clinic_name, old_price, new_price, service_id)

    if not _HOST:
        logger.info(
            "[EMAIL DEV] To: %s | Subject: %s | %d₸ → %d₸",
            to_email, subject, old_price, new_price,
        )
        return True  # Treat as success in dev mode

    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = _FROM
        msg["To"] = to_email
        msg.attach(MIMEText(html, "html", "utf-8"))

        with smtplib.SMTP(_HOST, _PORT, timeout=10) as smtp:
            smtp.ehlo()
            smtp.starttls()
            if _USER:
                smtp.login(_USER, _PASS)
            smtp.sendmail(_FROM, [to_email], msg.as_string())

        logger.info("Email sent to %s: %s", to_email, subject)
        return True
    except Exception as exc:
        logger.error("Failed to send email to %s: %s", to_email, exc)
        return False
