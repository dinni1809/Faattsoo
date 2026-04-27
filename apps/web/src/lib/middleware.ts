import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

import type { AuthPayload } from './jwt';
import { AUTH_COOKIE, verifyToken } from './jwt';

type RouteContext = {
  auth: AuthPayload;
};

type RouteHandler<TParams = unknown> = (
  request: Request,
  context: RouteContext & { params?: TParams | Promise<TParams> },
) => Response | Promise<Response>;

function forbidden() {
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
}

export async function getAuthFromCookie() {
  const cookieStore = await cookies();
  return verifyToken(cookieStore.get(AUTH_COOKIE)?.value);
}

export function withAuth<TParams = unknown>(handler: RouteHandler<TParams>) {
  return async (request: Request, context: { params?: TParams | Promise<TParams> } = {}) => {
    const auth = await getAuthFromCookie();

    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    return handler(request, { ...context, auth });
  };
}

export function withAdmin<TParams = unknown>(handler: RouteHandler<TParams>) {
  return async (request: Request, context: { params?: TParams | Promise<TParams> } = {}) => {
    const auth = await getAuthFromCookie();

    if (!auth || auth.role !== 'admin') {
      return forbidden();
    }

    return handler(request, { ...context, auth });
  };
}

export function withRestaurant<TParams = unknown>(handler: RouteHandler<TParams>) {
  return withAuth<TParams>((request, context) => {
    if (context.auth.role !== 'restaurant') {
      return forbidden();
    }

    return handler(request, context);
  });
}
