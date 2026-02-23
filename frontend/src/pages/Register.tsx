import { useState, useId } from "react";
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
import { Loader2, Scissors, Sparkles, ArrowLeft, UserPlus } from "lucide-react";
import { api } from "@/lib/api";
import { signInWithGoogle } from "@/lib/auth-client";

const GoogleIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);

const registerSchema = z
  .object({
    name: z.string().min(2, "O nome deve ter no mínimo 2 caracteres"),
    email: z.string().email("Email inválido"),
    phone: z.string().optional(),
    password: z.string().min(6, "A senha deve ter no mínimo 6 caracteres"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem",
    path: ["confirmPassword"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function Register() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const nameId = useId();
  const emailId = useId();
  const phoneId = useId();
  const passwordId = useId();
  const confirmPasswordId = useId();

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  });

  const handleSubmit = async (values: RegisterFormValues) => {
    setIsLoading(true);
    try {
      await api.post("/auth-legacy/register", {
        name: values.name,
        email: values.email,
        phone: values.phone || undefined,
        password: values.password,
      });
      toast.success("Conta criada com sucesso! Bem-vindo(a)!");
      router.navigate({ to: "/minha-conta" });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Erro ao criar conta";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 dark:bg-zinc-950 font-sans selection:bg-rose-200 selection:text-rose-900">
      {/* Left Side - Brand & Imagery */}
      <div className="hidden md:flex md:w-1/2 relative overflow-hidden flex-col justify-center items-center p-12">
        <div className="absolute inset-0 bg-linear-to-br from-rose-600 via-rose-700 to-slate-900"></div>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>

        <div className="relative z-10 w-full max-w-md text-center">
          <div className="flex justify-center mb-8">
            <div className="relative flex items-center justify-center w-24 h-24 bg-white/10 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20">
              <Scissors className="w-12 h-12 text-white absolute transform -rotate-45" />
              <Sparkles className="w-6 h-6 text-rose-200 absolute top-3 right-3" />
            </div>
          </div>
          <h1 className="text-5xl font-extrabold text-white tracking-tight mb-6">
            Salão Elegante
          </h1>
          <p className="text-xl text-rose-100 font-medium leading-relaxed max-w-sm mx-auto">
            Crie sua conta e acompanhe todos os seus agendamentos em um só
            lugar.
          </p>

          <div className="mt-12 flex flex-col gap-4 text-left max-w-xs mx-auto">
            <div className="flex items-center gap-3 text-white/80">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-sm font-bold">
                1
              </div>
              <span className="text-sm">Agende sem precisar de login</span>
            </div>
            <div className="flex items-center gap-3 text-white/80">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-sm font-bold">
                2
              </div>
              <span className="text-sm">Crie sua conta com o mesmo email</span>
            </div>
            <div className="flex items-center gap-3 text-white/80">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-sm font-bold">
                3
              </div>
              <span className="text-sm">
                Acompanhe seus agendamentos automaticamente
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Register Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6 sm:p-12 relative bg-white dark:bg-zinc-950">
        <Link
          to="/"
          className="absolute top-8 left-8 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors flex items-center gap-2 text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar ao Início
        </Link>

        <div className="w-full max-w-md space-y-8 mt-12 md:mt-0">
          <div className="text-center md:text-left">
            <div className="flex items-center gap-3 mb-4 justify-center md:justify-start">
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-500/10 flex items-center justify-center">
                <UserPlus className="w-5 h-5 text-rose-600 dark:text-rose-400" />
              </div>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Criar Conta
              </h2>
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-lg">
              Preencha seus dados para começar a acompanhar seus agendamentos.
            </p>
          </div>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
              className="space-y-5"
            >
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel
                      htmlFor={nameId}
                      className="font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Nome Completo
                    </FormLabel>
                    <FormControl>
                      <Input
                        id={nameId}
                        placeholder="Seu nome"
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
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel
                      htmlFor={emailId}
                      className="font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Email
                    </FormLabel>
                    <FormControl>
                      <Input
                        id={emailId}
                        placeholder="seu@email.com"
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
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel
                      htmlFor={phoneId}
                      className="font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Telefone{" "}
                      <span className="text-slate-400 font-normal">
                        (opcional)
                      </span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        id={phoneId}
                        placeholder="(11) 99999-9999"
                        className="h-12 bg-slate-50 dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 transition-all focus:ring-2 focus:ring-rose-500/50"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel
                        htmlFor={passwordId}
                        className="font-semibold text-slate-700 dark:text-slate-300"
                      >
                        Senha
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
                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel
                        htmlFor={confirmPasswordId}
                        className="font-semibold text-slate-700 dark:text-slate-300"
                      >
                        Confirmar Senha
                      </FormLabel>
                      <FormControl>
                        <Input
                          id={confirmPasswordId}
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
              </div>

              <Button
                type="submit"
                className="w-full h-12 text-base font-bold bg-rose-500 hover:bg-rose-600 text-white rounded-xl shadow-lg shadow-rose-500/30 hover:shadow-rose-500/50 transition-all active:scale-[0.98] cursor-pointer"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Criando conta...
                  </>
                ) : (
                  "Criar Minha Conta"
                )}
              </Button>
            </form>
          </Form>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-200 dark:border-zinc-800" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white dark:bg-zinc-950 px-3 text-slate-400 dark:text-slate-500 font-medium">
                ou continue com
              </span>
            </div>
          </div>

          {/* Google Sign-Up */}
          <Button
            type="button"
            variant="outline"
            className="w-full h-12 text-base font-semibold rounded-xl border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-700 dark:text-slate-200 transition-all active:scale-[0.98] cursor-pointer"
            onClick={signInWithGoogle}
          >
            <GoogleIcon />
            <span className="ml-3">Cadastrar com Google</span>
          </Button>

          <div className="text-center text-sm text-slate-500 dark:text-slate-400">
            Já tem uma conta?{" "}
            <Link
              to="/login"
              className="font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300 transition-colors"
            >
              Fazer Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
