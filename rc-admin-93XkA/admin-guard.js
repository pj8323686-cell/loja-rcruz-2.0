/* =====================================================
   Rcruz 15.1 - Admin protegido por senha local
   URL: /rc-admin-93XkA/
   ===================================================== */
(function(){
  'use strict';

  const SESSION_KEY = 'rcruzAdminSessaoOk';
  const SESSION_TIME_KEY = 'rcruzAdminSessaoHora';
  const TENTATIVAS_KEY = 'rcruzAdminTentativas';
  const BLOQUEIO_KEY = 'rcruzAdminBloqueioAte';

  function qs(id){ return document.getElementById(id); }
  function cfg(){ return window.RCRUZ_ADMIN_CONFIG || {}; }
  function horasMs(h){ return Number(h || 24) * 60 * 60 * 1000; }
  function minMs(m){ return Number(m || 10) * 60 * 1000; }

  function adminMsg(texto, tipo){
    const el = qs('admin-login-erro');
    if(!el) return;
    el.innerHTML = texto || '';
    el.className = 'admin-login-erro ' + (tipo || '');
  }

  function liberarAdmin(){
    document.body.classList.remove('admin-bloqueado');
    document.body.classList.add('admin-autorizado');
    const overlay = qs('admin-login-overlay');
    if(overlay) overlay.style.display = 'none';
    const label = qs('admin-user-label');
    if(label) label.textContent = 'Admin autorizado';
  }

  function bloquearAdmin(){
    document.body.classList.remove('admin-autorizado');
    document.body.classList.add('admin-bloqueado');
    const overlay = qs('admin-login-overlay');
    if(overlay) overlay.style.display = 'grid';
  }

  function estaBloqueado(){
    const ate = Number(localStorage.getItem(BLOQUEIO_KEY) || 0);
    return Date.now() < ate ? ate : 0;
  }

  function tempoRestante(msFinal){
    const min = Math.ceil((msFinal - Date.now()) / 60000);
    return Math.max(1, min);
  }

  async function sha256(texto){
    const data = new TextEncoder().encode(texto);
    const hash = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2,'0')).join('');
  }

  function sessaoValida(){
    if(sessionStorage.getItem(SESSION_KEY) !== '1') return false;
    const inicio = Number(sessionStorage.getItem(SESSION_TIME_KEY) || 0);
    return Date.now() - inicio < horasMs(cfg().sessaoHoras || 24);
  }

  async function entrarAdminRcruz(){
    const bloqueadoAte = estaBloqueado();
    if(bloqueadoAte){
      adminMsg(`Muitas tentativas. Tente novamente em aproximadamente ${tempoRestante(bloqueadoAte)} minuto(s).`, 'erro');
      return;
    }

    const usuario = (qs('admin-usuario')?.value || '').trim();
    const senha = (qs('admin-senha')?.value || '').trim();

    if(!usuario || !senha){
      adminMsg('Digite usuário e senha.', 'erro');
      return;
    }

    try{
      const okUsuario = usuario === (cfg().username || 'rcruzadmin');
      const okSenha = await sha256(senha) === cfg().passwordHash;

      if(okUsuario && okSenha){
        localStorage.removeItem(TENTATIVAS_KEY);
        localStorage.removeItem(BLOQUEIO_KEY);
        sessionStorage.setItem(SESSION_KEY, '1');
        sessionStorage.setItem(SESSION_TIME_KEY, String(Date.now()));
        adminMsg('Acesso liberado.', 'info');
        liberarAdmin();
        return;
      }

      const tentativas = Number(localStorage.getItem(TENTATIVAS_KEY) || 0) + 1;
      localStorage.setItem(TENTATIVAS_KEY, String(tentativas));

      if(tentativas >= Number(cfg().maxTentativas || 3)){
        const ate = Date.now() + minMs(cfg().bloquearPorMinutos || 10);
        localStorage.setItem(BLOQUEIO_KEY, String(ate));
        localStorage.setItem(TENTATIVAS_KEY, '0');
        adminMsg('Acesso bloqueado por 10 minutos após muitas tentativas.', 'erro');
        return;
      }

      adminMsg(`Usuário ou senha incorretos. Tentativa ${tentativas}/${cfg().maxTentativas || 3}.`, 'erro');
    }catch(e){
      console.error(e);
      adminMsg('Erro ao validar senha neste navegador.', 'erro');
    }
  }

  function sairAdminRcruz(){
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_TIME_KEY);
    location.reload();
  }

  function iniciarAdminGuardRcruz(){
    if(sessaoValida()) liberarAdmin();
    else {
      bloquearAdmin();
      const bloqueadoAte = estaBloqueado();
      if(bloqueadoAte) adminMsg(`Bloqueado temporariamente. Aguarde ${tempoRestante(bloqueadoAte)} minuto(s).`, 'erro');
      else adminMsg('Digite seu usuário e senha para liberar o painel.', 'info');
    }
  }

  window.entrarAdminRcruz = entrarAdminRcruz;
  window.sairAdminRcruz = sairAdminRcruz;
  document.addEventListener('DOMContentLoaded', iniciarAdminGuardRcruz);
})();
