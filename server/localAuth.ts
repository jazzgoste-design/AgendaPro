import { randomBytes, pbkdf2Sync } from "crypto";
import type { Express, RequestHandler } from "express";
import session from "express-session";
import connectPg from "connect-pg-simple";
import jwt from "jsonwebtoken";
import { storage } from "./storage";
import { db } from "./db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";
import { createClient } from "@supabase/supabase-js";
import { authMiddleware } from "./middlewares/authMiddleware";
import { sendPasswordResetEmail, sendEmailVerification } from "./email";

const JWT_SECRET = process.env.JWT_SECRET || "dev-jwt-secret-key";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

function getSupabaseClient() {
  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }
  return createClient(supabaseUrl, supabaseAnonKey);
}

function hashPassword(password: string, salt: string): string {
  return pbkdf2Sync(password, salt, 10000, 64, "sha512").toString("hex");
}

function generateSalt(): string {
  return randomBytes(16).toString("hex");
}

function verifyPassword(password: string, salt: string, hash: string): boolean {
  const testHash = pbkdf2Sync(password, salt, 10000, 64, "sha512").toString("hex");
  return testHash === hash;
}

export function getSession() {
  const sessionSecret = process.env.SESSION_SECRET;
  if (!sessionSecret && process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET must be set in production');
  }
  
  const sessionTtl = 7 * 24 * 60 * 60 * 1000;
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: true,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  return session({
    secret: sessionSecret || 'dev-secret-key-' + Math.random().toString(36),
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: sessionTtl,
    },
  });
}

