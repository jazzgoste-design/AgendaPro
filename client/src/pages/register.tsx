import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import logo from "@assets/generated_images/agendapro_logo_novo.png";
import calendarImage from "@assets/stock_images/calendar_scheduling__3e6875fc.jpg";
import { Loader2, ArrowLeft, Check } from "lucide-react";

export default function RegisterPage() {
  const [, navigate] = useLocation();
  const { signup, isSignupLoading } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("As senhas não coincidem");
      return;
    }

    if (password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres");
      return;
    }
    
    try {
      await signup({ email, password, firstName, lastName });
      setSuccess(true);
    } catch (err: any) {
      setError(err?.message || "Erro ao criar conta. Tente novamente.");
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex flex-col items-center justify-center p-4">
        <Card className="w-full max-w-md bg-slate-900 dark:bg-slate-900 border-slate-800 dark:border-slate-800" data-testid="card-register-success">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center">
                <Check className="w-8 h-8 text-green-500" />
              </div>
            </div>
            <CardTitle className="text-2xl text-white dark:text-white" data-testid="text-success-title">Conta criada com sucesso!</CardTitle>
            <CardDescription className="text-gray-400 dark:text-gray-400">
              Enviamos um email de confirmação para <strong>{email}</strong>. 
              Verifique sua caixa de entrada e clique no link para ativar sua conta.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/login">
              <Button className="w-full bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 font-bold" data-testid="button-go-to-login">
                Ir para Login
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex items-center justify-center p-4">
      <Link href="/">
        <Button variant="ghost" className="absolute top-4 left-4 gap-2 text-slate-900 dark:text-white dark:hover:text-gray-300">
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </Button>
      </Link>

      <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-8 items-center">
        {/* Imagem */}
        <div className="hidden lg:block">
          <img src={calendarImage} alt="Agendamento" className="rounded-2xl shadow-2xl w-full h-auto" />
        </div>

        {/* Formulário */}
        <Card className="w-full max-w-md mx-auto lg:mx-0 bg-slate-900 dark:bg-slate-900 border-slate-800 dark:border-slate-800" data-testid="card-register">
          <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <img src={logo} alt="AgendaPro" className="w-16 h-16 rounded-lg" />
          </div>
          <CardTitle className="text-2xl text-white dark:text-white" data-testid="text-register-title">Criar sua conta</CardTitle>
          <CardDescription className="text-gray-400 dark:text-gray-400">
            Preencha os dados abaixo para começar a usar o AgendaPro
          </CardDescription>
          </CardHeader>
          <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-md bg-red-900/30 text-red-400 text-sm border border-red-800" data-testid="text-register-error">
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName" className="text-gray-300 dark:text-gray-300">Nome</Label>
                <Input
                  id="firstName"
                  type="text"
                  placeholder="João"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="bg-slate-800 dark:bg-slate-800 border-slate-700 dark:border-slate-700 text-white placeholder-gray-500"
                  data-testid="input-first-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName" className="text-gray-300 dark:text-gray-300">Sobrenome</Label>
                <Input
                  id="lastName"
                  type="text"
                  placeholder="Silva"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="bg-slate-800 dark:bg-slate-800 border-slate-700 dark:border-slate-700 text-white placeholder-gray-500"
                  data-testid="input-last-name"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-300 dark:text-gray-300">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-slate-800 dark:bg-slate-800 border-slate-700 dark:border-slate-700 text-white placeholder-gray-500"
                data-testid="input-email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-300 dark:text-gray-300">Senha</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="bg-slate-800 dark:bg-slate-800 border-slate-700 dark:border-slate-700 text-white placeholder-gray-500"
                data-testid="input-password"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-gray-300 dark:text-gray-300">Confirmar Senha</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="bg-slate-800 dark:bg-slate-800 border-slate-700 dark:border-slate-700 text-white placeholder-gray-500"
                data-testid="input-confirm-password"
              />
            </div>

            <Button 
              type="submit" 
              className="w-full bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 font-bold"
              disabled={isSignupLoading}
              data-testid="button-register"
            >
              {isSignupLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Criando conta...
                </>
              ) : (
                "Criar Conta"
              )}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-400 dark:text-gray-400">
            Já tem uma conta?{" "}
            <Link href="/login">
              <Button variant="link" className="p-0 h-auto text-blue-400 hover:text-blue-300" data-testid="link-login">
                Entrar
              </Button>
            </Link>
          </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
