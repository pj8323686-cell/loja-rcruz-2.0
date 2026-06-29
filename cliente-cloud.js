/* Rcruz 14.0 - Login com Google + carrinho salvo na nuvem
   Requer no Firebase: Authentication > Sign-in method > Google ativado
   e Firestore Database criado. */
let rcruzClienteAtual = null;
let rcruzFirestore = null;
let rcruzAuth = null;
let rcruzGoogleProvider = null;
let rcruzSincronizandoCarrinho = false;

function rcruzFirebaseDisponivel(){
  return !!(window.firebase && window.RCRUZ_FIREBASE_CONFIG);
}

function iniciarClienteCloudRcruz(){
  const botaoGoogle = document.getElementById('cliente-google-btn');
  if(botaoGoogle) botaoGoogle.disabled = true;

  if(!rcruzFirebaseDisponivel()){
    console.warn('Firebase não carregado. O carrinho continuará local.');
    mostrarErroCliente('Firebase não carregou. Abra pelo link do GitHub Pages e confira o firebase-config.js.');
    return;
  }

  try{
    if(!firebase.apps.length) firebase.initializeApp(window.RCRUZ_FIREBASE_CONFIG);
    rcruzAuth = firebase.auth();
    rcruzFirestore = firebase.firestore();
    rcruzGoogleProvider = new firebase.auth.GoogleAuthProvider();
    rcruzGoogleProvider.setCustomParameters({ prompt:'select_account' });

    if(botaoGoogle) botaoGoogle.disabled = false;
    mostrarErroCliente('');

    // Rcruz 15.5: correção para celular.
    // No mobile o Google volta para a página por redirecionamento;
    // por isso precisamos capturar o resultado quando a página carrega novamente.
    rcruzAuth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(console.warn);
    rcruzAuth.getRedirectResult()
      .then(async resultado => {
        if(resultado && resultado.user){
          rcruzClienteAtual = resultado.user;
          await salvarPerfilClienteRcruz(resultado.user);
          await carregarCarrinhoNuvemRcruz();
          fecharLoginCliente();
          atualizarStatusClienteRcruz();
          avisarPandaClienteRcruz(resultado.user);
        }
      })
      .catch(err => {
        console.error('Erro no retorno do Google:', err);
        mostrarErroCliente(traduzirErroFirebaseRcruz(err));
      });

    rcruzAuth.onAuthStateChanged(async user => {
      rcruzClienteAtual = user || null;
      atualizarStatusClienteRcruz();

      if(user){
        await salvarPerfilClienteRcruz(user);
        await carregarCarrinhoNuvemRcruz();
        fecharLoginCliente();
        avisarPandaClienteRcruz(user);
      } else {
        localStorage.setItem('rcruzCarrinhoLocal', JSON.stringify(window.carrinho || []));
      }
    });
  }catch(err){
    console.error('Erro ao iniciar Firebase:', err);
    mostrarErroCliente('Não foi possível conectar ao Firebase. Verifique as chaves e os scripts do Firebase.');
  }
}

function abrirLoginCliente(automatico=false){
  const overlay=document.getElementById('cliente-login-overlay');
  if(!overlay)return;
  overlay.classList.add('ativo');
  if(automatico) overlay.classList.add('entrada-suave');
  atualizarStatusClienteRcruz();
}

function fecharLoginCliente(){
  const overlay=document.getElementById('cliente-login-overlay');
  if(overlay) overlay.classList.remove('ativo');
}

function mostrarErroCliente(msg){
  const el=document.getElementById('cliente-login-erro');
  if(el) el.innerText=msg || '';
}

async function entrarGoogleRcruz(){
  if(!rcruzAuth || !rcruzGoogleProvider){
    mostrarErroCliente('Firebase ainda não carregou. Abra pelo GitHub Pages e atualize com Ctrl + F5.');
    return;
  }

  mostrarErroCliente('Abrindo Google...');
  try{
    const isMobile = window.innerWidth <= 900 || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    if(isMobile){
      sessionStorage.setItem('rcruzLoginRedirectAtivo','1');
      await rcruzAuth.signInWithRedirect(rcruzGoogleProvider);
      return;
    }
    await rcruzAuth.signInWithPopup(rcruzGoogleProvider);
    mostrarErroCliente('');
  }catch(err){
    console.error(err);
    if(err && (err.code === 'auth/popup-blocked' || err.code === 'auth/popup-closed-by-user')){
      mostrarErroCliente('Popup bloqueado. Tentando abrir por redirecionamento...');
      await rcruzAuth.signInWithRedirect(rcruzGoogleProvider);
      return;
    }
    mostrarErroCliente(traduzirErroFirebaseRcruz(err));
  }
}

