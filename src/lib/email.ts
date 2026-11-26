import { BrevoClient } from '@getbrevo/brevo'

function getBrevoClient() {
  const apiKey = process.env.BREVO_API_KEY
  if (!apiKey) return null
  return new BrevoClient({ apiKey })
}

const SENDER = {
  name: process.env.BREVO_SENDER_NAME || 'Christar Crowns School',
  email: process.env.BREVO_SENDER_EMAIL || 'admissions@christarcrowns.edu.ng',
}

/**
 * Sends admission acceptance email to guardian via Brevo
 */
export async function sendAdmissionEmail(
  to: string,
  studentName: string,
  admissionNumber: string,
  classArm: string
) {
  const client = getBrevoClient()
  if (!client) {
    console.log(
      `[Brevo Disabled] Would have sent admission email to ${to}:\n` +
      `  Student: ${studentName} | Class: ${classArm} | Admission No: ${admissionNumber}`
    )
    return
  }

  const portalUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Admission Offer - Christar Crowns School</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
        <div style="max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
          
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%); padding: 36px 32px; text-align: center; color: #ffffff;">
            <p style="margin: 0 0 8px 0; font-size: 13px; text-transform: uppercase; letter-spacing: 2px; font-weight: 600; opacity: 0.85;">Christar Crowns School</p>
            <h1 style="margin: 0; font-size: 24px; font-weight: 700;">Admission Offer Granted! 🎉</h1>
          </div>

          <!-- Body -->
          <div style="padding: 32px;">
            <p style="font-size: 16px; line-height: 1.6; margin-top: 0; color: #334155;">
              Dear Guardian,
            </p>
            <p style="font-size: 15px; line-height: 1.6; color: #334155;">
              We are pleased to inform you that <strong>${studentName}</strong> has been offered provisional admission into <strong>${classArm}</strong> at Christar Crowns School.
            </p>

            <!-- Admission Details Box -->
            <div style="background-color: #f1f5f9; border-left: 4px solid #2563eb; border-radius: 8px; padding: 20px; margin: 24px 0;">
              <div style="margin-bottom: 12px;">
                <span style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; font-weight: 600; display: block;">Student Name</span>
                <span style="font-size: 16px; font-weight: 700; color: #0f172a;">${studentName}</span>
              </div>
              <div style="margin-bottom: 12px;">
                <span style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; font-weight: 600; display: block;">Assigned Class Arm</span>
                <span style="font-size: 16px; font-weight: 700; color: #0f172a;">${classArm}</span>
              </div>
              <div>
                <span style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; font-weight: 600; display: block;">Official Admission Number</span>
                <span style="font-size: 18px; font-weight: 800; color: #2563eb; font-family: monospace;">${admissionNumber}</span>
              </div>
            </div>

            <p style="font-size: 14px; line-height: 1.6; color: #475569;">
              Please keep this admission number safe. It is required for portal access, fee payments, and checking terminal examination results.
            </p>

            <!-- CTA Button -->
            <div style="text-align: center; margin: 32px 0 20px 0;">
              <a href="${portalUrl}/status" style="background-color: #2563eb; color: #ffffff; padding: 14px 28px; font-size: 15px; font-weight: 600; text-decoration: none; border-radius: 10px; display: inline-block;">
                Access School Portal &rarr;
              </a>
            </div>
          </div>

          <!-- Footer -->
          <div style="background-color: #f8fafc; padding: 20px 32px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 12px; color: #94a3b8;">
            <p style="margin: 0;">Management, Christar Crowns School</p>
            <p style="margin: 4px 0 0 0;">This is an automated notification. Please do not reply directly to this email.</p>
          </div>

        </div>
      </body>
    </html>
  `

  try {
    const res = await client.transactionalEmails.sendTransacEmail({
      subject: `Admission Offer: ${studentName} - Christar Crowns School`,
      sender: SENDER,
      to: [{ email: to, name: studentName }],
      htmlContent,
    })
    console.log(`[Brevo Email Sent] Admission notice sent to ${to} for ${studentName}`)
    return res
  } catch (error: any) {
    console.error('Brevo Email Error (sendAdmissionEmail):', error?.response?.data || error?.message || error)
    return null
  }
}

/**
 * Sends portal login invite to provisioned teacher via Brevo
 */
export async function sendTeacherWelcomeEmail(to: string, name: string, tempPassword: string) {
  const client = getBrevoClient()
  if (!client) {
    console.log(`[Brevo Disabled] Would have sent teacher welcome email to ${to} (${name})`)
    return
  }

  const portalUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Staff Portal Account - Christar Crowns School</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
        <div style="max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
          
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%); padding: 36px 32px; text-align: center; color: #ffffff;">
            <p style="margin: 0 0 8px 0; font-size: 13px; text-transform: uppercase; letter-spacing: 2px; font-weight: 600; opacity: 0.85;">Christar Crowns School</p>
            <h1 style="margin: 0; font-size: 24px; font-weight: 700;">Staff Portal Invitation</h1>
          </div>

          <!-- Body -->
          <div style="padding: 32px;">
            <p style="font-size: 16px; line-height: 1.6; margin-top: 0; color: #334155;">
              Dear <strong>${name}</strong>,
            </p>
            <p style="font-size: 15px; line-height: 1.6; color: #334155;">
              An educator account has been provisioned for you on the Christar Crowns Staff Portal.
            </p>

            <!-- Credentials Box -->
            <div style="background-color: #f1f5f9; border-left: 4px solid #2563eb; border-radius: 8px; padding: 20px; margin: 24px 0;">
              <div style="margin-bottom: 12px;">
                <span style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; font-weight: 600; display: block;">Login Email</span>
                <span style="font-size: 16px; font-weight: 700; color: #0f172a;">${to}</span>
              </div>
              <div>
                <span style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; font-weight: 600; display: block;">Temporary Password</span>
                <span style="font-size: 18px; font-weight: 800; color: #2563eb; font-family: monospace;">${tempPassword}</span>
              </div>
            </div>

            <p style="font-size: 14px; line-height: 1.6; color: #e11d48; font-weight: 600;">
              * For security, you will be prompted to change this temporary password immediately upon your first sign in.
            </p>

            <!-- CTA Button -->
            <div style="text-align: center; margin: 32px 0 20px 0;">
              <a href="${portalUrl}/login" style="background-color: #2563eb; color: #ffffff; padding: 14px 28px; font-size: 15px; font-weight: 600; text-decoration: none; border-radius: 10px; display: inline-block;">
                Sign In to Staff Portal &rarr;
              </a>
            </div>
          </div>

          <!-- Footer -->
          <div style="background-color: #f8fafc; padding: 20px 32px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 12px; color: #94a3b8;">
            <p style="margin: 0;">School Administration, Christar Crowns School</p>
          </div>

        </div>
      </body>
    </html>
  `

  try {
    const res = await client.transactionalEmails.sendTransacEmail({
      subject: `Staff Portal Account Credentials - Christar Crowns School`,
      sender: SENDER,
      to: [{ email: to, name }],
      htmlContent,
    })
    console.log(`[Brevo Email Sent] Teacher welcome email sent to ${to}`)
    return res
  } catch (error: any) {
    console.error('Brevo Email Error (sendTeacherWelcomeEmail):', error?.response?.data || error?.message || error)
    return null
  }
}
