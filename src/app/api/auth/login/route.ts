import { NextResponse } from "next/server";

// Fallback user — ALWAYS works, even without database
const FALLBACK_USERS: Record<string, { nome: string; senha: string; plano: string }> = {
  "admin@nutripombos.com": { nome: "Admin", senha: "nutri2026", plano: "admin" },
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const senha = String(body.senha || "");

    // 1. FIRST: check fallback users (always available, never fails)
    const fallbackUser = FALLBACK_USERS[email];
    if (fallbackUser && fallbackUser.senha === senha) {
      const response = NextResponse.json({ ok: true, nome: fallbackUser.nome, plano: fallbackUser.plano });
      response.cookies.set("nutripombos_fallback_user", JSON.stringify({
        id: 1,
        nome: fallbackUser.nome,
        email: email,
        plano: fallbackUser.plano,
        acessoAtivo: true,
        acessoAte: null,
      }), {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 30 * 86_400,
      });
      // Also try to create a DB session if DB is available
      try {
        const { isDbConfigured } = await import("@/db");
        if (isDbConfigured()) {
          const { compare } = await import("bcryptjs");
          const { eq } = await import("drizzle-orm");
          const { db } = await import("@/db");
          const { usuarios } = await import("@/db/schema");
          const { createSession } = await import("@/lib/auth");
          const [dbUser] = await db.select().from(usuarios).where(eq(usuarios.email, email)).limit(1);
          if (dbUser && await compare(senha, dbUser.senhaHash)) {
            await createSession(dbUser.id);
          }
        }
      } catch {}
      return response;
    }

    // 2. THEN: try database for non-fallback users (users who signed up via "Testar grátis")
    try {
      const { isDbConfigured } = await import("@/db");
      if (isDbConfigured()) {
        const { compare } = await import("bcryptjs");
        const { eq } = await import("drizzle-orm");
        const { db } = await import("@/db");
        const { usuarios } = await import("@/db/schema");
        const { createSession } = await import("@/lib/auth");

        const [dbUser] = await db.select().from(usuarios).where(eq(usuarios.email, email)).limit(1);
        if (dbUser && await compare(senha, dbUser.senhaHash)) {
          if (!dbUser.acessoAtivo) {
            return NextResponse.json({ error: "Acesso suspenso." }, { status: 403 });
          }
          await createSession(dbUser.id);
          return NextResponse.json({ ok: true, nome: dbUser.nome, plano: dbUser.plano });
        }
      }
    } catch (dbError) {
      console.error("DB login error:", dbError);
    }

    return NextResponse.json({ error: "Email ou senha incorretos." }, { status: 401 });
  } catch {
    return NextResponse.json({ error: "Não foi possível entrar agora." }, { status: 500 });
  }
}
