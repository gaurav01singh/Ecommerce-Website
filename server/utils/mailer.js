import nodemailer from "nodemailer";

const hasSmtp = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

export const sendOtpEmail = async (toEmail, name, otpCode) => {
  if (!hasSmtp()) {
    console.log(`[DEV OTP] Email to ${toEmail} (${name}): Your verification code is ${otpCode}`);
    return;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: toEmail,
    subject: "Your Shopy Verification Code",
    html: `<div style="font-family:sans-serif;padding:24px;">
      <h2>Verify your email</h2>
      <p>Hi ${name},</p>
      <p>Your 6-digit verification code is:</p>
      <p style="font-size:28px;font-weight:bold;letter-spacing:4px;color:#E11D48;">${otpCode}</p>
      <p>This code expires in 10 minutes.</p>
    </div>`,
  });
};
