const nodemailer = require("nodemailer");
const config = require("../config");

let transporter = null;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: config.gmail.user,
        pass: config.gmail.appPassword,
      },
    });
  }
  return transporter;
}

function buildHtml(code) {
  return `
<!DOCTYPE html>
<html lang="uz">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F4F5F7;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 0;">
    <tr><td align="center">
      <table width="480" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

        <!-- Header -->
        <tr>
          <td style="background:#E84525;padding:28px 32px;text-align:center;">
            <span style="font-size:28px;">🚗</span>
            <h1 style="color:#fff;margin:8px 0 0;font-size:22px;letter-spacing:-0.3px;">RoadHelp</h1>
            <p style="color:rgba(255,255,255,0.8);margin:4px 0 0;font-size:13px;">Yo'lda yordam — bir tugma bilan</p>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:36px 32px;text-align:center;">
            <p style="color:#6B7280;font-size:14px;margin:0 0 8px;">Siz uchun tasdiqlash kodi:</p>
            <div style="background:#FDECEA;border:2px solid #E84525;border-radius:14px;padding:24px 20px;margin:20px 0;display:inline-block;">
              <span style="font-size:38px;font-weight:800;letter-spacing:10px;color:#E84525;">${code}</span>
            </div>
            <p style="color:#374151;font-size:14px;margin:0 0 6px;">Ushbu kodni ilovaga kiriting.</p>
            <p style="color:#9CA3AF;font-size:12px;margin:0;">Kod <strong>3 daqiqa</strong> amal qiladi.</p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#F9FAFB;padding:18px 32px;text-align:center;border-top:1px solid #E5E7EB;">
            <p style="color:#9CA3AF;font-size:11px;margin:0;">
              Agar siz bu kodni so'ramagan bo'lsangiz, ushbu xatni e'tiborsiz qoldiring.<br>
              © 2026 RoadHelp
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

/**
 * Gmail orqali OTP kodi yuborish.
 * Dev rejimda konsolga chiqariladi, haqiqiy email yuborilmaydi.
 */
async function sendEmail(to, code) {
  if (config.env === "development") {
    console.log(`\n[DEV EMAIL] -> ${to}\n  Kod: ${code}\n`);
    return { dev: true };
  }

  await getTransporter().sendMail({
    from: `"RoadHelp" <${config.gmail.user}>`,
    to,
    subject: `${code} — RoadHelp tasdiqlash kodi`,
    html: buildHtml(code),
  });
}

module.exports = { sendEmail };
