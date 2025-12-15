import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendEmailVerification(
  to: string,
  verifyLink: string
) {
  const html = `
    <div style="font-family: Arial, sans-serif; background:#f4f6f8; padding:30px;">
      <div style="max-width:520px; margin:auto; background:#ffffff; padding:30px; border-radius:8px;">
        <h2 style="color:#111827;">Confirme seu email</h2>

        <p style="color:#374151; font-size:14px;">
          Bem-vindo! Para ativar sua conta, confirme seu endereço de email.
        </p>

        <p style="color:#374151; font-size:14px;">
          Clique no botão abaixo para confirmar:
        </p>

        <a href="${verifyLink}"
           style="
             display:inline-block;
             margin-top:20px;
             background:#22c55e;
             color:#ffffff;
             text-decoration:none;
             padding:12px 20px;
             border-radius:6px;
             font-weight:600;
           ">
          Confirmar Email
        </a>

        <p style="margin-top:30px; font-size:12px; color:#6b7280;">
          Se você não criou esta conta, pode ignorar este email.
        </p>

        <p style="font-size:12px; color:#6b7280;">
          Este link expira em 24 horas.
        </p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"AgendaPro" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Confirme seu email - AgendaPro",
    html,
  });
}

export async function sendPasswordResetEmail(
  to: string,
  resetLink: string
) {
  const html = `
    <div style="font-family: Arial, sans-serif; background:#f4f6f8; padding:30px;">
      <div style="max-width:520px; margin:auto; background:#ffffff; padding:30px; border-radius:8px;">
        <h2 style="color:#111827;">Redefinição de senha</h2>

        <p style="color:#374151; font-size:14px;">
          Recebemos uma solicitação para redefinir a senha da sua conta.
        </p>

        <p style="color:#374151; font-size:14px;">
          Clique no botão abaixo para criar uma nova senha:
        </p>

        <a href="${resetLink}"
           style="
             display:inline-block;
             margin-top:20px;
             background:#2563eb;
             color:#ffffff;
             text-decoration:none;
             padding:12px 20px;
             border-radius:6px;
             font-weight:600;
           ">
          Redefinir senha
        </a>

        <p style="margin-top:30px; font-size:12px; color:#6b7280;">
          Se você não solicitou a redefinição de senha, pode ignorar este email.
        </p>

        <p style="font-size:12px; color:#6b7280;">
          Este link expira em 1 hora.
        </p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"Suporte" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Redefinição de senha",
    html,
  });
}
