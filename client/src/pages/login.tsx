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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
      <Link href="/">
        <Button variant="ghost" className="absolute top-4 left-4 gap-2">
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </Button>
      </Link>

      <div className="w-full max-w-4xl grid md:grid-cols-2 gap-8 items-center">
        {/* Imagem */}
        <div className="hidden md:flex items-center justify-center">
          <img src={calendarImage} alt="Agendamento" className="rounded-lg shadow-lg w-full object-cover h-96" />
        </div>

        {/* Formulário */}
        <Card className="w-full" data-testid="card-login">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <img src={logo} alt="AgendaPro" className="w-16 h-16 rounded-lg" />
          </div>
          <CardTitle className="text-2xl" data-testid="text-login-title">Entrar no AgendaPro</CardTitle>
          <CardDescription>
            Digite seu email e senha para acessar sua conta
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm" data-testid="text-login-error">
                {error}
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                data-testid="input-email"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="password">Senha</Label>
                <Link href="/forgot-password">
                  <Button type="button" variant="link" className="p-0 h-auto text-sm" data-testid="link-forgot-password">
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
                data-testid="input-password"
              />
            </div>

            <Button 
              type="submit" 
              className="w-full bg-primary text-black hover:bg-primary/90 font-bold"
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

          <div className="mt-6 text-center text-sm text-muted-foreground">
            Não tem uma conta?{" "}
            <Link href="/register">
              <Button variant="link" className="p-0 h-auto" data-testid="link-register">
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