async function sairClienteRcruz(){
  if(rcruzAuth) await rcruzAuth.signOut();
  fecharLoginCliente();
  atualizarStatusClienteRcruz();
}

function traduzirErroFirebaseRcruz(err){
  const code=err?.code||'';
  if(code.includes('auth/unauthorized-domain')) return 'Domínio não autorizado. No Firebase, adicione pj8323686-cell.github.io em Authorized domains.';
  if(code.includes('auth/popup-blocked')) return 'O navegador bloqueou a janela do Google. Tente novamente ou permita popups.';
  if(code.includes('auth/popup-closed-by-user')) return 'Login cancelado. Clique em Continuar com Google novamente.';
  if(code.includes('auth/network-request-failed')) return 'Falha de conexão. Verifique sua internet.';
  if(code.includes('auth/operation-not-supported-in-this-environment')) return 'Abra a loja pelo link do GitHub Pages. O login Google não funciona abrindo arquivo do computador.';
  return 'Erro no login: '+(err?.message||code);
}

function atualizarStatusClienteRcruz(){
  const btn=document.getElementById('btn-area-cliente');
  const nomeEl=document.getElementById('cliente-nome-logado');
  const emailEl=document.getElementById('cliente-email-logado');
  const fotoEl=document.getElementById('cliente-foto-logado');
  const logadoBox=document.getElementById('cliente-logado-box');
  const formBox=document.getElementById('cliente-form-box');

  if(rcruzClienteAtual){
    const nome = rcruzClienteAtual.displayName || 'Cliente Rcruz';
    atualizarContaTopoRcruz(rcruzClienteAtual);
    if(nomeEl) nomeEl.innerText=nome;
    if(emailEl) emailEl.innerText=rcruzClienteAtual.email||'';
    if(fotoEl){
      fotoEl.src = rcruzClienteAtual.photoURL || 'assets/icons/icon-192.png';
      fotoEl.alt = nome;
    }
    if(logadoBox) logadoBox.hidden=false;
    if(formBox) formBox.hidden=true;
  }else{
    atualizarContaTopoRcruz(null);
    if(logadoBox) logadoBox.hidden=true;
    if(formBox) formBox.hidden=false;
  }
}

function atualizarContaTopoRcruz(user){
  const btn=document.getElementById('btn-area-cliente');
  const avatar=document.getElementById('conta-top-avatar');
  const label=document.getElementById('conta-top-label');
  const sub=document.getElementById('conta-top-sub');
  if(!btn || !avatar || !label || !sub) return;

  if(user){
    const nome=(user.displayName || 'Cliente Rcruz').trim();
    const primeiroNome=nome.split(' ')[0] || 'Conta';
    btn.classList.add('logado');
    label.innerText=primeiroNome;
    sub.innerText='Minha conta';
    if(user.photoURL){
      avatar.innerHTML=`<img src="${user.photoURL}" alt="${primeiroNome}">`;
    }else{
      avatar.textContent='👤';
    }
  }else{
    btn.classList.remove('logado');
    label.innerText='Entrar';
    sub.innerText='Google';
    avatar.textContent='👤';
  }
}

async function salvarPerfilClienteRcruz(user){
  if(!user || !rcruzFirestore) return;
  try{
    await rcruzFirestore.collection('clientes').doc(user.uid).set({
      uid:user.uid,
      nome:user.displayName || '',
      email:user.email || '',
      foto:user.photoURL || '',
      provedor:'google',
      ultimoAcesso:firebase.firestore.FieldValue.serverTimestamp()
    },{merge:true});
  }catch(err){
    console.error('Erro ao salvar perfil do cliente:', err);
  }
}

function mesclarCarrinhosRcruz(local,cloud){
  const mapa=new Map();
  [...(cloud||[]),...(local||[])].forEach(item=>{
    if(!item)return;
    const key=String(item.id || item.nome || item.name || JSON.stringify(item));
    const qtd = Number(item.qtd || item.quantidade || 1);
    if(mapa.has(key)){
      const atual=mapa.get(key);
      atual.qtd=Math.max(1,(Number(atual.qtd)||1)+qtd);
    }else{
      mapa.set(key,{...item,qtd:Math.max(1,qtd)});
    }
  });
  return [...mapa.values()];
}

