const facultyThankYouTemplate = (facultyName, logoUrl = 'https://res.cloudinary.com/dy4x4ayqq/image/upload/v1754545013/logo_b8qgq8.png') => { 
  return `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 650px; margin: 0 auto; padding: 0; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);">
      
      <!-- Header with Logo -->
      <div style="background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%); padding: 30px 20px; border-radius: 12px 12px 0 0;">
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 30px;">
          <img src="${logoUrl}" alt="Organization Logo" style="max-height: 80px; flex-shrink: 0;" onerror="this.style.display='none'" />
          <div style="text-align: center; flex: 1; margin: 0 20px;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 600; letter-spacing: 0.5px;">Registration Confirmed</h1>
            <p style="color: #e2e8f0; margin: 8px 0 0 0; font-size: 16px;">Summer Internship Program ${new Date().getFullYear()}</p>
          </div>
          <div style="width: 80px; flex-shrink: 0;"></div>
        </div>
      </div>

      <!-- Main Content -->
      <div style="padding: 40px 30px;">
        
        <!-- Greeting -->
        <div style="margin-bottom: 30px;">
          <p style="font-size: 18px; color: #1f2937; margin: 0; font-weight: 500;">Dear Professor ${facultyName},</p>
        </div>
        
        <!-- Main Message -->
        <div style="background-color: #f8fafc; padding: 25px; border-radius: 10px; border-left: 4px solid #3b82f6; margin-bottom: 30px;">
          <p style="font-size: 16px; color: #374151; line-height: 1.7; margin: 0 0 20px 0;">
            We are honored to have you participate as a faculty mentor in our Summer Internship Program. Your expertise and dedication to nurturing young talent is invaluable to our academic mission.
          </p>
          
          <p style="font-size: 16px; color: #374151; line-height: 1.7; margin: 0;">
            Your registration has been successfully processed, and our coordination team will begin the student-mentor matching process based on your specified research domains and availability.
          </p>
        </div>

        <!-- Registration Success -->
        <div style="background-color: #f0fdf4; border: 2px solid #bbf7d0; border-radius: 10px; padding: 25px; margin-bottom: 30px;">
          <div style="display: flex; align-items: center; margin-bottom: 15px;">
            <div style="width: 24px; height: 24px; background-color: #10b981; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; margin-right: 12px; flex-shrink: 0;">
              <span style="color: white; font-size: 10px; font-weight: bold; line-height: 1; display: flex; align-items: center; justify-content: center;">✓</span>
            </div>
            <h3 style="color: #065f46; margin: 0; font-size: 18px; font-weight: 600;">
              Registration Successfully Confirmed
            </h3>
          </div>
          <p style="color: #047857; margin: 0; font-size: 15px; line-height: 1.6;">
            Your faculty profile is now active in our mentorship program database and available for student assignments.
          </p>
        </div>

        <!-- Program Timeline -->
        <div style="background-color: #ffffff; border: 2px solid #e5e7eb; border-radius: 10px; padding: 25px; margin-bottom: 30px;">
          <h3 style="color: #1f2937; margin: 0 0 20px 0; font-size: 18px; font-weight: 600; display: flex; align-items: center;">
            <span style="background-color: #7c3aed; color: white; border-radius: 50%; width: 24px; height: 24px; display: inline-flex; align-items: center; justify-content: center; font-size: 10px; margin-right: 10px; line-height: 1;">📋</span>
            Program Timeline & Next Steps
          </h3>
          
          <div style="margin-left: 34px;">
            <div style="margin-bottom: 12px; display: flex; align-items: center;">
              <span style="color: #10b981; margin-right: 8px; font-weight: bold;">✓</span>
              <span style="color: #374151; font-size: 15px;">Faculty registration completed</span>
            </div>
            <div style="margin-bottom: 12px; display: flex; align-items: center;">
              <span style="color: #f59e0b; margin-right: 8px; font-weight: bold;">⏳</span>
              <span style="color: #374151; font-size: 15px;">Student applications under review</span>
            </div>
            <div style="margin-bottom: 12px; display: flex; align-items: center;">
              <span style="color: #6b7280; margin-right: 8px; font-weight: bold;">○</span>
              <span style="color: #374151; font-size: 15px;">Student-mentor matching process</span>
            </div>
            <div style="margin-bottom: 0; display: flex; align-items: center;">
              <span style="color: #6b7280; margin-right: 8px; font-weight: bold;">○</span>
              <span style="color: #374151; font-size: 15px;">Student-mentor assignment and program initiation</span>
            </div>
          </div>
        </div>


        
      </div>
      
      <!-- Footer -->
      <div style="background-color: #f8fafc; padding: 25px 30px; border-radius: 0 0 12px 12px; border-top: 1px solid #e5e7eb;">
        <div style="text-align: center;">
          <p style="font-size: 16px; color: #374151; margin: 0 0 8px 0;">
            With sincere appreciation,
          </p>
          <p style="font-size: 18px; color: #1f2937; margin: 0 0 15px 0; font-weight: 600;">
            Summer Internship Program Committee
          </p>
          
          <div style="border-top: 1px solid #d1d5db; padding-top: 15px; margin-top: 20px;">
            <p style="font-size: 12px; color: #6b7280; margin: 0; line-height: 1.5;">
              This is an automated confirmation message generated by our system.<br>
              Please do not reply directly to this email address.
            </p>
            <p style="font-size: 12px; color: #6b7280; margin: 8px 0 0 0; line-height: 1.5;">
              © ${new Date().getFullYear()} Summer Internship Program. All rights reserved.
            </p>
          </div>
        </div>
      </div>
      
    </div>
  `;
};

module.exports = facultyThankYouTemplate;