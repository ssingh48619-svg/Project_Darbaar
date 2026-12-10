import nodemailer, { Transporter } from "nodemailer";

export function escapeHtml(input: string | undefined | null): string {
  if (!input) return "";
  return String(input)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getTransporter(): Transporter | null {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT) || 465,
    secure: process.env.SMTP_SECURE !== "false",
    auth: {
      user,
      pass,
    },
    tls: {
      rejectUnauthorized: true,
    },
  });
}

function getDirectorateEmail(): string | null {
  const email = (process.env.DIRECTORATE_EMAIL || process.env.SMTP_USER)?.trim();
  return email || null;
}

export const emailService = {
  isConfigured(): boolean {
    return Boolean(process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim());
  },

  async notifyNewEnquiry(data: {
    fullName: string;
    email: string;
    phone?: string;
    assetTitle?: string;
    preferredSalon?: string;
    inquiryType?: string;
    message?: string;
    referenceNumber?: string;
  }): Promise<boolean> {
    const transporter = getTransporter();
    const directorate = getDirectorateEmail();
    if (!transporter || !directorate) {
      console.warn("[DARBAAR Email] SMTP not configured; enquiry alert skipped.");
      return false;
    }

    const safeName = escapeHtml(data.fullName);
    const safeEmail = escapeHtml(data.email);
    const safePhone = escapeHtml(data.phone || "Not provided");
    const safeAsset = escapeHtml(data.assetTitle || "General Advisory Inquiry");
    const safeType = escapeHtml(data.inquiryType || "Acquisition");
    const safeSalon = escapeHtml(data.preferredSalon || "Not specified");
    const safeMessage = escapeHtml(data.message || "No additional notes provided.");
    const safeRef = escapeHtml(data.referenceNumber || "N/A");

    const subject = `[DARBAAR INQUIRY] Ref #${safeRef} — ${safeName}`;
    const html = `
      <div style="font-family: Georgia, serif; background-color: #F7F5F0; padding: 30px; color: #111111;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border: 1px solid #E5E5EA; padding: 30px;">
          <div style="border-bottom: 2px solid #263A31; padding-bottom: 15px; margin-bottom: 20px; text-align: center;">
            <h1 style="letter-spacing: 0.25em; font-size: 24px; margin: 0; color: #111111; text-transform: uppercase;">DARBAAR</h1>
            <p style="letter-spacing: 0.2em; font-size: 10px; color: #745B2D; margin: 5px 0 0 0; text-transform: uppercase;">Where Heritage Meets Rarity • Advisory Desk Notification</p>
          </div>
          <p style="font-size: 12px; color: #555555;">Reference: <strong>#${safeRef}</strong></p>
          <table style="width: 100%; font-size: 13px; line-height: 1.8; border-collapse: collapse;">
            <tr><td style="color: #686868; width: 35%;">Client Name:</td><td><strong>${safeName}</strong></td></tr>
            <tr><td style="color: #686868;">Contact Email:</td><td>${safeEmail}</td></tr>
            <tr><td style="color: #686868;">Phone:</td><td>${safePhone}</td></tr>
            <tr><td style="color: #686868;">Subject / Asset:</td><td><strong>${safeAsset}</strong></td></tr>
            <tr><td style="color: #686868;">Inquiry Type:</td><td>${safeType}</td></tr>
            <tr><td style="color: #686868;">Preferred City:</td><td>${safeSalon} (Planned / By Appointment)</td></tr>
          </table>
          <div style="margin-top: 20px; padding: 15px; background-color: #F7F5F0; border-left: 3px solid #A68A55; font-size: 13px;">
            ${safeMessage}
          </div>
          <p style="margin-top: 20px; font-size: 11px; color: #686868; border-top: 1px solid #E5E5EA; padding-top: 12px;">
            DARBAAR acts as an advisory intermediary. Settlement may be coordinated through independently selected and appropriately licensed third-party providers, subject to their terms, availability, and applicable regulations.
          </p>
        </div>
      </div>
    `;

    try {
      await transporter.sendMail({
        from: `"DARBAAR Private Advisory" <${process.env.SMTP_USER}>`,
        to: directorate,
        subject,
        html,
      });
      return true;
    } catch (err: any) {
      console.warn(`[DARBAAR Email] Advisory alert failed: ${err.message}`);
      return false;
    }
  },

  async sendCustomerEnquiryConfirmation(data: {
    fullName: string;
    email: string;
    assetTitle?: string;
    referenceNumber?: string;
    preferredSalon?: string;
  }): Promise<boolean> {
    const transporter = getTransporter();
    if (!transporter) {
      return false;
    }

    const safeName = escapeHtml(data.fullName);
    const safeAsset = escapeHtml(data.assetTitle || "Private Advisory Inquiry");
    const safeRef = escapeHtml(data.referenceNumber || "INQ");
    const safeSalon = escapeHtml(data.preferredSalon || "Not specified");

    const subject = `[DARBAAR] Inquiry Confirmation — Ref #${safeRef}`;
    const html = `
      <div style="font-family: Georgia, serif; background-color: #F7F5F0; padding: 35px 20px; color: #111111;">
        <div style="max-width: 580px; margin: 0 auto; background-color: #FFFFFF; border: 1px solid #E5E5EA; padding: 35px;">
          <div style="border-bottom: 2px solid #263A31; padding-bottom: 20px; margin-bottom: 25px; text-align: center;">
            <h1 style="letter-spacing: 0.3em; font-size: 26px; margin: 0; color: #111111; text-transform: uppercase;">DARBAAR</h1>
            <p style="letter-spacing: 0.25em; font-size: 10px; color: #745B2D; margin: 6px 0 0 0; text-transform: uppercase;">Where Heritage Meets Rarity</p>
          </div>
          <div style="font-size: 14px; line-height: 1.8; color: #333333;">
            <p>Dear <strong>${safeName}</strong>,</p>
            <p style="color: #555555;">
              Thank you for contacting DARBAAR. Your inquiry regarding <strong>${safeAsset}</strong> has been logged with our advisory desk.
            </p>
            <div style="text-align: center; margin: 25px 0; padding: 15px; background-color: #F7F5F0; border: 1px solid #E5E5EA;">
              <span style="display: block; font-size: 10px; text-transform: uppercase; letter-spacing: 0.25em; color: #686868; margin-bottom: 6px;">Reference ID</span>
              <div style="font-size: 20px; font-weight: bold; color: #263A31; letter-spacing: 0.2em; font-family: monospace;">
                #${safeRef}
              </div>
            </div>
            <p style="font-size: 13px; color: #555555;">
              Preferred city noted: <strong>${safeSalon}</strong> (in-person viewings in listed markets are planned expansion regions and partner-coordinated strictly by prior confirmation).
            </p>
            <div style="margin-top: 22px; padding-top: 16px; border-top: 1px solid #E5E5EA; font-size: 11px; color: #686868; line-height: 1.6;">
              <p style="margin: 0 0 8px 0;">
                <strong>Scope &amp; Third-Party Disclosure:</strong> Logging an inquiry does not represent asset authentication, custody, or guaranteed transaction completion. Where independent expert assessment is arranged, it is conducted by external specialists.
              </p>
              <p style="margin: 0 0 8px 0;">
                Settlement may be coordinated through independently selected and appropriately licensed third-party providers, subject to their terms, availability, and applicable regulations.
              </p>
              <p style="margin: 0;">
                Support Contact: <a href="mailto:darbaar3001@gmail.com" style="color: #263A31;">darbaar3001@gmail.com</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    `;

    try {
      await transporter.sendMail({
        from: `"DARBAAR Private Advisory" <${process.env.SMTP_USER}>`,
        to: data.email,
        subject,
        html,
      });
      return true;
    } catch (err: any) {
      console.warn(`[DARBAAR Email] Customer confirmation failed: ${err.message}`);
      return false;
    }
  },

  async notifyNewAdvisoryMandate(data: {
    fullName: string;
    email: string;
    phone?: string;
    serviceType?: string;
    preferredSalon?: string;
    description?: string;
  }): Promise<boolean> {
    const transporter = getTransporter();
    const directorate = getDirectorateEmail();
    if (!transporter || !directorate) return false;

    const safeName = escapeHtml(data.fullName);
    const safeEmail = escapeHtml(data.email);
    const safePhone = escapeHtml(data.phone || "Not provided");
    const safeService = escapeHtml(data.serviceType || "Private Advisory");
    const safeSalon = escapeHtml(data.preferredSalon || "Not specified");
    const safeDesc = escapeHtml(data.description || "No additional specifications.");

    const subject = `[DARBAAR ADVISORY] New Mandate from ${safeName}`;
    const html = `
      <div style="font-family: Georgia, serif; background-color: #F7F5F0; padding: 30px; color: #111111;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border: 1px solid #E5E5EA; padding: 30px;">
          <div style="border-bottom: 2px solid #263A31; padding-bottom: 15px; margin-bottom: 20px; text-align: center;">
            <h1 style="letter-spacing: 0.25em; font-size: 22px; margin: 0; color: #111111; text-transform: uppercase;">DARBAAR</h1>
            <p style="letter-spacing: 0.2em; font-size: 10px; color: #745B2D; margin: 5px 0 0 0; text-transform: uppercase;">Where Heritage Meets Rarity • New Advisory Request</p>
          </div>
          <p><strong>Client:</strong> ${safeName} (${safeEmail} / ${safePhone})</p>
          <p><strong>Service:</strong> ${safeService} • <strong>Preferred City:</strong> ${safeSalon} (Planned / By Appointment)</p>
          <div style="margin-top: 15px; padding: 14px; background-color: #F7F5F0; border-left: 3px solid #A68A55;">
            ${safeDesc}
          </div>
          <p style="margin-top: 18px; font-size: 11px; color: #686868; border-top: 1px solid #E5E5EA; padding-top: 12px;">
            Settlement may be coordinated through independently selected and appropriately licensed third-party providers, subject to their terms, availability, and applicable regulations.
          </p>
        </div>
      </div>
    `;

    try {
      await transporter.sendMail({
        from: `"DARBAAR Private Advisory" <${process.env.SMTP_USER}>`,
        to: directorate,
        subject,
        html,
      });
      return true;
    } catch (err: any) {
      console.warn(`[DARBAAR Email] Advisory alert failed: ${err.message}`);
      return false;
    }
  },

  async sendRegistrationOtp(data: {
    email: string;
    fullName: string;
    otp: string;
  }): Promise<boolean> {
    const transporter = getTransporter();
    if (!transporter) {
      console.warn("[DARBAAR Email] SMTP not configured; OTP email skipped.");
      return false;
    }

    const safeName = escapeHtml(data.fullName);
    const safeOtp = escapeHtml(data.otp);
    const subject = `[DARBAAR] Your Email Verification Code`;
    const html = `
      <div style="font-family: Georgia, serif; background-color: #F7F5F0; padding: 35px 20px; color: #111111;">
        <div style="max-width: 580px; margin: 0 auto; background-color: #FFFFFF; border: 1px solid #E5E5EA; padding: 35px;">
          <div style="border-bottom: 2px solid #263A31; padding-bottom: 20px; margin-bottom: 25px; text-align: center;">
            <h1 style="letter-spacing: 0.3em; font-size: 26px; margin: 0; color: #111111; text-transform: uppercase;">DARBAAR</h1>
            <p style="letter-spacing: 0.25em; font-size: 10px; color: #745B2D; margin: 6px 0 0 0; text-transform: uppercase;">Where Heritage Meets Rarity</p>
          </div>
          <div style="font-size: 14px; line-height: 1.8; color: #333333;">
            <p>Dear <strong>${safeName}</strong>,</p>
            <p style="color: #555555;">
              Use the verification code below to verify your email address for DARBAAR:
            </p>
            <div style="text-align: center; margin: 30px 0; padding: 20px; background-color: #F7F5F0; border: 1px solid #E5E5EA;">
              <span style="display: block; font-size: 10px; text-transform: uppercase; letter-spacing: 0.25em; color: #686868; margin-bottom: 10px;">One-Time Security Code</span>
              <div style="display: inline-block; background-color: #263A31; color: #C4AC79; font-size: 32px; font-weight: bold; letter-spacing: 0.35em; padding: 14px 28px; border: 1px solid #A68A55; font-family: monospace;">
                ${safeOtp}
              </div>
              <span style="display: block; font-size: 11px; color: #888888; margin-top: 12px;">Valid for 10 minutes • Never share this code</span>
            </div>
            <p style="font-size: 11px; color: #686868; border-top: 1px solid #E5E5EA; padding-top: 12px;">
              Support Contact: <a href="mailto:darbaar3001@gmail.com" style="color: #263A31;">darbaar3001@gmail.com</a>
            </p>
          </div>
        </div>
      </div>
    `;

    try {
      await transporter.sendMail({
        from: `"DARBAAR Private Advisory" <${process.env.SMTP_USER}>`,
        to: data.email,
        subject,
        html,
      });
      return true;
    } catch (err: any) {
      console.error("[DARBAAR OTP Dispatch Error]:", err.message);
      return false;
    }
  },

  async sendPasswordResetEmail(data: {
    email: string;
    fullName: string;
    resetUrl: string;
  }): Promise<boolean> {
    const transporter = getTransporter();
    if (!transporter) {
      console.warn("[DARBAAR Email] SMTP not configured; password reset email skipped.");
      return false;
    }

    const safeName = escapeHtml(data.fullName);
    const safeUrl = escapeHtml(data.resetUrl);
    const subject = `[DARBAAR] Password Reset Instructions`;
    const html = `
      <div style="font-family: Georgia, serif; background-color: #F7F5F0; padding: 35px 20px; color: #111111;">
        <div style="max-width: 580px; margin: 0 auto; background-color: #FFFFFF; border: 1px solid #E5E5EA; padding: 35px;">
          <div style="border-bottom: 2px solid #263A31; padding-bottom: 20px; margin-bottom: 25px; text-align: center;">
            <h1 style="letter-spacing: 0.3em; font-size: 26px; margin: 0; color: #111111; text-transform: uppercase;">DARBAAR</h1>
            <p style="letter-spacing: 0.25em; font-size: 10px; color: #745B2D; margin: 6px 0 0 0; text-transform: uppercase;">Where Heritage Meets Rarity</p>
          </div>
          <div style="font-size: 14px; line-height: 1.8; color: #333333;">
            <p>Dear <strong>${safeName}</strong>,</p>
            <p style="color: #555555;">
              We received a request to reset the password for your DARBAAR account. Use the single-use link below within 15 minutes:
            </p>
            <div style="text-align: center; margin: 28px 0;">
              <a href="${safeUrl}" style="display: inline-block; padding: 14px 28px; background-color: #263A31; color: #F7F5F0; text-decoration: none; font-size: 12px; letter-spacing: 0.2em; text-transform: uppercase;">
                Reset Password
              </a>
            </div>
            <p style="font-size: 12px; color: #777777;">
              If you did not request a password reset, you can safely ignore this message. Support: <a href="mailto:darbaar3001@gmail.com" style="color: #263A31;">darbaar3001@gmail.com</a>
            </p>
          </div>
        </div>
      </div>
    `;

    try {
      await transporter.sendMail({
        from: `"DARBAAR Private Advisory" <${process.env.SMTP_USER}>`,
        to: data.email,
        subject,
        html,
      });
      return true;
    } catch (err: any) {
      console.error("[DARBAAR Password Reset Email Error]:", err.message);
      return false;
    }
  },
};
