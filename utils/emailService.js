const nodemailer = require("nodemailer");

const createTransporter = () => {
  if (!process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      jsonTransport: true,
    });
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const sendEmail = async ({ to, subject, text, html }) => {
  const transporter = createTransporter();

  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM || "Study Express <noreply@example.com>",
    to,
    subject,
    text,
    html,
  });

  if (!process.env.SMTP_HOST) {
    console.log(info.message);
  }

  return info;
};

module.exports = {
  sendEmail,
};

