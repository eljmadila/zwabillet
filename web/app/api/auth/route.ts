import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

/**
 * Route Handler Next.js (/api/auth) pour gérer les cookies HttpOnly JWT
 * et récupérer la session utilisateur courante.
 */
export async function GET() {
  const cookieStore = await cookies();
  let access = cookieStore.get("access_token")?.value;
  const refresh = cookieStore.get("refresh_token")?.value;

  if (!access && !refresh) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
  }

  // Si l'access_token est absent mais qu'on a un refresh_token, on tente un rafraîchissement
  let refreshedTokens: { access?: string; refresh?: string } | null = null;
  if (!access && refresh) {
    try {
      const refreshRes = await fetch(`${API_BASE_URL}/users/token/refresh/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh }),
      });
      if (refreshRes.ok) {
        refreshedTokens = await refreshRes.json();
        access = refreshedTokens?.access;
      }
    } catch {
      // Ignore network error and fall through to 401
    }
  }

  if (!access) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
  }

  try {
    const meRes = await fetch(`${API_BASE_URL}/users/me/`, {
      headers: {
        Authorization: `Bearer ${access}`,
      },
      cache: "no-store",
    });

    if (!meRes.ok) {
      return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
    }

    const user = await meRes.json();
    const response = NextResponse.json({ authenticated: true, user });

    if (refreshedTokens?.access) {
      response.cookies.set("access_token", refreshedTokens.access, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 15,
      });
    }
    if (refreshedTokens?.refresh) {
      response.cookies.set("refresh_token", refreshedTokens.refresh, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
    }

    return response;
  } catch {
    return NextResponse.json(
      { authenticated: false, user: null, detail: "Serveur backend injoignable." },
      { status: 503 }
    );
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { access, refresh, user } = body;

  const response = NextResponse.json({ authenticated: true, user: user || null });

  if (access) {
    response.cookies.set("access_token", access, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 15,
    });
  }

  if (refresh) {
    response.cookies.set("refresh_token", refresh, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  }

  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.delete("access_token");
  response.cookies.delete("refresh_token");
  return response;
}
