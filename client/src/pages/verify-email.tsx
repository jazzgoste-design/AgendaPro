import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import logo from "@assets/generated_images/minimalist_geometric_logo_for_agendapro.png";
import { Loader2, CheckCircle, XCircle } from "lucide-react";

export default function VerifyEmailPage() {
  const [, navigate] = useLocation();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const verifyEmail = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const token = urlParams.get("token");

      if (!token) {
        setStatus("error");
        setMessage("Token de verificação não encontrado");
        return;
      }

      try {
        const res = await fetch("/api/auth/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });

        const data = await res.json();

        if (res.ok) {
          setStatus("success");
          setMessage(data.message);
        } else {
          setStatus("error");
          setMessage(data.message || "Erro ao verificar email");
        }
      } catch (err) {
        setStatus("error");
        setMessage("Erro ao conectar com o servidor");
      }
    };

    verifyEmail();
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md" data-testid="card-verify-email">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            {status === "loading" && (
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
              </div>
            )}
            {status === "success" && (
              <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
            )}
            {status === "error" && (
              <div className="w-16 h-16 rounded-full bg-destructive/20 flex items-center justify-center">
                <XCircle className="w-8 h-8 text-destructive" />
              </div>
            )}
          </div>
          
          <CardTitle className="text-2xl" data-testid="text-verify-title">
            {status === "loading" && "Verificando email..."}
            {status === "success" && "Email verificado!"}
            {status === "error" && "Erro na verificação"}
          </CardTitle>
          
          <CardDescription data-testid="text-verify-message">
            {message || (status === "loading" ? "Aguarde enquanto verificamos seu email..." : "")}
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          {status !== "loading" && (
            <Link href="/login">
              <Button 
                className="w-full bg-primary text-black hover:bg-primary/90 font-bold" 
                data-testid="button-go-to-login"
              >
                {status === "success" ? "Fazer Login" : "Voltar para Login"}
              </Button>
            </Link>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
