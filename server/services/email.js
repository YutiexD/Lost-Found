const nodemailer = require('nodemailer');

let transporter = null;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS,
      },
    });
  }
  return transporter;
}

async function sendMatchFoundEmail(toEmail, userName, itemTitle, confidence) {
  try {
    const mailOptions = {
      from: `"Lost & Found" <${process.env.GMAIL_USER}>`,
      to: toEmail,
      subject: '🔍 Potential Match Found!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #6366f1;">🔍 Match Found!</h2>
          <p>Hi <strong>${userName}</strong>,</p>
          <p>We found a potential match for <strong>"${itemTitle}"</strong> with a 
             <strong>${confidence}%</strong> confidence score.</p>
          <p>Please log in to your dashboard to review the match and confirm or reject it.</p>
          <a href="http://localhost:5173/dashboard" 
             style="display: inline-block; background: #6366f1; color: white; 
                    padding: 12px 24px; border-radius: 8px; text-decoration: none; 
                    margin-top: 16px;">
            View Match
          </a>
          <p style="color: #888; margin-top: 24px; font-size: 12px;">
            — Lost & Found Platform
          </p>
        </div>
      `,
    };

    await getTransporter().sendMail(mailOptions);
    console.log(`📧 Match email sent to ${toEmail}`);
  } catch (error) {
    console.error('Email send error:', error.message);
  }
}

async function sendMatchConfirmedEmail(toEmail, userName, itemTitle) {
  try {
    const mailOptions = {
      from: `"Lost & Found" <${process.env.GMAIL_USER}>`,
      to: toEmail,
      subject: '✅ Match Confirmed!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #10b981;">✅ Match Confirmed!</h2>
          <p>Hi <strong>${userName}</strong>,</p>
          <p>The match for <strong>"${itemTitle}"</strong> has been confirmed!</p>
          <p>Please coordinate through the platform to arrange the return of the item.</p>
          <a href="http://localhost:5173/dashboard" 
             style="display: inline-block; background: #10b981; color: white; 
                    padding: 12px 24px; border-radius: 8px; text-decoration: none; 
                    margin-top: 16px;">
            Go to Dashboard
          </a>
          <p style="color: #888; margin-top: 24px; font-size: 12px;">
            — Lost & Found Platform
          </p>
        </div>
      `,
    };

    await getTransporter().sendMail(mailOptions);
    console.log(`📧 Confirmation email sent to ${toEmail}`);
  } catch (error) {
    console.error('Email send error:', error.message);
  }
}

async function sendRewardReleasedEmail(toEmail, userName, amount, txHash) {
  try {
    const mailOptions = {
      from: `"Lost & Found" <${process.env.GMAIL_USER}>`,
      to: toEmail,
      subject: '🎉 Reward Released!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #f59e0b;">🎉 Reward Released!</h2>
          <p>Hi <strong>${userName}</strong>,</p>
          <p>A reward of <strong>${amount} MATIC</strong> has been released to your wallet!</p>
          <p>Transaction Hash: <code style="background: #f3f4f6; padding: 4px 8px; 
             border-radius: 4px; font-size: 12px;">${txHash}</code></p>
          <a href="https://amoy.polygonscan.com/tx/${txHash}" 
             style="display: inline-block; background: #f59e0b; color: white; 
                    padding: 12px 24px; border-radius: 8px; text-decoration: none; 
                    margin-top: 16px;">
            View on PolygonScan
          </a>
          <p style="color: #888; margin-top: 24px; font-size: 12px;">
            — Lost & Found Platform
          </p>
        </div>
      `,
    };

    await getTransporter().sendMail(mailOptions);
    console.log(`📧 Reward email sent to ${toEmail}`);
  } catch (error) {
    console.error('Email send error:', error.message);
  }
}

async function sendPasswordResetEmail(toEmail, userName, resetToken) {
  try {
    const resetUrl = `http://localhost:5173/reset-password/${resetToken}`;
    const mailOptions = {
      from: `"Lost & Found" <${process.env.GMAIL_USER}>`,
      to: toEmail,
      subject: '🔑 Password Reset Request',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #6366f1;">🔑 Password Reset</h2>
          <p>Hi <strong>${userName}</strong>,</p>
          <p>We received a request to reset your password. Click the button below to set a new password.</p>
          <p style="color: #f59e0b; font-size: 13px;">⚠️ This link expires in 1 hour.</p>
          <a href="${resetUrl}" 
             style="display: inline-block; background: #6366f1; color: white; 
                    padding: 12px 24px; border-radius: 8px; text-decoration: none; 
                    margin-top: 16px;">
            Reset Password
          </a>
          <p style="color: #888; margin-top: 24px; font-size: 12px;">
            If you didn't request this, you can safely ignore this email.
          </p>
          <p style="color: #888; font-size: 12px;">
            — Lost & Found Platform
          </p>
        </div>
      `,
    };

    await getTransporter().sendMail(mailOptions);
    console.log(`📧 Password reset email sent to ${toEmail}`);
  } catch (error) {
    console.error('Email send error:', error.message);
    throw error;
  }
}

module.exports = { sendMatchFoundEmail, sendMatchConfirmedEmail, sendRewardReleasedEmail, sendPasswordResetEmail };
