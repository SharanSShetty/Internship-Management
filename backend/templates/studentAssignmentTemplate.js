const studentAssignmentTemplate = (studentName, facultyInfo) => {
  return `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 650px; margin: 0 auto; padding: 0; background-color: #ffffff; border: 1px solid #e1e5e9; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">
      
      <!-- Header Section with Logo -->
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px 40px; border-radius: 12px 12px 0 0; text-align: center;">
        <img src="https://res.cloudinary.com/dy4x4ayqq/image/upload/v1754545013/logo_b8qgq8.png" alt="Organization Logo" style="max-height: 60px; margin-bottom: 20px; display: block; margin-left: auto; margin-right: auto;">
        <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 600; letter-spacing: -0.5px;">Faculty Assignment Notification</h1>
        <p style="color: #e8eaff; margin: 8px 0 0 0; font-size: 16px; font-weight: 400;">Summer Internship Program ${new Date().getFullYear()}</p>
      </div>
      
      <!-- Main Content -->
      <div style="padding: 40px;">
        
        <!-- Greeting -->
        <div style="margin-bottom: 25px;">
          <p style="font-size: 16px; color: #2d3748; margin: 0; line-height: 1.5;">Dear <strong style="color: #1a202c;">${studentName}</strong>,</p>
        </div>
        
        <!-- Main Message -->
        <div style="margin-bottom: 30px;">
          <p style="font-size: 16px; color: #4a5568; line-height: 1.6; margin: 0 0 16px 0;">
            We are pleased to inform you that you have been successfully assigned to a distinguished faculty mentor for your upcoming summer internship program.
          </p>
          <p style="font-size: 16px; color: #4a5568; line-height: 1.6; margin: 0;">
            This carefully curated mentorship will provide you with valuable industry insights and academic guidance throughout your internship journey.
          </p>
        </div>
        
        <!-- Faculty Information Card -->
        <div style="background: linear-gradient(135deg, #f7fafc 0%, #edf2f7 100%); border: 1px solid #e2e8f0; border-radius: 10px; padding: 25px; margin: 25px 0; position: relative;">
          <div style="position: absolute; top: 0; left: 0; width: 4px; height: 100%; background: linear-gradient(180deg, #667eea 0%, #764ba2 100%); border-radius: 2px 0 0 2px;"></div>
          
          <h2 style="color: #2d3748; margin: 0 0 20px 0; font-size: 18px; font-weight: 600; display: flex; align-items: center;">
            <span style="display: inline-block; width: 8px; height: 8px; background: #667eea; border-radius: 50%; margin-right: 10px;"></span>
            Your Assigned Faculty Mentor
          </h2>
          
          <table style="width: 100%; border-collapse: collapse; margin: 0;">
            <tr>
              <td style="padding: 12px 0; border-bottom: 1px solid #e2e8f0; width: 25%; vertical-align: top;">
                <strong style="color: #4a5568; font-size: 14px;">Name:</strong>
              </td>
              <td style="padding: 12px 0; border-bottom: 1px solid #e2e8f0; color: #2d3748; font-size: 14px; font-weight: 500;">
                ${facultyInfo.name}
              </td>
            </tr>
            <tr>
              <td style="padding: 12px 0; border-bottom: 1px solid #e2e8f0; width: 25%; vertical-align: top;">
                <strong style="color: #4a5568; font-size: 14px;">Email:</strong>
              </td>
              <td style="padding: 12px 0; border-bottom: 1px solid #e2e8f0;">
                <a href="mailto:${facultyInfo.email}" style="color: #667eea; text-decoration: none; font-size: 14px; font-weight: 500;">${facultyInfo.email}</a>
              </td>
            </tr>
            <tr>
              <td style="padding: 12px 0; border-bottom: 1px solid #e2e8f0; width: 25%; vertical-align: top;">
                <strong style="color: #4a5568; font-size: 14px;">Phone:</strong>
              </td>
              <td style="padding: 12px 0; border-bottom: 1px solid #e2e8f0;">
                <a href="tel:${facultyInfo.phone}" style="color: #4a5568; text-decoration: none; font-size: 14px; font-weight: 500;">${facultyInfo.phone}</a>
              </td>
            </tr>
            <tr>
              <td style="padding: 12px 0; width: 25%; vertical-align: top;">
                <strong style="color: #4a5568; font-size: 14px;">Specialization:</strong>
              </td>
              <td style="padding: 12px 0; color: #2d3748; font-size: 14px; font-weight: 500;">
                ${facultyInfo.domain}
              </td>
            </tr>
          </table>
        </div>
        
        <!-- Next Steps Section -->
        <div style="background: linear-gradient(135deg, #ebf8ff 0%, #e6fffa 100%); border: 1px solid #bee3f8; border-radius: 8px; padding: 20px; margin: 25px 0; text-align: center;">
          <h3 style="color: #2c5282; margin: 0 0 12px 0; font-size: 16px; font-weight: 600;">
            📅 Next Steps
          </h3>
          <p style="color: #2d3748; margin: 0; font-size: 14px; line-height: 1.5;">
            Please reach out to your assigned faculty mentor to begin your internship journey and establish the foundation for a successful learning experience.
          </p>
        </div>
        
      </div>
      
      <!-- Footer -->
      <div style="background-color: #f8f9fa; padding: 30px 40px; border-radius: 0 0 12px 12px; border-top: 1px solid #e9ecef; text-align: center;">
        <p style="margin: 0 0 15px 0; font-size: 16px; color: #2d3748; line-height: 1.4;">
          Best regards,<br>
          <strong style="color: #1a202c;">Summer Internship Program</strong><br>
          <span style="font-size: 14px; color: #6c757d;">Academic Affairs Office</span>
        </p>
        
        <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #dee2e6;">
          <p style="margin: 0; font-size: 12px; color: #868e96; line-height: 1.4;">
            This is an automated notification. Please do not reply directly to this email.<br>
            For support, please contact the program administration team.
          </p>
        </div>
      </div>
      
    </div>
  `;
};

module.exports = studentAssignmentTemplate;