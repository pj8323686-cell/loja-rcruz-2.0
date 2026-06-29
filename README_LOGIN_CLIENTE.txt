Rcruz 13.0 - Login do cliente e carrinho na nuvem

O que foi adicionado:
- Área do cliente com Gmail/e-mail e senha.
- Criar conta e entrar usando Firebase Authentication.
- Carrinho salvo no Firestore na coleção: clientes/{uid}.
- Carrinho sincronizado quando o cliente entra em outro celular, PC ou notebook.
- Finalização pelo WhatsApp exige login para preservar o carrinho.

Antes de publicar:
1. Firebase > Authentication > Método de login: E-mail/Senha ativado.
2. Firebase > Firestore Database criado.
3. Firebase > Authentication > Configurações > Domínios autorizados:
   adicionar pj8323686-cell.github.io
4. Regras temporárias para teste no Firestore:

rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /clientes/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}

Observação:
O carrinho usa Firebase, mas os produtos continuam no arquivo produtos.js/localStorage. Depois podemos colocar produtos e pedidos na nuvem também.
