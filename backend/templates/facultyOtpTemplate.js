module.exports = function facultyOtpTemplate(code, heading = 'Password Reset Verification') {
  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Your OTP Code</title>
    <style>
      body { margin:0; padding:0; background:#f6f9fc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Helvetica Neue', Arial, 'Noto Sans', 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol'; }
      .container { max-width:600px; margin:0 auto; background:#ffffff; border-radius:14px; box-shadow:0 10px 30px rgba(0,0,0,0.08); overflow:hidden; }
      .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding:28px; color:#ffffff; text-align:center; }
      .header h1 { margin:0; font-size:22px; font-weight:800; letter-spacing:0.3px; }
      .content { padding:28px; color:#333333; }
      .content h2 { margin:0 0 8px; font-size:20px; font-weight:700; }
      .content p { margin:0 0 16px; line-height:1.6; font-size:14px; color:#4a4a4a; }
      .otp-box { margin:18px 0 22px; background:#eef2ff; border:2px dashed #c7d2fe; border-radius:12px; text-align:center; padding:18px; }
      .otp-container { display:flex; justify-content:center; gap:8px; }
      .otp-digit { width:48px; height:56px; display:inline-flex; align-items:center; justify-content:center; font-size:28px; font-weight:800; color:#667eea; background:#ffffff; border:2px solid #667eea; border-radius:10px; }
      .footer { padding:18px 28px 28px; color:#8a8a8a; font-size:12px; text-align:center; }
      .note { background:#fff9e6; border:1px solid #ffe29a; border-radius:10px; padding:12px; color:#7a6900; font-size:12px; }
      .small { font-size:12px; color:#666; }
      .logo { height:42px; width:auto; display:inline-block; margin-bottom:8px; }
      @media (prefers-color-scheme: dark) {
        body { background:#0b0f14; }
        .container { background:#0f1720; box-shadow: none; }
        .content { color:#e5e7eb; }
        .content p { color:#cbd5e1; }
        .otp-box { background:#0f1720; border-color:#3730a3; }
        .otp-digit { color:#a5b4fc; background:#0f1720; border-color:#a5b4fc; }
        .footer { color:#94a3b8; }
        .note { background:#1f2937; border-color:#374151; color:#eab308; }
      }
    </style>
  </head>
  <body>
    <div style="padding:24px;">
      <div class="container">
        <div class="header">
          <img class="logo" src="https://res.cloudinary.com/dy4x4ayqq/image/upload/v1754545013/logo_b8qgq8.png" alt="Internship Portal Logo" />
          <h1>${heading}</h1>
        </div>
        <div class="content">
          <h2>Your One-Time Password (OTP)</h2>
          <p>Use the OTP below to verify your identity and continue resetting your password.</p>
          <div class="otp-box">
            <div class="otp-container">
              ${code.split('').map(digit => `<div class="otp-digit">${digit}</div>`).join('')}
            </div>
          </div>
          <p class="small">This OTP will expire in <strong>10 minutes</strong>. Do not share it with anyone.</p>
          <div class="note">
            If you did not request this, you can safely ignore this email. Your account will remain secure.
          </div>
        </div>
        <div class="footer">
          <div>© ${new Date().getFullYear()} Internship Portal</div>
        </div>
      </div>
    </div>
  </body>
  </html>
  `;
}
