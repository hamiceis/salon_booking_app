import { getLoginUrl } from "@/lib/constants";
import { api } from "@/lib/api";
import { useCallback, useEffect, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { User } from "@/types";
import { useNavigate } from "@tanstack/react-router";

// Constante para reutilização da query key
export const AUTH_QUERY_KEY = ["auth", "me"] as const;

// Interface para credenciais de login (type safety)
interface LoginCredentials {
  email: string;
  password: string;
}

type UseAuthOptions = {
  redirectOnUnauthenticated?: boolean;
  redirectPath?: string;
};

/**
 * Hook responsável por gerenciar o estado de autenticação do usuário.
 * Realiza login, logout, verifica sessão atual (/auth/me) e redireciona caso necessário.
 * Utiliza TanStack Query para cache e estado global do usuário.
 */
export function useAuth(options?: UseAuthOptions) {
  const { redirectOnUnauthenticated = false, redirectPath = getLoginUrl() } =
    options ?? {};
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const meQuery = useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: async () => {
      const response = await api.get<{ user: User }>("/auth-legacy/me");
      return response.data.user;
    },
    retry: false,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000, // 5 minutos - dados considerados frescos
    gcTime: 10 * 60 * 1000, // 10 minutos - cache mantido em memória
  });

  const loginMutation = useMutation({
    mutationFn: async ({ email, password }: LoginCredentials) => {
      const { data } = await api.post("/auth-legacy/login", {
        email,
        password,
      });
      return data;
    },
    onSuccess: (data) => {
      // setQueryData já atualiza o cache, não precisa de invalidateQueries
      queryClient.setQueryData(AUTH_QUERY_KEY, data.user);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await api.post("/auth-legacy/logout");
    },
    onSuccess: () => {
      // setQueryData já atualiza o cache, não precisa de invalidateQueries
      queryClient.setQueryData(AUTH_QUERY_KEY, null);
    },
  });

  const logout = useCallback(async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch (error: unknown) {
      // Ignorar erros no logout e limpar cache localmente
      queryClient.setQueryData(AUTH_QUERY_KEY, null);
    }
  }, [logoutMutation, queryClient]);

  // Side effect: sincronizar usuário com localStorage
  useEffect(() => {
    if (meQuery.data) {
      localStorage.setItem(
        "salon-booking-user-info",
        JSON.stringify(meQuery.data),
      );
    } else {
      localStorage.removeItem("salon-booking-user-info");
    }
  }, [meQuery.data]);

  // Side effect: redirecionar se não autenticado
  useEffect(() => {
    if (!redirectOnUnauthenticated) return;
    if (meQuery.isLoading || logoutMutation.isPending) return;
    if (meQuery.data) return;
    if (window.location.pathname === redirectPath) return;

    navigate({ to: redirectPath });
  }, [
    redirectOnUnauthenticated,
    redirectPath,
    logoutMutation.isPending,
    meQuery.isLoading,
    meQuery.data,
    navigate,
  ]);

  const state = useMemo(() => {
    return {
      user: meQuery.data ?? null,
      loading:
        meQuery.isLoading ||
        logoutMutation.isPending ||
        loginMutation.isPending,
      error:
        meQuery.error ?? logoutMutation.error ?? loginMutation.error ?? null,
      isAuthenticated: Boolean(meQuery.data),
    };
  }, [
    meQuery.data,
    meQuery.error,
    meQuery.isLoading,
    logoutMutation.error,
    logoutMutation.isPending,
    loginMutation.error,
    loginMutation.isPending,
  ]);

  return {
    ...state,
    refresh: () => meQuery.refetch(),
    logout,
    login: async (email: string, password: string) => {
      return await loginMutation.mutateAsync({ email, password });
    },
  };
}