async function carregarCarrinhoNuvemRcruz(){
  if(!rcruzClienteAtual || !rcruzFirestore)return;
  rcruzSincronizandoCarrinho=true;
  try{
    const ref=rcruzFirestore.collection('clientes').doc(rcruzClienteAtual.uid);
    const snap=await ref.get();
    const cloud=snap.exists ? (snap.data().carrinho||[]) : [];
    const local=JSON.parse(localStorage.getItem('rcruzCarrinhoLocal')||'[]');
    window.carrinho=mesclarCarrinhosRcruz(local,cloud);
    if(typeof window.atualizarCarrinho === 'function') window.atualizarCarrinho();
    await salvarCarrinhoNuvemRcruz();
  }catch(err){
    console.error('Erro ao carregar carrinho da nuvem:',err);
    mostrarErroCliente('Não consegui carregar o carrinho da nuvem. Verifique o Firestore.');
  }finally{
    rcruzSincronizandoCarrinho=false;
  }
}

async function salvarCarrinhoNuvemRcruz(){
  localStorage.setItem('rcruzCarrinhoLocal', JSON.stringify(window.carrinho||[]));
  if(rcruzSincronizandoCarrinho || !rcruzClienteAtual || !rcruzFirestore)return;
  try{
    await rcruzFirestore.collection('clientes').doc(rcruzClienteAtual.uid).set({
      email:rcruzClienteAtual.email||'',
      nome:rcruzClienteAtual.displayName||'',
      foto:rcruzClienteAtual.photoURL||'',
      carrinho:window.carrinho||[],
      atualizadoEm:firebase.firestore.FieldValue.serverTimestamp()
    },{merge:true});
  }catch(err){
    console.error('Erro ao salvar carrinho na nuvem:',err);
  }
}

function avisarPandaClienteRcruz(user){
  try{
    const nome=(user.displayName||'').split(' ')[0];
    if(nome) localStorage.setItem('pandaRcruzNome', nome);
    const evento = new CustomEvent('rcruzClienteLogado',{detail:{nome,email:user.email,foto:user.photoURL}});
    document.dispatchEvent(evento);
  }catch(e){}
}

const rcruzAtualizarCarrinhoOriginal = window.atualizarCarrinho;
window.atualizarCarrinho = function(){
  if(typeof rcruzAtualizarCarrinhoOriginal === 'function') rcruzAtualizarCarrinhoOriginal();
  salvarCarrinhoNuvemRcruz();
};

const rcruzFinalizarOriginal = window.finalizarPedido;
window.finalizarPedido = function(){
  if(!rcruzClienteAtual){
    abrirLoginCliente();
    mostrarErroCliente('Entre com Google para salvar seu carrinho e continuar a compra com mais segurança.');
    return;
  }
  if(typeof rcruzFinalizarOriginal === 'function') rcruzFinalizarOriginal();
};

document.addEventListener('DOMContentLoaded', iniciarClienteCloudRcruz);

/* ===== Rcruz 15.2 - botão Conta mobile com foto/nome ===== */
(function(){
  const originalAtualizarStatus = window.atualizarStatusClienteRcruz;
  window.atualizarStatusClienteRcruz = function(){
    if(typeof originalAtualizarStatus === 'function') originalAtualizarStatus();
    const btn=document.getElementById('mobile-conta-btn');
    const label=document.getElementById('mobile-conta-label');
    const icon=btn?.querySelector('.mobile-conta-icone');
    if(!btn || !label || !icon) return;
    if(window.rcruzClienteAtual || rcruzClienteAtual){
      const user = window.rcruzClienteAtual || rcruzClienteAtual;
      const nome=(user.displayName||'Conta').split(' ')[0];
      btn.classList.add('logado');
      label.innerText = nome.length > 8 ? 'Conta' : nome;
      if(user.photoURL){
        icon.innerHTML = `<img class="mobile-conta-avatar" src="${user.photoURL}" alt="${nome}">`;
      }else{
        icon.textContent='👤';
      }
    }else{
      btn.classList.remove('logado');
      label.innerText='Conta';
      icon.textContent='👤';
    }
  };
})();
