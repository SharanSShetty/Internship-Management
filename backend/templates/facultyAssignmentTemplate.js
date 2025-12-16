const facultyAssignmentTemplate = (facultyName, students, domain, hasAttachment) => {
  const studentsList = students.map(s => 
    `<tr style="border-bottom: 1px solid #e2e8f0; transition: background-color 0.2s ease;">
      <td style="padding: 12px 10px; color: #2d3748; font-size: 14px; font-weight: 500;">${s.name}</td>
      <td style="padding: 12px 10px;">
        <a href="mailto:${s.email}" style="color: #667eea; text-decoration: none; font-size: 14px;">${s.email}</a>
      </td>
      <td style="padding: 12px 10px; color: #4a5568; font-size: 14px; text-align: center; font-weight: 600;">${s.cgpa}</td>
      <td style="padding: 12px 10px; color: #4a5568; font-size: 14px;">${s.institution}</td>
    </tr>`
  ).join('');

  return `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 700px; margin: 0 auto; padding: 0; background-color: #ffffff; border: 1px solid #e1e5e9; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">
      
      <!-- Header Section with Logo -->
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px 40px; border-radius: 12px 12px 0 0; text-align: center;">
        <img src="https://res.cloudinary.com/dy4x4ayqq/image/upload/v1754545013/logo_b8qgq8.png" alt="Organization Logo" style="max-height: 60px; margin-bottom: 20px; display: block; margin-left: auto; margin-right: auto;">
        <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 600; letter-spacing: -0.5px;">Student Assignment Notification</h1>
        <p style="color: #e8eaff; margin: 8px 0 0 0; font-size: 16px; font-weight: 400;">Summer Internship Program ${new Date().getFullYear()}</p>
      </div>
      
      <!-- Main Content -->
      <div style="padding: 40px;">
        
        <!-- Greeting -->
        <div style="margin-bottom: 25px;">
          <p style="font-size: 16px; color: #2d3748; margin: 0; line-height: 1.5;">Dear <strong style="color: #1a202c;">Prof. ${facultyName}</strong>,</p>
        </div>
        
        <!-- Assignment Summary -->
        <div style="background: linear-gradient(135deg, #f0fff4 0%, #f0f9ff 100%); border: 1px solid #bee3f8; border-radius: 10px; padding: 25px; margin: 25px 0; position: relative;">
          <div style="position: absolute; top: 0; left: 0; width: 4px; height: 100%; background: linear-gradient(180deg, #667eea 0%, #764ba2 100%); border-radius: 2px 0 0 2px;"></div>
          
          <div style="display: flex; align-items: center; margin-bottom: 15px;">
            <span style="display: inline-block; width: 8px; height: 8px; background: #667eea; border-radius: 50%; margin-right: 10px;"></span>
            <h2 style="color: #2d3748; margin: 0; font-size: 18px; font-weight: 600;">Assignment Summary</h2>
          </div>
          
          <p style="font-size: 16px; color: #4a5568; line-height: 1.6; margin: 0;">
            You have been assigned <strong style="color: #667eea; background-color: #edf2f7; padding: 2px 8px; border-radius: 4px;">${students.length} student${students.length > 1 ? 's' : ''}</strong> 
            for the <strong style="color: #2d3748;">${domain}</strong> specialization track in our Summer Internship Program.
          </p>
        </div>
        
        <!-- Students Table -->
        <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; margin: 25px 0; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; color: #ffffff;">
            <h3 style="margin: 0; font-size: 16px; font-weight: 600; display: flex; align-items: center;">
              👥 Assigned Students Overview
            </h3>
          </div>
          
          <div style="overflow-x: auto;">
            <table style="width: 100%; border-collapse: collapse; margin: 0;">
              <thead>
                <tr style="background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);">
                  <th style="padding: 15px 10px; color: #4a5568; font-size: 13px; font-weight: 600; text-align: left; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #e2e8f0;">Student Name</th>
                  <th style="padding: 15px 10px; color: #4a5568; font-size: 13px; font-weight: 600; text-align: left; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #e2e8f0;">Email Address</th>
                  <th style="padding: 15px 10px; color: #4a5568; font-size: 13px; font-weight: 600; text-align: center; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #e2e8f0;">CGPA</th>
                  <th style="padding: 15px 10px; color: #4a5568; font-size: 13px; font-weight: 600; text-align: left; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #e2e8f0;">Institution</th>
                </tr>
              </thead>
              <tbody>
                ${studentsList}
              </tbody>
            </table>
          </div>
        </div>
        
        <!-- Attachment Information -->
        <div style="background: ${hasAttachment ? 'linear-gradient(135deg, #f0fff4 0%, #ecfdf5 100%)' : 'linear-gradient(135deg, #fef3c7 0%, #fef9c3 100%)'}; border: 1px solid ${hasAttachment ? '#10b981' : '#f59e0b'}; border-radius: 8px; padding: 20px; margin: 25px 0;">
          <div style="display: flex; align-items: flex-start; gap: 12px;">
            <span style="font-size: 20px;">${hasAttachment ? '📎' : '⚠️'}</span>
            <div>
              <h3 style="color: ${hasAttachment ? '#065f46' : '#92400e'}; margin: 0 0 8px 0; font-size: 16px; font-weight: 600;">
                ${hasAttachment ? 'Student Resumes Available' : 'Resume Status Update'}
              </h3>
              <p style="color: ${hasAttachment ? '#047857' : '#a16207'}; margin: 0; font-size: 14px; line-height: 1.5;">
                ${hasAttachment 
                  ? 'All student resumes have been compiled and attached to this email as a compressed file for your review.'
                  : 'Please note that some students may not have submitted their resumes yet. You will receive individual updates as resumes become available.'}
              </p>
            </div>
          </div>
        </div>
        
        <!-- Action Items -->
        <div style="background: linear-gradient(135deg, #ebf8ff 0%, #e6fffa 100%); border: 1px solid #bee3f8; border-radius: 8px; padding: 25px; margin: 25px 0;">
          <h3 style="color: #2c5282; margin: 0 0 15px 0; font-size: 16px; font-weight: 600; display: flex; align-items: center;">
            📋 Recommended Next Steps
          </h3>
          <p style="color: #2d3748; margin: 0; font-size: 14px; line-height: 1.6;">
            We recommend initiating contact with your assigned students to establish the foundation for a successful internship experience.
          </p>
        </div>
        
      </div>
      
      <!-- Footer -->
      <div style="background-color: #f8f9fa; padding: 30px 40px; border-radius: 0 0 12px 12px; border-top: 1px solid #e9ecef; text-align: center;">
        <p style="margin: 0 0 15px 0; font-size: 16px; color: #2d3748; line-height: 1.4;">
          Thank you for your valuable mentorship,<br>
          <strong style="color: #1a202c;">Summer Internship Program</strong><br>
          <span style="font-size: 14px; color: #6c757d;">Academic Affairs Office</span>
        </p>
        
        <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #dee2e6;">
          <p style="margin: 0; font-size: 12px; color: #868e96; line-height: 1.4;">
            This is an automated assignment notification. Please do not reply directly to this email.<br>
            For program support and queries, please contact the administration team.
          </p>
        </div>
      </div>
      
    </div>
  `;
};

module.exports = facultyAssignmentTemplate;