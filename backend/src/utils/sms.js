const axios = require("axios");
const config = require("../config");

const ESKIZ_BASE = "https://notify.eskiz.uz/api";

let cachedToken = null;
let tokenExpiry = 0;

async function getToken() {
  if (cachedToken && Date.now() < tokenExpiry) return cachedToken;
  const { data } = await axios.post(`${ESKIZ_BASE}/auth/login`, {
    email: config.eskiz.email,
    password: config.eskiz.password,
  });
  cachedToken = data.data.token;
  tokenExpiry = Date.now() + 1000 * 60 * 60 * 24 * 25; // ~25 kun
  return cachedToken;
}

/**
 * SMS yuborish (Eskiz.uz).
 * Dev rejimda hech narsa yuborilmaydi — konsolga chiqariladi.
 */
async function sendSms(phone, message) {
  if (config.env === "development") {
    console.log(`\n[DEV SMS] -> ${phone}\n${message}\n`);
    return { dev: true };
  }
  const token = await getToken();
  const { data } = await axios.post(
    `${ESKIZ_BASE}/message/sms/send`,
    {
      mobile_phone: phone.replace(/\D/g, ""),
      message,
      from: config.eskiz.from,
    },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return data;
}

module.exports = { sendSms };
