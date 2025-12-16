// templates/sendotp.js
const sendOTPTemplate = (name, otp) => {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Password Reset OTP</title>
        </head>
        <body style="margin: 0; padding: 0; background-color: #f4f7fa; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
            <div style="max-width: 650px; margin: 40px auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);">
                
                <!-- Header with Logo -->
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center;">
                    <img src="https://res.cloudinary.com/dy4x4ayqq/image/upload/v1754545013/logo_b8qgq8.png" 
                         alt="Logo" 
                         style="max-height: 80px; margin-bottom: 20px; border-radius: 8px;">
                    <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600; letter-spacing: -0.5px;">
                        Password Reset Request
                    </h1>
                    <p style="color: #e8f0fe; margin: 8px 0 0 0; font-size: 16px; opacity: 0.9;">
                        Summer Internship Program - Admin Portal
                    </p>
                </div>

                <!-- Main Content -->
                <div style="padding: 40px 30px;">
                    <div style="background-color: #f8fafc; border-left: 4px solid #667eea; padding: 25px; border-radius: 8px; margin-bottom: 30px;">
                        <h2 style="color: #1a202c; margin: 0 0 15px 0; font-size: 20px; font-weight: 600;">
                            Hello ${name},
                        </h2>
                        <p style="color: #4a5568; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                            We received a request to reset your admin account password. For your security, please use the verification code below to proceed with the password reset process.
                        </p>
                    </div>

                    <!-- OTP Display -->
                    <div style="text-align: center; margin: 35px 0;">
                        <p style="color: #4a5568; font-size: 14px; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 1px; font-weight: 500;">
                            Your Verification Code
                        </p>
                        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                                    color: #ffffff; 
                                    font-size: 32px; 
                                    font-weight: 700; 
                                    padding: 20px 40px; 
                                    border-radius: 12px; 
                                    display: inline-block; 
                                    letter-spacing: 8px; 
                                    box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3);
                                    font-family: 'Courier New', monospace;">
                            ${otp}
                        </div>
                    </div>

                    <!-- Security Notice -->
                    <div style="background-color: #fff5f5; border: 1px solid #fed7d7; border-radius: 8px; padding: 20px; margin: 30px 0;">
                        <div style="display: flex; align-items: center; margin-bottom: 10px;">
                            <div style="width: 20px; height: 20px; background-color: #e53e3e; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; margin-right: 10px;">
                                <span style="color: white; font-size: 12px; font-weight: bold;">!</span>
                            </div>
                            <h3 style="color: #c53030; margin: 0; font-size: 16px; font-weight: 600;">Security Notice</h3>
                        </div>
                        <p style="color: #742a2a; font-size: 14px; line-height: 1.5; margin: 0;">
                            This verification code will expire in <strong>10 minutes</strong> for your security. Do not share this code with anyone.
                        </p>
                    </div>

                    <!-- Instructions -->
                    <div style="background-color: #f0fff4; border: 1px solid #c6f6d5; border-radius: 8px; padding: 20px; margin: 20px 0;">
                        <h3 style="color: #276749; margin: 0 0 10px 0; font-size: 16px; font-weight: 600;">Next Steps:</h3>
                        <ol style="color: #2d3748; font-size: 14px; line-height: 1.6; margin: 0; padding-left: 20px;">
                            <li>Return to the password reset page</li>
                            <li>Enter the verification code above</li>
                            <li>Create your new secure password</li>
                        </ol>
                    </div>
                </div>

                <!-- Footer -->
                <div style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 30px; text-align: center;">
                    <p style="color: #718096; font-size: 13px; margin: 0 0 10px 0; line-height: 1.5;">
                        If you didn't request this password reset, please ignore this email or contact our support team if you have concerns.
                    </p>
                    <p style="color: #a0aec0; font-size: 12px; margin: 0;">
                        This is an automated message from Summer Internship Program. Please do not reply to this email.
                    </p>
                    
                    <!-- Divider -->
                    <div style="height: 1px; background-color: #e2e8f0; margin: 20px auto; width: 100px;"></div>
                    
                    <p style="color: #a0aec0; font-size: 11px; margin: 0;">
                        © ${new Date().getFullYear()} Summer Internship Program. All rights reserved.
                    </p>
                </div>
            </div>

            <!-- Email Client Compatibility -->
            <div style="text-align: center; padding: 20px;">
                <p style="color: #a0aec0; font-size: 11px; margin: 0;">
                    If you're having trouble viewing this email, please check your email client settings.
                </p>
            </div>
        </body>
        </html>
    `;
};

module.exports = sendOTPTemplate;