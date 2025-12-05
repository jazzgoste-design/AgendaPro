import { createHash, randomBytes, pbkdf2Sync } from "crypto";
import type { Express, RequestHandler } from "express";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";
import { db } from "./db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";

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

      // Check if user already exists
      const existingUsers = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (existingUsers.length > 0) {
        return res.status(400).json({ message: "Este email já está em uso" });
      }

      // Create password hash
      const salt = generateSalt();
      const passwordHash = hashPassword(password, salt);
      const fullHash = `${salt}:${passwordHash}`;

      // Create user
      const [newUser] = await db.insert(users).values({
        email,
        passwordHash: fullHash,
        firstName: firstName || null,
        lastName: lastName || null,
      }).returning();

      // Set up session
      (req.session as any).userId = newUser.id;

      res.json({ 
        message: "Cadastro realizado com sucesso!",
        user: {
          id: newUser.id,
          email: newUser.email,
          firstName: newUser.firstName,
          lastName: newUser.lastName,
        }
      });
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

      // Find user
      const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (!user || !user.passwordHash) {
        return res.status(401).json({ message: "Email ou senha inválidos" });
      }

      // Verify password
      const [salt, hash] = user.passwordHash.split(":");
      if (!verifyPassword(password, salt, hash)) {
        return res.status(401).json({ message: "Email ou senha inválidos" });
      }

      // Set up session
      (req.session as any).userId = user.id;

      res.json({ 
        message: "Login realizado com sucesso!",
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
        }
      });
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

  app.post("/api/auth/reset-password", async (req, res) => {
    try {
      const { email } = req.body;

      // In a real app, you would send an email here
      // For now, just return a success message
      res.json({ message: "Se este email existir, você receberá instruções para redefinir sua senha." });
    } catch (error) {
      console.error("Reset password error:", error);
      res.status(500).json({ message: "Erro ao enviar email de recuperação" });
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
