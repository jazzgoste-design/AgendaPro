import { Router } from "express";
import { db } from "../db";
import { usersCustom, passwordResetTokens } from "../db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcrypt";
import { randomUUID } from "crypto";

const router = Router();

/* ----------------------- CADASTRO ----------------------- */
router.post("/signup", async (req, res) => {
  const { email, password } = req.body;

  const hash = await bcrypt.hash(password, 10);

  try {
    await db.insert(usersCustom).values({
      id: randomUUID(),
      email,
      passwordHash: hash,
    });

    res.json({ message: "Usuário criado com sucesso!" });
  } catch (err) {
    res.status(400).json({ error: "Erro ao criar usuário", details: err });
  }
});

/* ----------------------- LOGIN ----------------------- */
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const [user] = await db
    .select()
    .from(usersCustom)
    .where(eq(usersCustom.email, email));

  if (!user)
    return res.status(400).json({ error: "Usuário não encontrado" });

  const valid = await bcrypt.compare(password, user.passwordHash);

  if (!valid)
    return res.status(400).json({ error: "Senha incorreta" });

  res.json({
    message: "Login bem sucedido",
    userId: user.id,
  });
});

/* ----------------------- RESET DE SENHA ----------------------- */
router.post("/forgot-password", async (req, res) => {
  const { email } = req.body;

  const [user] = await db
    .select()
    .from(usersCustom)
    .where(eq(usersCustom.email, email));

  if (!user)
    return res.status(400).json({ error: "Usuário não encontrado" });

  const token = randomUUID();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 15); // 15 min

  await db.insert(passwordResetTokens).values({
    id: randomUUID(),
    userId: user.id,
    token,
    expiresAt,
  });

  // Aqui você envia o token por e-mail ou WhatsApp
  res.json({
    message: "Token criado. Envie isso ao usuário.",
    token,
  });
});

/* ----------------------- USAR TOKEN PARA NOVA SENHA ----------------------- */
router.post("/reset-password", async (req, res) => {
  const { token, newPassword } = req.body;

  const [entry] = await db
    .select()
    .from(passwordResetTokens)
    .where(eq(passwordResetTokens.token, token));

  if (!entry)
    return res.status(400).json({ error: "Token inválido" });

  if (new Date(entry.expiresAt) < new Date())
    return res.status(400).json({ error: "Token expirado" });

  const hash = await bcrypt.hash(newPassword, 10);

  await db
    .update(usersCustom)
    .set({ passwordHash: hash })
    .where(eq(usersCustom.id, entry.userId));

  res.json({ message: "Senha alterada com sucesso!" });
});

export default router;
