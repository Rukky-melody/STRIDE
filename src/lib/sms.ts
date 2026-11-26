import axios from 'axios'
import { formatNigerianPhone } from './utils'

/**
 * Sends an admission notification SMS via Termii's DND channel.
 *
 * Uses the approved Termii template:
 *   "Your {{Company Name}} verification code is {{OTP}}.
 *    This code expires in 10 minutes. Do not share with anyone."
 *
 * Mapped as:
 *   {{Company Name}} → TERMII_SENDER_ID (e.g. "Christar Crowns")
 *   {{OTP}}          → Admission Number (e.g. "CCS/2025/JSS1/001")
 *
 * The DND channel ensures delivery to all Nigerian numbers regardless of
 * Do-Not-Disturb registration, using Termii's pre-approved template.
 */
export async function sendAdmissionSMS(
  phone: string,
  studentName: string,
  admissionNumber: string,
  classArm: string
) {
  if (process.env.TERMII_ENABLED !== 'true') {
    console.log(
      `[SMS Disabled] Would have sent admission SMS to ${phone}:\n` +
      `  Student: ${studentName} | Class: ${classArm} | Admission No: ${admissionNumber}`
    )
    return
  }

  const companyName = process.env.TERMII_SENDER_ID || 'Christar Crowns'
  const formattedPhone = formatNigerianPhone(phone).replace('+', '')

  // Format matches the Termii-approved DND template exactly
  const smsText =
    `Your ${companyName} verification code is ${admissionNumber}. ` +
    `This code expires in 10 minutes. Do not share with anyone.`

  const payload = {
    to: formattedPhone,
    from: companyName,
    sms: smsText,
    type: 'plain',
    api_key: process.env.TERMII_API_KEY,
    channel: 'dnd',
  }

  try {
    const res = await axios.post('https://api.ng.termii.com/api/sms/send', payload)
    console.log(`[SMS Sent] ${phone} → ${admissionNumber}`)
    return res.data
  } catch (error: any) {
    console.error('Termii SMS Error:', error?.response?.data || error?.message || error)
    // Non-fatal: don't throw so it doesn't break the approval flow
    return null
  }
}
