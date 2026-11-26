export function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ")
}

export function generateTrackingCode() {
  const randomChars = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `REG-${randomChars}`
}

export function formatNigerianPhone(phone: string) {
  let cleaned = phone.replace(/\D/g, '')
  if (cleaned.startsWith('0')) {
    cleaned = '234' + cleaned.substring(1)
  }
  return `+${cleaned}`
}

export function formatWhatsAppLink(phone: string, message?: string) {
  const formatted = formatNigerianPhone(phone)
  // Remove the + for the URL
  const urlPhone = formatted.replace('+', '')
  let url = `https://wa.me/${urlPhone}`
  if (message) {
    url += `?text=${encodeURIComponent(message)}`
  }
  return url
}
