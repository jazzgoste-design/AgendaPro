import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import logo from "@assets/generated_images/agendapro_logo_novo.png";
import calendarImage from "@assets/stock_images/calendar_scheduling__3e6875fc.jpg";
import { Loader2, ArrowLeft } from "lucide-react";

export default function LoginPage() {
  const [, navigate] = useLocation();
  const { login, isLoginLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    try {
      await login({ email, password });
      navigate("/dashboard");
    } catch (err: any) {
      setError(err?.message || "Erro ao fazer login. Verifique suas credenciais.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex items-center justify-center p-4">
      <Link href="/">
        <Button variant="ghost" className="absolute top-4 left-4 gap-2 text-white hover:text-gray-300">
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
        <Card className="w-full max-w-md mx-auto lg:mx-0 bg-slate-900 dark:bg-slate-900 border-slate-800 dark:border-slate-800" data-testid="card-login">
          <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <img src={logo} alt="AgendaPro" className="w-16 h-16 rounded-lg" />
          </div>
          <CardTitle className="text-2xl text-white dark:text-white" data-testid="text-login-title">Entrar no AgendaPro</CardTitle>
          <CardDescription className="text-gray-400 dark:text-gray-400">
            Digite seu email e senha para acessar sua conta
          </CardDescription>
          </CardHeader>
          <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-md bg-red-900/30 text-red-400 text-sm border border-red-800" data-testid="text-login-error">
                {error}
              </div>
            )}
            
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
              <div className="flex justify-between items-center">
                <Label htmlFor="password" className="text-gray-300 dark:text-gray-300">Senha</Label>
                <Link href="/forgot-password">
                  <Button type="button" variant="link" className="p-0 h-auto text-sm text-blue-400 hover:text-blue-300" data-testid="link-forgot-password">
                    Esqueceu a senha?
                  </Button>
                </Link>
              </div>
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

            <Button 
              type="submit" 
              className="w-full bg-blue-600 text-white hover:bg-blue-700 font-bold"
              disabled={isLoginLoading}
              data-testid="button-login"
            >
              {isLoginLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Entrando...
                </>
              ) : (
                "Entrar"
              )}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-400 dark:text-gray-400">
            Não tem uma conta?{" "}
            <Link href="/register">
              <Button variant="link" className="p-0 h-auto text-blue-400 hover:text-blue-300" data-testid="link-register">
                Criar conta
              </Button>
            </Link>
          </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
