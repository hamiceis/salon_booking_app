import { useState, useEffect, useId } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Link, useRouter } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { toast } from "sonner";
import { Loader2, Scissors, Sparkles, ArrowLeft } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "A senha deve ter no mínimo 6 caracteres"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function Login() {
  const { login, user } = useAuth(); // Get user from auth
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const emailId = useId();
  const passwordId = useId();

  // Auto-redirect if already logged in
  useEffect(() => {
    if (user) {
      router.navigate({ to: "/admin" });
    }
  }, [user, router]);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setIsLoading(true);
    try {
      await login(values.email, values.password);
      toast.success("Login realizado com sucesso!");
      router.navigate({ to: "/admin" });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao realizar login",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 dark:bg-zinc-950 font-sans selection:bg-rose-200 selection:text-rose-900">
      {/* Left Side - Brand & Imagery */}
      <div className="hidden md:flex md:w-1/2 relative overflow-hidden flex-col justify-center items-center p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-zinc-900 to-rose-950"></div>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>

        <div className="relative z-10 w-full max-w-md text-center">
          <div className="flex justify-center mb-8">
            <div className="relative flex items-center justify-center w-24 h-24 bg-gradient-to-br from-rose-400 to-rose-600 rounded-3xl shadow-2xl shadow-rose-500/40">
              <Scissors className="w-12 h-12 text-white absolute transform -rotate-45" />
              <Sparkles className="w-6 h-6 text-rose-200 absolute top-3 right-3" />
            </div>
          </div>
          <h1 className="text-5xl font-extrabold text-white tracking-tight mb-6">
            Salão Elegante
          </h1>
          <p className="text-xl text-slate-300 font-medium leading-relaxed max-w-sm mx-auto">
            Acesso exclusivo ao painel corporativo. Gerencie agendamentos,
            serviços e métricas em um só lugar.
          </p>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6 sm:p-12 relative bg-white dark:bg-zinc-950">
        <Link
          to="/"
          className="absolute top-8 left-8 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors flex items-center gap-2 text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar ao Início
        </Link>

        <div className="w-full max-w-md space-y-8 mt-12 md:mt-0">
          <div className="text-center md:text-left">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Bem-vindo(a) de volta
            </h2>
            <p className="text-slate-500 dark:text-slate-400 mt-3 text-lg">
              Insira suas credenciais para acessar o sistema.
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel
                      htmlFor={emailId}
                      className="font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Email Administrativo
                    </FormLabel>
                    <FormControl>
                      <Input
                        id={emailId}
                        placeholder="admin@example.com"
                        className="h-12 bg-slate-50 dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 transition-all focus:ring-2 focus:ring-rose-500/50"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel
                      htmlFor={passwordId}
                      className="font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Senha Segura
                    </FormLabel>
                    <FormControl>
                      <Input
                        id={passwordId}
                        type="password"
                        placeholder="••••••••"
                        className="h-12 bg-slate-50 dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 transition-all focus:ring-2 focus:ring-rose-500/50"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                className="w-full h-12 text-base font-bold bg-rose-500 hover:bg-rose-600 text-white rounded-xl shadow-lg shadow-rose-500/30 hover:shadow-rose-500/50 transition-all active:scale-[0.98]"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Autenticando...
                  </>
                ) : (
                  "Acessar Painel"
                )}
              </Button>
            </form>
          </Form>

          <div className="pt-8 text-center md:text-left text-sm text-slate-500">
            &copy; {new Date().getFullYear()} Salão Elegante. Acesso restrito.
          </div>
        </div>
      </div>
    </div>
  );
}
