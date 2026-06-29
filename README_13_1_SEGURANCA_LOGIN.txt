Rcruz 13.1 - Login mais seguro

Novidades:
- Clientes precisam confirmar o Gmail antes de usar conta/carrinho na nuvem.
- Cadastro bloqueia e-mails temporários e, por padrão, aceita somente gmail.com/googlemail.com.
- Admin protegido por lista de e-mails autorizados.

Configuração obrigatória do Admin:
1. Abra admin/admin-guard.js.
2. Troque SEU_GMAIL_ADMIN@gmail.com pelo seu Gmail administrador.
3. No Firebase Authentication > Usuários, crie esse usuário e confirme o e-mail.
4. Publique no GitHub.

Configuração Firebase:
- Authentication > Método de login: E-mail/Senha ativado.
- Firestore ativo.
- Domínios autorizados: adicione seu domínio do GitHub Pages.

Regras recomendadas do Firestore:
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /clientes/{userId} {
      allow read, write: if request.auth != null
        && request.auth.uid == userId
        && request.auth.token.email_verified == true;
    }
  }
}
