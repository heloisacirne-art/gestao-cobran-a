/**
 * Perfil provisório usado como autor de ações (ex.: importações) enquanto a
 * autenticação (Supabase Auth) ainda não está implementada. Quando o login
 * existir, o importedById passa a vir da sessão real e isto pode ser removido.
 */
export const SYSTEM_PROFILE_ID = "00000000-0000-0000-0000-000000000001";
