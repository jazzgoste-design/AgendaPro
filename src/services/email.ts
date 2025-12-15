import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendPasswordResetEmail(to: string, resetLink: string): Promise<void> {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to,
    subject: "Recuperação de Senha",
    html: `
      <h1>Recuperação de Senha</h1>
      <p>Você solicitou a recuperação de sua senha.</p>
      <p>Clique no link abaixo para redefinir sua senha:</p>
      <a href="${resetLink}">${resetLink}</a>
      <p>Este link expira em 1 hora.</p>
      <p>Se você não solicitou esta recuperação, ignore este email.</p>
    `,
  };

  await transporter.sendMail(mailOptions);
}
