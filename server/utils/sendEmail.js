import { Resend } from 'resend';

let resendClient;

const getResend = () => {
  if (!resendClient) {
    resendClient = new Resend(process.env.RESEND_API_KEY);
  }
  return resendClient;
};

export const sendVerificationEmail = async (toEmail, token) => {
  const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${token}`;

  await getResend().emails.send({
    from: 'InterviewSaathi AI <onboarding@resend.dev>',
    to: toEmail,
    subject: 'Verify your InterviewSaathi AI account',
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #1a1a1a;">Welcome to InterviewSaathi AI</h2>
        <p style="color: #444;">Click the button below to verify your email and activate your account.</p>
        <a href="${verifyUrl}" style="display: inline-block; background: #8B5CF6; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 16px 0;">
          Verify Email
        </a>
        <p style="color: #888; font-size: 13px;">This link expires in 24 hours. If you didn't sign up, you can ignore this email.</p>
      </div>
    `,
  });
};