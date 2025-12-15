import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { db } from "../db";
import { usersCustom, passwordResetTokens } from "../db/schema";
import { eq } from "drizzle-orm";
import { sendPasswordResetEmail } from "../services/email";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET as string;

router.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email e senha são obrigatórios" });
    }

    const existingUser = await db
      .select()
      .from(usersCustom)
      .where(eq(usersCustom.email, email));

    if (existingUser.length > 0) {
      return res.status(400).json({ error: "Usuário já existe" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await db.insert(usersCustom).values({
      email,
      passwordHash
    });

    return res.json({ message: "Usuário criado com sucesso" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Erro ao registrar usuário" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const users = await db
      .select()
      .from(usersCustom)
      .where(eq(usersCustom.email, email));

    if (users.length === 0) {
      return res.status(401).json({ error: "Credenciais inválidas" });
    }

    const user = users[0];

    const passwordMatch = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatch) {
      return res.status(401).json({ error: "Credenciais inválidas" });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      message: "Login realizado com sucesso",
      token
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Erro no login" });
  }
});

router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    const users = await db
      .select()
      .from(usersCustom)
      .where(eq(usersCustom.email, email));

    if (users.length === 0) {
      return res.json({ message: "Se existir, enviaremos instruções" });
    }

    const user = users[0];
    const token = crypto.randomBytes(32).toString("hex");

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1);

    await db.insert(passwordResetTokens).values({
      userId: user.id,
      token,
      expiresAt
    });

    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

    await sendPasswordResetEmail(email, resetLink);

    return res.json({
      message: "Token de recuperação gerado",
      token
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Erro ao recuperar senha" });
  }
});

router.post("/reset-password", async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    const tokens = await db
      .select()
      .from(passwordResetTokens)
      .where(eq(passwordResetTokens.token, token));

    if (tokens.length === 0) {
      return res.status(400).json({ error: "Token inválido" });
    }

    const resetToken = tokens[0];

    if (new Date() > resetToken.expiresAt) {
      return res.status(400).json({ error: "Token expirado" });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await db
      .update(usersCustom)
      .set({ passwordHash })
      .where(eq(usersCustom.id, resetToken.userId));

    await db
      .delete(passwordResetTokens)
      .where(eq(passwordResetTokens.id, resetToken.id));

    return res.json({ message: "Senha alterada com sucesso" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Erro ao redefinir senha" });
  }
});

export default router;
