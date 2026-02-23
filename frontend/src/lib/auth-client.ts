const API_BASE = "/api/auth";

/**
 * Inicia o fluxo de login com Google via Better-Auth.
 * Redireciona o usuário para a página de consentimento do Google.
 */
export const signInWithGoogle = () => {
  const callbackURL = `${window.location.origin}/minha-conta`;
  window.location.href = `${API_BASE}/sign-in/social?provider=google&callbackURL=${encodeURIComponent(callbackURL)}`;
};
