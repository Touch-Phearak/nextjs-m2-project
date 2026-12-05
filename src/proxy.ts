import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {

  console.log("=======> Proxy will render Here <=========")

  const refreshToken = request.cookies.get('refresh_ishop_token'); 

  console.log(`=======> RefreshToken in Proxy: ${refreshToken} <=========`)

  if (!refreshToken?.value && request.nextUrl.pathname.startsWith('/dashboard')) {

    return NextResponse.redirect(new URL('/login', request.url))
  }
}