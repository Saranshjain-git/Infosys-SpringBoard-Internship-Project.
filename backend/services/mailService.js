const { sendMail } = require('../config/mail');

const sendOTPEmail = async (email, name, otp) => {
  const subject = 'Verify your PolicyGPT Account';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid rgba(47,111,94,0.15); border-radius: 10px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h2 style="color: #2F6F5E; margin: 0;">PolicyGPT AI</h2>
        <span style="font-size: 10px; color: #6B8C82; font-weight: bold; letter-spacing: 1px; text-transform: uppercase;">Gov Policy Intelligence</span>
      </div>
      <p>Hello <strong>${name}</strong>,</p>
      <p>Thank you for registering on PolicyGPT. Use the following One-Time Password (OTP) to verify your email address and activate your account. This OTP is valid for <strong>10 minutes</strong>:</p>
      <div style="font-size: 28px; font-weight: bold; text-align: center; margin: 25px auto; padding: 12px; background-color: #F4F7F5; border: 1px dashed #2F6F5E; border-radius: 8px; color: #1C3530; letter-spacing: 8px; width: fit-content; padding-left: 20px;">
        ${otp}
      </div>
      <p style="color: #6B8C82; font-size: 13px;">If you did not register for an account, you can safely ignore this email.</p>
      <hr style="border: 0; border-top: 1px solid rgba(47,111,94,0.1); margin: 20px 0;" />
      <p style="font-size: 12px; color: #A0B4AE; text-align: center;">Secured by Government of India Security Standards • MeitY Compliant</p>
    </div>
  `;
  return await sendMail({ email, subject, html });
};

const sendResetPasswordEmail = async (email, name, resetUrl) => {
  const subject = 'Reset your PolicyGPT Password';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid rgba(47,111,94,0.15); border-radius: 10px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h2 style="color: #2F6F5E; margin: 0;">PolicyGPT AI</h2>
        <span style="font-size: 10px; color: #6B8C82; font-weight: bold; letter-spacing: 1px; text-transform: uppercase;">Gov Policy Intelligence</span>
      </div>
      <p>Hello <strong>${name}</strong>,</p>
      <p>You requested a password reset for your PolicyGPT account. Click the button below to choose a new password. This link is valid for <strong>10 minutes</strong>:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${resetUrl}" style="background-color: #2F6F5E; color: white; padding: 12px 28px; text-decoration: none; font-weight: bold; border-radius: 8px; display: inline-block;">Reset Password</a>
      </div>
      <p>If the button above does not work, copy and paste this URL into your browser:</p>
      <p style="word-break: break-all; background-color: #F4F7F5; padding: 10px; border-radius: 5px; font-size: 13px;"><a href="${resetUrl}" style="color: #2F6F5E;">${resetUrl}</a></p>
      <p style="color: #6B8C82; font-size: 13px;">If you did not request a password reset, please secure your account immediately.</p>
      <hr style="border: 0; border-top: 1px solid rgba(47,111,94,0.1); margin: 20px 0;" />
      <p style="font-size: 12px; color: #A0B4AE; text-align: center;">Secured by Government of India Security Standards • MeitY Compliant</p>
    </div>
  `;
  return await sendMail({ email, subject, html });
};

const sendNotificationEmail = async (email, name, title, message) => {
  const subject = `PolicyGPT Alert: ${title}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid rgba(47,111,94,0.15); border-radius: 10px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h2 style="color: #2F6F5E; margin: 0;">PolicyGPT AI</h2>
        <span style="font-size: 10px; color: #6B8C82; font-weight: bold; letter-spacing: 1px; text-transform: uppercase;">Notification Alert</span>
      </div>
      <p>Hello <strong>${name}</strong>,</p>
      <h3 style="color: #1C3530; margin-top: 20px;">${title}</h3>
      <p style="line-height: 1.6; color: #1C3530;">${message}</p>
      <p>Please log in to your dashboard to review full details or track your active application status.</p>
      <hr style="border: 0; border-top: 1px solid rgba(47,111,94,0.1); margin: 20px 0;" />
      <p style="font-size: 12px; color: #A0B4AE; text-align: center;">PolicyGPT Team • Government of India</p>
    </div>
  `;
  return await sendMail({ email, subject, html });
};

module.exports = {
  sendOTPEmail,
  sendResetPasswordEmail,
  sendNotificationEmail
};
