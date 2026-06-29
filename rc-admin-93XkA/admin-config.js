/* =====================================================
   Rcruz 15.1 - Admin secreto com usuário e senha

   Acesso do painel:
   /rc-admin-93XkA/

   Usuário padrão: rcruzadmin
   Senha padrão: Rcruz@2026

   Para trocar a senha:
   1) Gere um hash SHA-256 da nova senha.
   2) Substitua o valor de passwordHash.
   ===================================================== */
window.RCRUZ_ADMIN_CONFIG = {
  username: "rcruzadmin",
  passwordHash: "7bf16f00fe7684bb8676ee29d90fa9f6b8032cd84a111cdddc5b85774919b02e",
  maxTentativas: 3,
  bloquearPorMinutos: 10,
  sessaoHoras: 24
};
