const studentThankYouTemplate = (studentName) => {
  return `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 650px; margin: 0 auto; padding: 0; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);">
      
      <!-- Header with Logo -->
      <div style="background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%); padding: 30px 20px; border-radius: 12px 12px 0 0;">
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 30px;">
          <img src="https://res.cloudinary.com/dy4x4ayqq/image/upload/v1754545013/logo_b8qgq8.png" alt="Organization Logo" style="max-height: 80px; flex-shrink: 0;">
          <div style="text-align: center; flex: 1; margin: 0 20px;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 600; letter-spacing: 0.5px;">Application Received Successfully</h1>
            <p style="color: #e2e8f0; margin: 8px 0 0 0; font-size: 16px;">Summer Internship Program ${new Date().getFullYear()}</p>
          </div>
          <div style="width: 80px; flex-shrink: 0;"></div>
        </div>
      </div>
      
      <!-- Main Content -->
      <div style="padding: 40px 30px;">
        
        <!-- Greeting -->
        <div style="margin-bottom: 30px;">
          <p style="font-size: 18px; color: #1f2937; margin: 0; font-weight: 500;">Dear ${studentName},</p>
        </div>
        
        <!-- Main Message -->
        <div style="background-color: #f8fafc; padding: 25px; border-radius: 10px; border-left: 4px solid #3b82f6; margin-bottom: 30px;">
          <p style="font-size: 16px; color: #374151; line-height: 1.7; margin: 0 0 20px 0;">
            We are pleased to confirm that your application for our Summer Internship Program has been successfully received and is now under review.
          </p>
          
          <p style="font-size: 16px; color: #374151; line-height: 1.7; margin: 0;">
            Our academic committee will carefully evaluate your credentials and align your profile with our distinguished faculty mentors based on your selected domain of interest and academic excellence.
          </p>
        </div>
        
        <!-- Process Timeline -->
        <div style="background-color: #ffffff; border: 2px solid #e5e7eb; border-radius: 10px; padding: 25px; margin-bottom: 30px;">
          <h3 style="color: #1f2937; margin: 0 0 20px 0; font-size: 18px; font-weight: 600; display: flex; align-items: center;">
            <span style="background-color: #3b82f6; color: white; border-radius: 50%; width: 24px; height: 24px; display: inline-flex; align-items: center; justify-content: center; font-size: 14px; margin-right: 10px;">📋</span>
            Application Review Process
          </h3>
          
          <div style="margin-left: 34px;">
            <div style="margin-bottom: 12px; display: flex; align-items: center;">
              <span style="color: #10b981; margin-right: 8px; font-weight: bold;">✓</span>
              <span style="color: #374151; font-size: 15px;">Application received and validated</span>
            </div>
            <div style="margin-bottom: 12px; display: flex; align-items: center;">
              <span style="color: #f59e0b; margin-right: 8px; font-weight: bold;">⏳</span>
              <span style="color: #374151; font-size: 15px;">Academic review and evaluation in progress</span>
            </div>
            <div style="margin-bottom: 12px; display: flex; align-items: center;">
              <span style="color: #6b7280; margin-right: 8px; font-weight: bold;">○</span>
              <span style="color: #374151; font-size: 15px;">Faculty mentor assignment</span>
            </div>
            <div style="margin-bottom: 0; display: flex; align-items: center;">
              <span style="color: #6b7280; margin-right: 8px; font-weight: bold;">○</span>
              <span style="color: #374151; font-size: 15px;">Internship details and next steps communication</span>
            </div>
          </div>
        </div>
        
        <!-- Important Information -->
        <div style="background-color: #fef3c7; border: 1px solid #fbbf24; border-radius: 8px; padding: 20px; margin-bottom: 30px;">
          <div style="display: flex; align-items: flex-start;">
            <span style="color: #d97706; font-size: 20px; margin-right: 10px; margin-top: 2px;">⚠️</span>
            <div>
              <h4 style="color: #92400e; margin: 0 0 8px 0; font-size: 16px; font-weight: 600;">Important Reminders</h4>
              <ul style="color: #92400e; font-size: 14px; margin: 0; padding-left: 20px; line-height: 1.6;">
                <li>Please monitor your registered email address for all program updates</li>
                <li>Submitting duplicate applications will delay the review process</li>
                <li>All communication will be conducted through official channels only</li>
              </ul>
            </div>
          </div>
        </div>
        

        
      </div>
      
      <!-- Footer -->
      <div style="background-color: #f8fafc; padding: 25px 30px; border-radius: 0 0 12px 12px; border-top: 1px solid #e5e7eb;">
        <div style="text-align: center;">
          <p style="font-size: 16px; color: #374151; margin: 0 0 8px 0;">
            With best regards,
          </p>
          <p style="font-size: 18px; color: #1f2937; margin: 0 0 15px 0; font-weight: 600;">
            Summer Internship Program Committee
          </p>
          
          <div style="border-top: 1px solid #d1d5db; padding-top: 15px; margin-top: 20px;">
            <p style="font-size: 12px; color: #6b7280; margin: 0; line-height: 1.5;">
              This is an automated confirmation message generated by our system.<br>
              Please do not reply directly to this email address.
            </p>
          </div>
        </div>
      </div>
      
    </div>
  `;
};

module.exports = studentThankYouTemplate;