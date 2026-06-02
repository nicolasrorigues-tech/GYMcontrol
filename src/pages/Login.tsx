import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dumbbell, Loader2, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { toast } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";

const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Senha deve ter ao menos 6 caracteres"),
});

const resetSchema = z.object({
  email: z.string().email("Email inválido"),
});

const recoverySchema = z
  .object({
    password: z.string().min(6, "Senha deve ter ao menos 6 caracteres"),
    confirmPassword: z.string().min(6, "Confirme a senha"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem",
    path: ["confirmPassword"],
  });

type LoginFormData = z.infer<typeof loginSchema>;
type ResetFormData = z.infer<typeof resetSchema>;
type RecoveryFormData = z.infer<typeof recoverySchema>;

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const resetForm = useForm<ResetFormData>({
    resolver: zodResolver(resetSchema),
    defaultValues: { email: "" },
  });

  const recoveryForm = useForm<RecoveryFormData>({
    resolver: zodResolver(recoverySchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const hashParams = new URLSearchParams(location.hash.replace(/^#/, ""));

    const type = searchParams.get("type") || hashParams.get("type");
    const accessToken =
      searchParams.get("access_token") ||
      searchParams.get("token") ||
      hashParams.get("access_token") ||
      hashParams.get("token");
    const refreshToken =
      searchParams.get("refresh_token") || hashParams.get("refresh_token");

    if (type === "recovery" && accessToken) {
      setShowNewPassword(true);
      setShowReset(false);
      (async () => {
        if (!accessToken) {
          toast({
            variant: "destructive",
            title: "Link incompleto",
            description: "O link de recuperação não contém os tokens necessários.",
          });
          return;
        }

        if (refreshToken) {
          const { data, error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (error) {
            console.error("Erro ao processar link de recuperação:", error);
            toast({
              variant: "destructive",
              title: "Link inválido",
              description:
                "Não foi possível processar o link de recuperação. Tente novamente.",
            });
          } else {
            console.log("Sessão de recuperação:", data);
          }
        } else {
          console.warn("Recuperação sem refresh token; apenas exibindo formulário de nova senha.");
        }
      })();
    }
  }, [location]);

  async function onLogin(data: LoginFormData) {
    setIsLoading(true);
    const result = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    // Log full response for debugging
    // eslint-disable-next-line no-console
    console.log("signInWithPassword result:", result);

    const { error } = result;

    if (error) {
      toast({
        variant: "destructive",
        title: "Erro ao entrar",
        description: `${error.status ?? ""} ${error.message}`.trim(),
      });
    } else {
      toast({ title: "Bem-vindo de volta! 💪", description: "Login realizado com sucesso." });
      navigate("/dashboard");
    }
    setIsLoading(false);
  }

  async function onResetPassword(data: ResetFormData) {
    setResetLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
      redirectTo: `${window.location.origin}/login?type=recovery`,
    });

    if (error) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: error.message,
      });
    } else {
      toast({
        title: "Email enviado! 📧",
        description: "Verifique sua caixa de entrada para redefinir a senha.",
      });
      setShowReset(false);
      resetForm.reset();
    }
    setResetLoading(false);
  }

  async function onUpdatePassword(data: RecoveryFormData) {
    setIsUpdatingPassword(true);

    const { error } = await supabase.auth.updateUser({
      password: data.password,
    });

    if (error) {
      toast({
        variant: "destructive",
        title: "Erro ao redefinir",
        description: error.message,
      });
    } else {
      toast({
        title: "Senha redefinida! 🔐",
        description: "Você pode entrar com a nova senha agora.",
      });
      navigate("/login");
    }

    setIsUpdatingPassword(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-50 via-white to-indigo-50 p-4">
      <Toaster />
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg mb-4">
            <Dumbbell className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">GYMcontrol</h1>
          <p className="text-gray-500 mt-1">Registre seus treinos semanais</p>
        </div>

        {!showReset && !showNewPassword ? (
          <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="space-y-1 pb-4">
              <CardTitle className="text-2xl font-bold text-center">Entrar</CardTitle>
              <CardDescription className="text-center">
                Acesse sua conta para gerenciar seus treinos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...loginForm}>
                <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
                  <FormField
                    control={loginForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                              {...field}
                              type="email"
                              placeholder="seu@email.com"
                              className="pl-10"
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={loginForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Senha</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                              {...field}
                              type={showPassword ? "text" : "password"}
                              placeholder="••••••••"
                              className="pl-10 pr-10"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowReset(true)}
                      className="text-sm text-violet-600 hover:text-violet-800 hover:underline transition-colors"
                    >
                      Esqueceu a senha?
                    </button>
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-medium py-2.5 h-11"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Entrando...
                      </>
                    ) : (
                      "Entrar"
                    )}
                  </Button>
                </form>
              </Form>
              <div className="mt-4 text-center text-sm text-gray-600">
                Não tem conta?{" "}
                <Link
                  to="/signup"
                  className="text-violet-600 hover:text-violet-800 font-medium hover:underline transition-colors"
                >
                  Criar conta
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : showNewPassword ? (
          <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="space-y-1 pb-4">
              <CardTitle className="text-2xl font-bold text-center">Definir Nova Senha</CardTitle>
              <CardDescription className="text-center">
                Escolha uma nova senha para acessar sua conta.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={recoveryForm.handleSubmit(onUpdatePassword)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="new-password">Nova Senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="new-password"
                      {...recoveryForm.register("password")}
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      className="pl-10 pr-10"
                      autoComplete="new-password"
                    />
                  </div>
                  {recoveryForm.formState.errors.password && (
                    <p className="text-xs text-red-500">
                      {recoveryForm.formState.errors.password.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirmar Senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="confirm-password"
                      {...recoveryForm.register("confirmPassword")}
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      className="pl-10 pr-10"
                      autoComplete="new-password"
                    />
                  </div>
                  {recoveryForm.formState.errors.confirmPassword && (
                    <p className="text-xs text-red-500">
                      {recoveryForm.formState.errors.confirmPassword.message}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-sm text-violet-600 hover:text-violet-800 hover:underline transition-colors"
                >
                  {showPassword ? "Ocultar senha" : "Mostrar senha"}
                </button>
                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-medium h-11"
                  disabled={isUpdatingPassword}
                >
                  {isUpdatingPassword ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    "Salvar nova senha"
                  )}
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    setShowNewPassword(false);
                    setShowReset(false);
                  }}
                  className="w-full text-sm text-gray-500 hover:text-gray-700 transition-colors"
                >
                  ← Voltar ao login
                </button>
              </form>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="space-y-1 pb-4">
              <CardTitle className="text-2xl font-bold text-center">Recuperar Senha</CardTitle>
              <CardDescription className="text-center">
                Enviaremos um link de redefinição para seu email
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={resetForm.handleSubmit(onResetPassword)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="reset-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="reset-email"
                      {...resetForm.register("email")}
                      type="email"
                      placeholder="seu@email.com"
                      className="pl-10"
                      autoComplete="email"
                    />
                  </div>
                  {resetForm.formState.errors.email && (
                    <p className="text-xs text-red-500">
                      {resetForm.formState.errors.email.message}
                    </p>
                  )}
                </div>
                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-medium h-11"
                  disabled={resetLoading}
                >
                  {resetLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    "Enviar Link"
                  )}
                </Button>
                <button
                  type="button"
                  onClick={() => setShowReset(false)}
                  className="w-full text-sm text-gray-500 hover:text-gray-700 transition-colors"
                >
                  ← Voltar ao login
                </button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
