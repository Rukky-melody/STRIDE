import { jwtVerify, SignJWT } from 'jose'
import bcrypt from 'bcryptjs'

export const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET)

export const AUTH_COOKIE_NAME = 'christar_auth_session'

export interface SessionPayload {
  id: string
  role: 'SUPERADMIN' | 'TEACHER'
  email?: string
  mustChangePassword?: boolean
}

export async function signJWT(payload: SessionPayload) {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('8h')
    .sign(JWT_SECRET)
}

export async function verifyJWT(token: string) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET)
    return payload as unknown as SessionPayload
  } catch (error) {
    return null
  }
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12)
}

export async function comparePassword(password: string, hash: string) {
  return bcrypt.compare(password, hash)
}
