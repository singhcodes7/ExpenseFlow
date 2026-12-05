import { BrevoClient } from "@getbrevo/brevo";

const brevo = new BrevoClient({
    apiKey: process.env.BREVO_API_KEY || "dummy_key_for_ci",
});

const FRONTEND_URL = (process.env.FRONTEND_URL ?? "http://localhost:5173").replace(/\/$/, "");
const API_URL = (process.env.API_URL ?? "http://localhost:5000").replace(/\/$/, "");

const SENDER_EMAIL = process.env.EMAIL_FROM;
const SENDER_NAME = "ExpenseFlow";

if (!SENDER_EMAIL && process.env.NODE_ENV === "production") {
    console.warn("EMAIL_FROM is not set; emails cannot be sent.");
}

function layout(heading: string, body: string): string {
    return `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 24px; color: #111827;">
            <h2 style="margin: 0 0 16px;">${heading}</h2>
            ${body}
            <p style="color: #6b7280; font-size: 12px; margin-top: 24px;">
                ExpenseFlow. If you didn't request this, you can ignore this email.
            </p>
        </div>`;
}

function button(url: string, label: string): string {
    return `
        <p>
            <a href="${url}" style="display: inline-block; background: #22c55e; color: #ffffff; padding: 12px 20px; border-radius: 8px; text-decoration: none; font-weight: bold;">${label}</a>
        </p>
        <p style="color: #6b7280; font-size: 12px;">Or copy this link into your browser:<br>${url}</p>`;
}

async function sendEmail(options: {
    to: string;
    subject: string;
    html: string;
    text: string;
}): Promise<boolean> {
    if (!SENDER_EMAIL) {
        console.error("EMAIL_FROM is not set; cannot send email.");
        return false;
    }
    try {
        await brevo.transactionalEmails.sendTransacEmail({
            sender: { email: SENDER_EMAIL, name: SENDER_NAME },
            to: [{ email: options.to }],
            subject: options.subject,
            htmlContent: options.html,
            textContent: options.text,
        });
        return true;
    } catch (error) {
        console.error(`Failed to send "${options.subject}" email:`, error);
        return false;
    }
}

export async function sendVerificationEmail(
    email: string,
    verificationToken: string
): Promise<boolean> {
    const url = `${API_URL}/verify-email?token=${encodeURIComponent(verificationToken)}`;
    return sendEmail({
        to: email,
        subject: "Verify your email address",
        html: layout(
            "Verify your email",
            `<p>Click the button below to verify your email address.</p>
             ${button(url, "Verify email")}
             <p>This link expires in 15 minutes.</p>`
        ),
        text: `Verify your email: ${url}\n\nThis link expires in 15 minutes.`,
    });
}

export async function sendOtpEmail(
    email: string,
    otp: string,
    purpose: "registration" | "login"
): Promise<boolean> {
    const isRegistration = purpose === "registration";
    const subject = isRegistration
        ? "Verify your ExpenseFlow account"
        : "Your ExpenseFlow login code";
    const heading = isRegistration
        ? "Verify your email address"
        : "Your login verification code";

    return sendEmail({
        to: email,
        subject,
        html: layout(
            heading,
            `<p>Use the following code to continue:</p>
             <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; padding: 16px 0;">${otp}</div>
             <p>This code expires in 5 minutes.</p>`
        ),
        text: `${heading}\n\nYour code: ${otp}\n\nThis code expires in 5 minutes.`,
    });
}

export async function sendPasswordResetEmail(
    email: string,
    resetToken: string
): Promise<boolean> {
    const url = `${FRONTEND_URL}/reset-password?token=${encodeURIComponent(resetToken)}`;
    return sendEmail({
        to: email,
        subject: "Reset your password",
        html: layout(
            "Reset your password",
            `<p>You requested a password reset.</p>
             ${button(url, "Reset password")}
             <p>This link expires in 15 minutes.</p>`
        ),
        text: `Reset your password: ${url}\n\nThis link expires in 15 minutes.`,
    });
}