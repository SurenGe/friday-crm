import type { NextAuthConfig } from 'next-auth';
 
export const authConfig = {
  pages: {
    signIn: '/login',
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnLogin = nextUrl.pathname.startsWith('/login');
      const isOnStatusPage = nextUrl.pathname.startsWith('/status');

      if (isOnStatusPage) return true;

      if (isOnLogin) {
        if (isLoggedIn) return Response.redirect(new URL('/', nextUrl));
        return true;
      }

      if (!isLoggedIn) {
        return false; // Редирект на /login
      }

      return true;
    },
  },
  providers: [], // Providers добавляем в auth.ts
} satisfies NextAuthConfig;