export async function setupLocalAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());

  app.post("/api/auth/signup", async (req, res) => {
    try {
      const { email, password, firstName, lastName } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: "Email e senha são obrigatórios" });
      }

      const supabase = getSupabaseClient();
      
      if (supabase) {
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
            email: data.user.email || email,
            firstName: firstName || null,
            lastName: lastName || null,
          });
        }

        res.json({ 
          message: "Conta criada! Verifique seu email para ativar.",
          requiresVerification: true,
          user: data.user
        });
      } else {
        // Fallback to local auth (should not reach here if Supabase is configured)
        return res.status(500).json({ message: "Supabase não está configurado" });
      }
    } catch (error) {
      console.error("Signup error:", error);
      res.status(500).json({ message: "Erro ao criar conta" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: "Email e senha são obrigatórios" });
      }

      const supabase = getSupabaseClient();
      
      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          return res.status(401).json({ message: "Email ou senha inválidos" });
        }

        if (data.user && data.session) {
          (req.session as any).userId = data.user.id;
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
          });
        }

        res.json({ 
          message: "Login realizado com sucesso!",
          user: data.user 
        });
      } else {
        // Fallback to local auth (should not reach here if Supabase is configured)
        return res.status(500).json({ message: "Supabase não está configurado" });
      }
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Erro ao fazer login" });
    }
  });

  app.post("/api/auth/logout", async (req, res) => {
    try {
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
      const userId = (req.session as any).userId;

      if (!userId) {
        return res.status(401).json({ message: "Não autenticado" });
      }

      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(401).json({ message: "Usuário não encontrado" });
      }

      res.json(user);
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ message: "Erro ao buscar usuário" });
    }
  });

  app.get("/api/auth/me", authMiddleware, async (req, res) => {
    const user = (req as any).user;

    return res.json({
      message: "Você está autenticado",
      user
    });
  });

  app.post("/api/auth/verify-email", async (req, res) => {
    try {
      const { token } = req.body;

      if (!token) {
        return res.status(400).json({ message: "Token é obrigatório" });
      }

      // Verify token
      let decoded: any;
      try {
        decoded = jwt.verify(token, JWT_SECRET);
      } catch (err) {
        return res.status(401).json({ message: "Token inválido ou expirado" });
      }

      if (decoded.type !== "email_verification") {
        return res.status(401).json({ message: "Token inválido" });
      }

      // Update user as verified
      await storage.updateUser(decoded.userId, { emailVerified: true });

      res.json({ message: "Email verificado com sucesso! Agora você pode fazer login." });
    } catch (error) {
      console.error("Verify email error:", error);
      res.status(500).json({ message: "Erro ao verificar email" });
    }
  });

  app.post("/api/auth/resend-verification", async (req, res) => {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({ message: "Email é obrigatório" });
      }

      // For Supabase, we can't check this without direct access, so just send the message
      // Supabase will handle verification internally
      const supabase = getSupabaseClient();
      if (!supabase) {
        return res.status(500).json({ message: "Supabase não está configurado" });
      }

      // Supabase handles resending verification emails
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
      });

      if (error) {
        return res.status(400).json({ message: error.message });
      }

      res.json({ message: "Email de verificação reenviado com sucesso" });
    } catch (error) {
      console.error("Resend verification error:", error);
      res.status(500).json({ message: "Erro ao reenviar verificação" });
    }
  });

  app.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({ message: "Email é obrigatório" });
      }

      const supabase = getSupabaseClient();
      console.log("Supabase client available:", !!supabase, "URL:", !!supabaseUrl, "Key:", !!supabaseAnonKey);
      
      if (supabase) {
        const redirectUrl = `${process.env.FRONTEND_URL || `${req.protocol}://${req.get('host')}`}/reset-password`;
        console.log("Using Supabase for password reset, redirect:", redirectUrl);
        
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: redirectUrl,
        });

        if (error) {
          console.error("Supabase reset password error:", error);
          return res.status(400).json({ message: error.message });
        }

        res.json({ 
          message: "Email de recuperação enviado com sucesso"
        });
      } else {
        console.log("Supabase not available, cannot send password reset email");
        res.status(500).json({ message: "Serviço de email não configurado. Entre em contato com o suporte." });
      }
    } catch (error) {
      console.error("Forgot password error:", error);
      res.status(500).json({ message: "Erro ao processar solicitação" });
    }
  });

  app.post("/api/auth/reset-password", async (req, res) => {
    try {
      const { token, newPassword } = req.body;

      if (!token || !newPassword) {
        return res.status(400).json({ message: "Token e nova senha são obrigatórios" });
      }

      // Verify token
      let decoded: any;
      try {
        decoded = jwt.verify(token, JWT_SECRET);
      } catch (err) {
        return res.status(401).json({ message: "Token inválido ou expirado" });
      }

      if (decoded.type !== "password_reset") {
        return res.status(401).json({ message: "Token inválido" });
      }

      // Update password
      const salt = generateSalt();
      const passwordHash = hashPassword(newPassword, salt);
      const fullHash = `${salt}:${passwordHash}`;

      await db.update(users)
        .set({ passwordHash: fullHash })
        .where(eq(users.id, decoded.userId));

      res.json({ message: "Senha alterada com sucesso" });
    } catch (error) {
      console.error("Reset password error:", error);
      res.status(500).json({ message: "Erro ao redefinir senha" });
    }
  });

  app.get("/api/config/supabase", (_req, res) => {
    if (!supabaseUrl || !supabaseAnonKey) {
      return res.status(404).json({ message: "Supabase not configured" });
    }
    res.json({
      url: supabaseUrl,
      anonKey: supabaseAnonKey,
    });
  });

  app.post("/api/auth/confirm-reset-password", async (req, res) => {
    try {
      const { email, password, accessToken } = req.body;

      if (!email || !password || !accessToken) {
        return res.status(400).json({ message: "Email, senha e token são obrigatórios" });
      }

      // Verify the Supabase access token
      const supabase = getSupabaseClient();
      if (!supabase) {
        return res.status(500).json({ message: "Serviço de autenticação não configurado" });
      }

      // Use the access token to get user info and verify it's valid
      const { data: { user: supabaseUser }, error: authError } = await supabase.auth.getUser(accessToken);
      
      if (authError || !supabaseUser) {
        console.error("Token verification failed:", authError);
        return res.status(401).json({ message: "Token inválido ou expirado" });
      }

      // Verify the email matches the token's user
      if (supabaseUser.email !== email) {
        return res.status(401).json({ message: "Email não corresponde ao token" });
      }

      // Supabase handles password updates via updateUser
      const { error: updateError } = await supabase.auth.updateUser({ password });
      
      if (updateError) {
        return res.status(400).json({ message: updateError.message });
      }

      // Also update the user in storage to sync
      const user = await storage.getUser(supabaseUser.id);
      if (!user) {
        await storage.upsertUser({
          id: supabaseUser.id,
          email: supabaseUser.email || null,
        });
      }

      res.json({ message: "Senha atualizada com sucesso!" });
    } catch (error) {
      console.error("Confirm reset password error:", error);
      res.status(500).json({ message: "Erro ao atualizar senha" });
    }
  });

  app.post("/api/auth/update-password", async (req, res) => {
    try {
      const userId = (req.session as any).userId;
      const { password, currentPassword } = req.body;

      if (!userId) {
        return res.status(401).json({ message: "Não autenticado" });
      }

      if (!password) {
        return res.status(400).json({ message: "Nova senha é obrigatória" });
      }

      if (!currentPassword) {
        return res.status(400).json({ message: "Senha atual é obrigatória" });
      }

      // Verify current password
      const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
      if (!user || !user.passwordHash) {
        return res.status(401).json({ message: "Usuário não encontrado" });
      }

      const [salt, hash] = user.passwordHash.split(":");
      if (!verifyPassword(currentPassword, salt, hash)) {
        return res.status(401).json({ message: "Senha atual incorreta" });
      }

      // Create new password hash
      const newSalt = generateSalt();
      const newPasswordHash = hashPassword(password, newSalt);
      const fullHash = `${newSalt}:${newPasswordHash}`;

      // Update user password
      await db.update(users).set({ passwordHash: fullHash }).where(eq(users.id, userId));

      res.json({ message: "Senha atualizada com sucesso!" });
    } catch (error) {
      console.error("Update password error:", error);
      res.status(500).json({ message: "Erro ao atualizar senha" });
    }
  });
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  const userId = (req.session as any).userId;

  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  (req as any).user = { claims: { sub: userId } };
  next();
};
