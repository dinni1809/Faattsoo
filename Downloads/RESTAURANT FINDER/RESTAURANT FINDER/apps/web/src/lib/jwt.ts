import { jwtVerify, SignJWT } from 'jose';

import type { UserRole } from '@faattsoo/domain';

export const AUTH_COOKIE = 'faattsoo_session';

export type AuthPayload = {
  userId: string;
  role: UserRole;
  restaurantId?: string;
};

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters');
  }

  return new TextEncoder().encode(secret);
}

export async function signToken(payload: AuthPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getJwtSecret());
}

export async function verifyToken(token?: string | null): Promise<AuthPayload | null> {
  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, getJwtSecret());

    if (
      typeof payload.userId !== 'string' ||
      (payload.role !== 'admin' && payload.role !== 'restaurant')
    ) {
      return null;
    }

    return {
      userId: payload.userId,
      role: payload.role,
      restaurantId: typeof payload.restaurantId === 'string' ? payload.restaurantId : undefined,
    };
  } catch {
    return null;
  }
}
