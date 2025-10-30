/**
 * GoFlow Tech - Google Apps Script
 * 
 * SETUP INSTRUCTIONS:
 * 1. Open your Google Sheet
 * 2. Click Extensions > Apps Script
 * 3. Delete any existing code
 * 4. Copy and paste this entire file
 * 5. Click Save (💾 icon)
 * 6. Click Deploy > New deployment
 * 7. Select "Web app" as type
 * 8. Set "Execute as" to "Me"
 * 9. Set "Who has access" to "Anyone"
 * 10. Click Deploy and copy the URL
 * 11. Paste URL in script.js GOOGLE_SHEETS_CONFIG
 */

// Handle POST requests (Submit new incident)
function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const data = JSON.parse(e.postData.contents);
    
    // Add new row with incident data
    sheet.appendRow([
      data.timestamp || new Date().toLocaleString(),
      data.reporterName || 'Anonymous',
      data.reporterEmail || 'N/A',
      data.reporterType || 'N/A',
      data.incidentType || 'Other',
      data.severity || 'Low',
      data.location || 'Unknown',
      data.description || 'No description',
      data.contactNumber || 'N/A',
      data.status || 'Active'
    ]);
    
    // Send email notification if email provided
    if (data.reporterEmail && data.reporterEmail !== 'N/A') {
      sendIncidentEmail(data);
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      message: 'Incident reported successfully',
      timestamp: new Date().toISOString()
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.toString(),
      message: 'Failed to submit incident'
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// Send beautiful email notification
function sendIncidentEmail(data) {
  try {
    const subject = `GoFlow Tech - Incident Report Confirmation #${Date.now()}`;
    const htmlBody = createEmailTemplate(data);
    
    MailApp.sendEmail({
      to: data.reporterEmail,
      subject: subject,
      htmlBody: htmlBody
    });
    
    Logger.log('Email sent successfully to: ' + data.reporterEmail);
  } catch (error) {
    Logger.log('Error sending email: ' + error.toString());
  }
}

// Create beautiful HTML email template
function createEmailTemplate(data) {
  const severityColors = {
    'Low': '#4CAF50',
    'Medium': '#FFC107',
    'High': '#F44336'
  };
  
  const severityColor = severityColors[data.severity] || '#666666';
  
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; background-color: #f5f5f5; }
    .email-container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
    .header { background: linear-gradient(135deg, #003366 0%, #004080 100%); padding: 40px 20px; text-align: center; }
    .logo { color: #00ff66; font-size: 48px; margin-bottom: 10px; }
    .header-title { color: #ffffff; font-size: 28px; font-weight: bold; margin: 10px 0; }
    .header-subtitle { color: rgba(255, 255, 255, 0.9); font-size: 16px; }
    .content { padding: 40px 30px; }
    .card { background: #f8f9fa; border-left: 4px solid #00ff66; padding: 20px; margin: 20px 0; border-radius: 8px; }
    .card-title { color: #003366; font-size: 20px; font-weight: bold; margin-bottom: 15px; }
    .info-row { display: flex; margin: 12px 0; align-items: flex-start; }
    .info-label { color: #666666; font-weight: 600; min-width: 140px; }
    .info-value { color: #1a1a1a; flex: 1; }
    .severity-badge { display: inline-block; padding: 6px 16px; border-radius: 20px; color: #ffffff; font-weight: bold; font-size: 14px; }
    .incident-type { background: #003366; color: #00ff66; padding: 8px 16px; border-radius: 6px; display: inline-block; margin: 10px 0; font-weight: 600; }
    .footer { background: #003366; color: rgba(255, 255, 255, 0.8); padding: 30px; text-align: center; font-size: 14px; }
    .footer-links { margin: 15px 0; }
    .footer-link { color: #00ff66; text-decoration: none; margin: 0 10px; }
    .alert-box { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 6px; }
    .alert-box strong { color: #856404; }
    .button { display: inline-block; background: #00ff66; color: #003366; padding: 14px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="email-container">
    <!-- Header -->
    <div class="header">
      <div class="logo">🚦</div>
      <h1 class="header-title">GoFlow Tech</h1>
      <p class="header-subtitle">Traffic Incident Report Confirmation</p>
    </div>
    
    <!-- Content -->
    <div class="content">
      <p style="font-size: 16px; color: #1a1a1a; margin-bottom: 20px;">
        Dear <strong>${data.reporterName}</strong>,
      </p>
      
      <p style="font-size: 16px; color: #1a1a1a; line-height: 1.6;">
        Thank you for reporting a traffic incident through GoFlow Tech. Your contribution helps make Bengaluru's roads safer for everyone. Your report has been successfully recorded and is now visible to the community.
      </p>
      
      <!-- Incident Details Card -->
      <div class="card">
        <div class="card-title">📋 Incident Details</div>
        
        <div class="incident-type">${data.incidentType}</div>
        
        <div class="info-row">
          <span class="info-label">Report ID:</span>
          <span class="info-value">#${Date.now()}</span>
        </div>
        
        <div class="info-row">
          <span class="info-label">Date & Time:</span>
          <span class="info-value">${data.timestamp}</span>
        </div>
        
        <div class="info-row">
          <span class="info-label">Location:</span>
          <span class="info-value"><strong>${data.location}</strong></span>
        </div>
        
        <div class="info-row">
          <span class="info-label">Severity:</span>
          <span class="info-value">
            <span class="severity-badge" style="background-color: ${severityColor};">
              ${data.severity}
            </span>
          </span>
        </div>
        
        <div class="info-row">
          <span class="info-label">Description:</span>
          <span class="info-value">${data.description}</span>
        </div>
        
        <div class="info-row">
          <span class="info-label">Reported By:</span>
          <span class="info-value">${data.reporterName} (${data.reporterType})</span>
        </div>
        
        ${data.contactNumber && data.contactNumber !== 'N/A' ? `
        <div class="info-row">
          <span class="info-label">Contact:</span>
          <span class="info-value">${data.contactNumber}</span>
        </div>
        ` : ''}
      </div>
      
      <!-- Alert Box -->
      <div class="alert-box">
        <strong>⚠️ Important:</strong> If this is an emergency situation, please call <strong>112</strong> immediately or contact Bengaluru Traffic Police at <strong>080-22868550</strong>.
      </div>
      
      <!-- CTA Button -->
      <div style="text-align: center;">
        <a href="https://yourapp.com/#live-feed" class="button">
          View Live Traffic Feed
        </a>
      </div>
      
      <p style="font-size: 14px; color: #666666; margin-top: 30px; line-height: 1.6;">
        Your report will remain active for 24 hours and will be automatically resolved if no updates are received. You can check the status of all incidents on our live feed.
      </p>
    </div>
    
    <!-- Footer -->
    <div class="footer">
      <p style="margin: 10px 0;"><strong>GoFlow Tech</strong></p>
      <p style="margin: 10px 0;">Real-Time Traffic Problem Solver for Bengaluru</p>
      
      <div class="footer-links">
        <a href="https://yourapp.com" class="footer-link">Home</a> |
        <a href="https://yourapp.com/#report" class="footer-link">Report Issue</a> |
        <a href="https://yourapp.com/#btp-rules" class="footer-link">BTP Rules</a>
      </div>
      
      <p style="font-size: 12px; margin-top: 20px;">
        &copy; 2025 GoFlow Tech. All rights reserved.<br>
        In partnership with Bengaluru Traffic Police awareness initiative
      </p>
      
      <p style="font-size: 11px; color: rgba(255, 255, 255, 0.6); margin-top: 15px;">
        You received this email because you submitted a traffic incident report.<br>
        This is an automated confirmation email. Please do not reply.
      </p>
    </div>
  </div>
</body>
</html>
  `;
}

// Handle GET requests (Fetch all incidents)
function doGet(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const data = sheet.getDataRange().getValues();
    
    // Check if sheet has data
    if (data.length <= 1) {
      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        incidents: [],
        message: 'No incidents found'
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    // Skip header row and convert to objects
    const incidents = [];
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      
      // Skip empty rows
      if (!row[0] && !row[1]) continue;
      
      incidents.push({
        timestamp: row[0] || new Date().toISOString(),
        reporterName: row[1] || 'Anonymous',
        reporterEmail: row[2] || 'N/A',
        reporterType: row[3] || 'N/A',
        incidentType: row[4] || 'Other',
        severity: row[5] || 'Low',
        location: row[6] || 'Unknown',
        description: row[7] || 'No description',
        contactNumber: row[8] || 'N/A',
        status: row[9] || 'Active',
        id: i
      });
    }
    
    // Return most recent incidents first
    incidents.reverse();
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      incidents: incidents,
      count: incidents.length,
      lastUpdated: new Date().toISOString()
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.toString(),
      message: 'Failed to fetch incidents'
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// Optional: Function to initialize sheet with headers
function initializeSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  
  // Check if headers already exist
  const firstRow = sheet.getRange(1, 1, 1, 10).getValues()[0];
  if (firstRow[0] === 'Timestamp') {
    Logger.log('Sheet already initialized');
    return;
  }
  
  // Add headers
  const headers = [
    'Timestamp',
    'Reporter Name',
    'Reporter Email',
    'Reporter Type',
    'Incident Type',
    'Severity',
    'Location',
    'Description',
    'Contact Number',
    'Status'
  ];
  
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  
  // Format headers
  sheet.getRange(1, 1, 1, headers.length)
    .setBackground('#003366')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  
  // Auto-resize columns
  for (let i = 1; i <= headers.length; i++) {
    sheet.autoResizeColumn(i);
  }
  
  Logger.log('Sheet initialized successfully');
}

// Optional: Function to mark old incidents as resolved
function autoResolveOldIncidents() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const data = sheet.getDataRange().getValues();
  const now = new Date();
  const oneDayInMs = 24 * 60 * 60 * 1000;
  
  for (let i = 1; i < data.length; i++) {
    const timestamp = new Date(data[i][0]);
    const status = data[i][9];
    
    // If incident is older than 24 hours and still active, mark as resolved
    if (status === 'Active' && (now - timestamp) > oneDayInMs) {
      sheet.getRange(i + 1, 10).setValue('Resolved');
    }
  }
  
  Logger.log('Auto-resolved old incidents');
}

// Optional: Run this to set up automatic resolution (once per day)
function setupTrigger() {
  // Delete existing triggers
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(trigger => ScriptApp.deleteTrigger(trigger));
  
  // Create new daily trigger
  ScriptApp.newTrigger('autoResolveOldIncidents')
    .timeBased()
    .everyDays(1)
    .atHour(0)
    .create();
  
  Logger.log('Daily trigger created');
}
