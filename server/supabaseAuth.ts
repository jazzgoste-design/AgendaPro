import { createClient } from '@supabase/supabase-js';
import type { Express, RequestHandler } from "express";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { supabaseStorage as storage } from "./supabaseStorage";

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000;
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: true,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  return session({
    secret: process.env.SESSION_SECRET || 'your-secret-key-change-in-production',
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: sessionTtl,
    },
  });
}

export async function setupSupabaseAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());

  app.get("/api/config/supabase", (_req, res) => {
    res.json({
      url: process.env.SUPABASE_URL,
      anonKey: process.env.SUPABASE_ANON_KEY,
    });
  });

  app.post("/api/auth/signup", async (req, res) => {
    try {
      const { email, password, firstName, lastName } = req.body;

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: firstName,
            last_name: lastName,
          },
        },
      });

      if (error) {
        return res.status(400).json({ message: error.message });
      }

      if (data.user) {
        await storage.upsertUser({
          id: data.user.id,
          email: data.user.email || null,
          firstName: firstName || null,
          lastName: lastName || null,
          profileImageUrl: null,
        });
      }

      res.json({ 
        message: "Cadastro realizado! Verifique seu email para confirmar.",
        user: data.user 
      });
    } catch (error) {
      console.error("Signup error:", error);
      res.status(500).json({ message: "Erro ao criar conta" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return res.status(401).json({ message: error.message });
      }

      if (data.user && data.session) {
        (req.session as any).supabaseUser = {
          id: data.user.id,
          email: data.user.email,
          accessToken: data.session.access_token,
          refreshToken: data.session.refresh_token,
          expiresAt: data.session.expires_at,
        };

        await storage.upsertUser({
          id: data.user.id,
          email: data.user.email || null,
          firstName: data.user.user_metadata?.first_name || null,
          lastName: data.user.user_metadata?.last_name || null,
          profileImageUrl: data.user.user_metadata?.avatar_url || null,
        });
      }

      res.json({ 
        message: "Login realizado com sucesso!",
        user: data.user 
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Erro ao fazer login" });
    }
  });

  app.post("/api/auth/logout", async (req, res) => {
    try {
      const sessionData = (req.session as any).supabaseUser;
      
      if (sessionData?.accessToken) {
        await supabase.auth.signOut();
      }

      req.session.destroy((err) => {
        if (err) {
          console.error("Session destroy error:", err);
        }
        res.clearCookie('connect.sid');
        res.json({ message: "Logout realizado com sucesso!" });
      });
    } catch (error) {
      console.error("Logout error:", error);
      res.status(500).json({ message: "Erro ao fazer logout" });
    }
  });

  app.get("/api/auth/user", async (req, res) => {
    try {
      const sessionData = (req.session as any).supabaseUser;

      if (!sessionData?.id) {
        return res.status(401).json({ message: "Não autenticado" });
      }

      const user = await storage.getUser(sessionData.id);
      
      if (!user) {
        return res.status(401).json({ message: "Usuário não encontrado" });
      }

      res.json(user);
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ message: "Erro ao buscar usuário" });
    }
  });

  app.post("/api/auth/reset-password", async (req, res) => {
    try {
      const { email } = req.body;

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${req.protocol}://${req.get('host')}/reset-password`,
      });

      if (error) {
        return res.status(400).json({ message: error.message });
      }

      res.json({ message: "Email de recuperação enviado!" });
    } catch (error) {
      console.error("Reset password error:", error);
      res.status(500).json({ message: "Erro ao enviar email de recuperação" });
    }
  });

  app.post("/api/auth/update-password", async (req, res) => {
    try {
      const { password, accessToken } = req.body;

      const { error } = await supabase.auth.updateUser(
        { password },
      );

      if (error) {
        return res.status(400).json({ message: error.message });
      }

      res.json({ message: "Senha atualizada com sucesso!" });
    } catch (error) {
      console.error("Update password error:", error);
      res.status(500).json({ message: "Erro ao atualizar senha" });
    }
  });
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  const sessionData = (req.session as any).supabaseUser;

  if (!sessionData?.id) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const now = Math.floor(Date.now() / 1000);
  if (sessionData.expiresAt && now > sessionData.expiresAt) {
    try {
      const { data, error } = await supabase.auth.refreshSession({
        refresh_token: sessionData.refreshToken,
      });

      if (error || !data.session) {
        return res.status(401).json({ message: "Session expired" });
      }

      (req.session as any).supabaseUser = {
        ...sessionData,
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token,
        expiresAt: data.session.expires_at,
      };
    } catch (error) {
      return res.status(401).json({ message: "Unauthorized" });
    }
  }

  (req as any).user = { claims: { sub: sessionData.id } };
  next();
};
