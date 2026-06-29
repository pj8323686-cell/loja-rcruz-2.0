let carrinho=[];let produtoAberto=null;let imagemAtual=0;let installPrompt=null;
function salvarJSON(k,v){localStorage.setItem(k,JSON.stringify(v))}function lerStats(){return lerJSON('rcruzStatsProdutos',{})}function salvarStats(s){salvarJSON('rcruzStatsProdutos',s)}function registrarEvento(id,tipo){const s=lerStats();s[id]=s[id]||{aberturas:0,carrinho:0,whatsapp:0};s[id][tipo]=(s[id][tipo]||0)+1;salvarStats(s)}function moeda(v){return Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}function txt(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function setTxt(id,v){const el=document.getElementById(id);if(el)el.innerText=v}function setHref(id,v){const el=document.getElementById(id);if(el)el.href=v}function aplicarConfig(){const c=configLoja();document.documentElement.style.setProperty('--cor-primaria',c.corPrimaria);document.documentElement.style.setProperty('--cor-botao',c.corBotao);document.documentElement.style.setProperty('--cor-fundo',c.corFundo);document.documentElement.style.setProperty('--cor-card',c.corCard);document.documentElement.style.setProperty('--fonte',c.fonte);document.documentElement.style.setProperty('--colunas',c.colunas);document.documentElement.style.setProperty('--altura-img',c.alturaImagem+'px');document.body.classList.toggle('layout-lista',c.layoutProdutos==='lista');setTxt('nome-loja',c.nomeLoja);document.title=c.nomeLoja;setTxt('texto-home-titulo',c.tituloHome);setTxt('texto-home-subtitulo',c.subtituloHome);const banner=document.getElementById('banner-principal');if(banner)banner.src=c.banner||'imagens/banner.jpg.jpeg';setHref('link-instagram',c.instagram);setHref('contato-instagram',c.instagram);setTxt('contato-endereco',c.endereco);const w=c.whatsapp.replace(/\D/g,'');['btn-whats-hero','contato-whatsapp','mobile-whats','assistente-whats'].forEach(id=>{const el=document.getElementById(id);if(el)el.href='https://wa.me/'+w})}
function visivel(p){const now=new Date();if(p.status==='pausado')return false;if(p.publicarEm&&new Date(p.publicarEm)>now)return false;if(p.pausarEm&&new Date(p.pausarEm)<=now)return false;return true}
function produtosLoja(){produtos=montarProdutos();return produtos.filter(visivel).sort((a,b)=>(+a.ordem||9999)-(+b.ordem||9999))}
function carregarProdutos(lista=produtosLoja()){const grid=document.getElementById('grid-produtos');if(!grid)return;if(!lista.length){grid.innerHTML='<p class="sem-produtos">Nenhum produto encontrado.</p>';return}grid.innerHTML=lista.map(p=>{const idx=produtos.findIndex(x=>String(x.id)===String(p.id));const tags=(p.etiquetas||[]).slice(0,3).map(e=>`<span class="badge">${e}</span>`).join('');const precoAnt=p.precoAntigo?`<span class="preco-antigo">${moeda(p.precoAntigo)}</span>`:'';return `<article class="card"><div class="badges-card">${p.destaque?'<span class="selo-destaque">Destaque</span>':''}${p.status==='promocao'?'<span class="selo-promocao">Promoção</span>':''}${tags}</div><p class="aviso-clique">📸 Toque na imagem</p><img src="${p.imagemCapa}" alt="${p.nome}" loading="lazy" onclick="abrirProduto(${idx})"><h3>${p.nome}</h3><p>${p.descricao.split('\n').find(l=>l.trim())||'Produto Rcruz'}</p>${precoAnt}<span class="preco">${moeda(p.preco)}</span>${p.status==='esgotado'?'<span class="status-esgotado">Esgotado</span>':`<button class="btn azul" onclick="adicionarAoCarrinho(${idx})">Comprar</button>`}</article>`}).join('')}
function filtrarProdutos(){const busca=txt(document.getElementById('campo-busca').value);const cat=document.getElementById('filtro-categoria').value;const palavras=busca.split(/\s+/).filter(Boolean);carregarProdutos(produtosLoja().filter(p=>{const base=txt(`${p.nome} ${p.categoria} ${p.descricao} ${(p.etiquetas||[]).join(' ')}`);const okBusca=!palavras.length||palavras.every(w=>base.includes(w)||base.includes(w.slice(0,4)));return okBusca&&(cat==='todos'||p.categoria===cat)}))}
function filtrarCategoriaRapida(cat){document.getElementById('filtro-categoria').value=cat;document.getElementById('produtos').scrollIntoView({behavior:'smooth'});filtrarProdutos()}
function abrirProduto(i){produtoAberto=produtos[i];imagemAtual=0;registrarEvento(produtoAberto.id,'aberturas');document.getElementById('modal-produto').style.display='flex';atualizarModal();document.getElementById('btn-add-modal').onclick=()=>{adicionarAoCarrinho(i);fecharProduto()};document.getElementById('btn-whatsapp-produto').onclick=()=>comprarWhats(produtoAberto)}
function atualizarModal(){const p=produtoAberto;if(!p)return;const fotos=p.imagens&&p.imagens.length?p.imagens:[p.imagemCapa];document.getElementById('foto-produto').src=fotos[imagemAtual]||p.imagemCapa;document.getElementById('nome-produto').innerText=p.nome;document.getElementById('badges-produto').innerHTML=(p.etiquetas||[]).map(e=>`<span class="badge">${e}</span>`).join('');document.getElementById('preco-produto').innerHTML=(p.precoAntigo?`<span class="preco-antigo">${moeda(p.precoAntigo)}</span>`:'')+moeda(p.preco);document.getElementById('descricao-produto').innerText=p.descricao;document.getElementById('galeria-produto').innerHTML=fotos.map((f,i)=>`<img src="${f}" class="miniatura ${i===imagemAtual?'ativa':''}" onclick="trocarImagem(${i})">`).join('');document.getElementById('video-produto-box').innerHTML=p.video?`<video controls src="${p.video}" style="width:100%;border-radius:14px"></video>`:''}
function trocarImagem(i){imagemAtual=i;atualizarModal()}function proximaImagem(){if(!produtoAberto)return;imagemAtual=(imagemAtual+1)%produtoAberto.imagens.length;atualizarModal()}function imagemAnterior(){if(!produtoAberto)return;imagemAtual=(imagemAtual-1+produtoAberto.imagens.length)%produtoAberto.imagens.length;atualizarModal()}function fecharProduto(){document.getElementById('modal-produto').style.display='none'}function abrirImagemTelaCheia(){document.getElementById('lightbox-img').src=document.getElementById('foto-produto').src;document.getElementById('lightbox').style.display='flex'}function fecharImagemTelaCheia(){document.getElementById('lightbox').style.display='none'}
function adicionarAoCarrinho(i){const p=produtos[i];if(!p||p.status==='esgotado'){alert('Produto indisponível.');return}registrarEvento(p.id,'carrinho');const item=carrinho.find(x=>String(x.id)===String(p.id));if(item)item.qtd++;else carrinho.push({id:p.id,nome:p.nome,preco:p.preco,img:p.imagemCapa,qtd:1});atualizarCarrinho();abrirCarrinho()}function atualizarCarrinho(){const lista=document.getElementById('lista-carrinho');let total=0,qtd=0;lista.innerHTML=carrinho.length?'':'<li class="vazio">Seu carrinho está vazio.</li>';carrinho.forEach((it,i)=>{total+=it.preco*it.qtd;qtd+=it.qtd;lista.innerHTML+=`<li class="item-carrinho"><img src="${it.img}"><div><strong>${it.nome}</strong><span>${moeda(it.preco)} cada</span><div class="item-controles"><button onclick="diminuir(${i})">-</button><span>${it.qtd}</span><button onclick="aumentar(${i})">+</button><button class="btn-remover" onclick="removerItem(${i})">Remover</button></div></div></li>`});document.getElementById('total-carrinho').innerText=moeda(total);document.getElementById('contador-carrinho').innerText=qtd}function aumentar(i){carrinho[i].qtd++;atualizarCarrinho()}function diminuir(i){carrinho[i].qtd>1?carrinho[i].qtd--:carrinho.splice(i,1);atualizarCarrinho()}function removerItem(i){carrinho.splice(i,1);atualizarCarrinho()}function limparCarrinho(){carrinho=[];atualizarCarrinho()}function abrirCarrinho(){document.getElementById('janela-carrinho').classList.add('ativo');document.getElementById('overlay-carrinho').classList.add('ativo')}function alternarCarrinho(){document.getElementById('janela-carrinho').classList.toggle('ativo');document.getElementById('overlay-carrinho').classList.toggle('ativo')}function fecharCarrinho(){document.getElementById('janela-carrinho').classList.remove('ativo');document.getElementById('overlay-carrinho').classList.remove('ativo')}
function comprarWhats(p){registrarEvento(p.id,'whatsapp');const w=configLoja().whatsapp.replace(/\D/g,'');window.open(`https://wa.me/${w}?text=${encodeURIComponent('Olá, tenho interesse no produto: '+p.nome)}`,'_blank')}function finalizarPedido(){if(!carrinho.length){alert('Seu carrinho está vazio.');return}let msg='Olá, quero finalizar meu pedido:\n\n',total=0;carrinho.forEach(i=>{const sub=i.preco*i.qtd;total+=sub;msg+=`${i.nome}\nQtd: ${i.qtd}\nSubtotal: ${moeda(sub)}\n\n`});msg+='Total: '+moeda(total);window.open(`https://wa.me/${configLoja().whatsapp.replace(/\D/g,'')}?text=${encodeURIComponent(msg)}`,'_blank')}
function ehIOS(){return /iphone|ipad|ipod/i.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1}
function ehAndroid(){return /android/i.test(navigator.userAgent)}
function modoApp(){return window.navigator.standalone===true||window.matchMedia('(display-mode: standalone)').matches}
function navegadorSeguro(){return location.protocol==='https:'||['localhost','127.0.0.1'].includes(location.hostname)}
function mostrarPainelApp(texto){const box=document.getElementById('app-install-box');const status=document.getElementById('app-install-status');if(status&&texto)status.innerHTML=texto;if(box)box.classList.add('ativo')}
function fecharPainelApp(){document.getElementById('app-install-box')?.classList.remove('ativo')}
function mostrarAvisoIOS(){const box=document.getElementById('ios-install-box');if(!box)return;if(ehIOS()&&!modoApp()&&localStorage.getItem('rcruzAvisoIOSFechado')!=='sim')setTimeout(()=>box.style.display='block',1600)}
function fecharAvisoIOS(){localStorage.setItem('rcruzAvisoIOSFechado','sim');const box=document.getElementById('ios-install-box');if(box)box.style.display='none'}
function mostrarComoInstalarIOS(){mostrarPainelApp('🍎 <b>iPhone/iPad:</b> abra pelo <b>Safari</b>, toque em <b>Compartilhar</b> e escolha <b>Adicionar à Tela de Início</b>. No iOS o navegador não permite instalação automática por botão.');}
async function instalarAppUniversal(){
  if(modoApp()){mostrarPainelApp('✅ A Rcruz já está aberta como aplicativo.');return}
  if(ehIOS()){mostrarComoInstalarIOS();return}
  if(location.protocol==='file:'){mostrarPainelApp('⚠️ Para instalar, abra pelo GitHub Pages/HTTPS ou pelo Live Server. Abrindo em arquivo <b>file:///</b> o navegador bloqueia a instalação.');return}
  if(!navegadorSeguro()){mostrarPainelApp('⚠️ Para instalar como app precisa abrir em <b>HTTPS</b>, <b>localhost</b> ou <b>127.0.0.1</b>. No GitHub Pages vai funcionar por HTTPS.');return}
  if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;document.getElementById('btn-instalar-app')?.setAttribute('hidden','');fecharPainelApp();return}
  mostrarPainelApp('💻 <b>PC/Notebook:</b> no Chrome/Edge clique no ícone de instalação na barra de endereço ou menu ⋮ → <b>Instalar app</b>.<br><br>🤖 <b>Android:</b> menu ⋮ → <b>Adicionar à tela inicial</b>.');
}
function configurarPWA(){
  const btn=document.getElementById('btn-instalar-app');
  if('serviceWorker'in navigator&&location.protocol!=='file:'&&navegadorSeguro())navigator.serviceWorker.register('./sw.js').catch(()=>{});
  if(btn){btn.hidden=false;btn.onclick=()=>instalarAppUniversal()}
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;if(btn){btn.hidden=false;btn.onclick=()=>instalarAppUniversal()}setTimeout(()=>mostrarPainelApp('📲 A Rcruz já pode ser instalada neste aparelho.'),1800)});
  window.addEventListener('appinstalled',()=>{installPrompt=null;fecharPainelApp();if(btn)btn.hidden=true});
  if(ehIOS()&&!modoApp())setTimeout(()=>mostrarPainelApp('🍎 No iPhone, instale pelo Safari: <b>Compartilhar</b> → <b>Adicionar à Tela de Início</b>.'),2600);
}function iniciarSplash(){const s=document.getElementById('splash-rcruz');if(!s)return;setTimeout(()=>s.classList.add('oculto'),2600);setTimeout(()=>s.remove(),3150)}function iniciarContadorOferta(){const el=document.getElementById('contador-oferta');if(!el)return;let segundos=4*60*60;setInterval(()=>{segundos=Math.max(0,segundos-1);const h=String(Math.floor(segundos/3600)).padStart(2,'0');const m=String(Math.floor((segundos%3600)/60)).padStart(2,'0');const ss=String(segundos%60).padStart(2,'0');el.innerText='termina em '+h+':'+m+':'+ss},1000)}aplicarConfig();carregarProdutos();atualizarCarrinho();mostrarAvisoIOS();configurarPWA();iniciarSplash();iniciarContadorOferta();

/* IA Rcruz para clientes - local */
function abrirAssistenteIA(){document.getElementById('assistente-ia-modal')?.classList.add('ativo')}
function fecharAssistenteIA(){document.getElementById('assistente-ia-modal')?.classList.remove('ativo')}
function perguntaIACliente(texto){const el=document.getElementById('ia-cliente-pergunta');if(el){el.value=texto;responderIACliente()}}
function responderIACliente(){
 const pergunta=txt(document.getElementById('ia-cliente-pergunta')?.value||'');const resp=document.getElementById('ia-cliente-resposta');if(!resp)return;if(!pergunta){resp.innerHTML='Me diga o que você procura. Exemplo: “quero um presente”, “quero algo gamer” ou “quero projetor”.';return}
 const lista=produtosLoja();let score=(p)=>{const base=txt(`${p.nome} ${p.categoria} ${p.descricao} ${(p.etiquetas||[]).join(' ')}`);let s=0;pergunta.split(/\s+/).filter(Boolean).forEach(w=>{if(base.includes(w))s+=2;if(base.includes(w.slice(0,4)))s+=1});if(pergunta.includes('presente')&&(p.categoria==='decoracao'||base.includes('presente')))s+=5;if(pergunta.includes('gamer')&&(p.categoria==='gamer'||base.includes('gamer')))s+=5;if(pergunta.includes('projetor')&&(p.categoria==='projetores'||base.includes('projetor')))s+=5;if(pergunta.includes('video')||pergunta.includes('gravar')||pergunta.includes('live')){if(base.includes('grava')||base.includes('microfone')||base.includes('criador'))s+=5}if(pergunta.includes('filme')||pergunta.includes('cinema')){if(base.includes('projetor')||base.includes('4k'))s+=5}return s};
 const melhores=[...lista].map(p=>({p,s:score(p)})).sort((a,b)=>b.s-a.s).slice(0,3).filter(x=>x.s>0);if(!melhores.length){resp.innerHTML='Não encontrei uma sugestão exata, mas posso te mostrar os produtos em destaque da Rcruz. Tente escrever: presente, gamer, projetor ou gravar vídeos.';return}
 resp.innerHTML='<strong>Minha sugestão para você:</strong>'+melhores.map(x=>{const idx=produtos.findIndex(p=>String(p.id)===String(x.p.id));return `<div class="ia-produto-sugestao"><img src="${x.p.imagemCapa}"><div><strong>${x.p.nome}</strong><span>${moeda(x.p.preco)}</span><br><button onclick="abrirProduto(${idx});fecharAssistenteIA()">Ver produto</button></div></div>`}).join('')+'<p style="margin-top:10px">Quer tirar dúvida? Chame a Rcruz no WhatsApp.</p>'
}

/* Rcruz 8.0 - estatísticas simples de visitantes */
(function registrarVisitaRcruz(){
  try{
    const hoje = new Date().toISOString().slice(0,10);
    const chaveDia = 'rcruzVisitaDia';
    const stats = JSON.parse(localStorage.getItem('rcruzStatsLoja') || '{"visitas":0,"porDia":{}}');
    if(localStorage.getItem(chaveDia) !== hoje){
      stats.visitas = (stats.visitas || 0) + 1;
      stats.porDia = stats.porDia || {};
      stats.porDia[hoje] = (stats.porDia[hoje] || 0) + 1;
      localStorage.setItem(chaveDia, hoje);
      localStorage.setItem('rcruzStatsLoja', JSON.stringify(stats));
    }
  }catch(e){}
})();


/* Rcruz 9.4 - Premium Product Experience */
let produtoModoAtual='fotos';
let rcruzDrag360=false;
let rcruzUltimoX=0;
function atualizarTabsProduto(){['fotos','360','video'].forEach(m=>{const el=document.getElementById('tab-'+m);if(el)el.classList.toggle('ativo',produtoModoAtual===m)});const area=document.getElementById('foto-area-produto')||document.querySelector('.foto-area');if(area)area.classList.toggle('produto-360-ativo',produtoModoAtual==='360');const video=document.getElementById('video-produto-box');if(video)video.style.display=produtoModoAtual==='video'?'block':'none'}
function setProdutoModo(modo){produtoModoAtual=modo;if(modo==='360'&&produtoAberto){const fotos=produtoAberto.imagens&&produtoAberto.imagens.length?produtoAberto.imagens:[produtoAberto.imagemCapa];if(fotos.length<3){alert('Para 360°, adicione mais fotos em ângulos diferentes deste produto.');produtoModoAtual='fotos'}}atualizarTabsProduto()}
const atualizarModalBase94=atualizarModal;
atualizarModal=function(){const p=produtoAberto;if(!p)return;const fotos=p.imagens&&p.imagens.length?p.imagens:[p.imagemCapa];const area=document.getElementById('foto-area-produto')||document.querySelector('.foto-area');if(area){area.classList.add('trocando');setTimeout(()=>area.classList.remove('trocando'),180)}document.getElementById('foto-produto').src=fotos[imagemAtual]||p.imagemCapa;document.getElementById('nome-produto').innerText=p.nome;document.getElementById('badges-produto').innerHTML=(p.etiquetas||[]).map(e=>`<span class="badge">${e}</span>`).join('');document.getElementById('preco-produto').innerHTML=(p.precoAntigo?`<span class="preco-antigo">${moeda(p.precoAntigo)}</span>`:'')+moeda(p.preco);document.getElementById('descricao-produto').innerText=p.descricao;document.getElementById('galeria-produto').innerHTML=fotos.map((f,i)=>`<img src="${f}" class="miniatura ${i===imagemAtual?'ativa':''}" onclick="trocarImagem(${i})" alt="Foto ${i+1} de ${p.nome}">`).join('');const videoBox=document.getElementById('video-produto-box');if(videoBox)videoBox.innerHTML=p.video?`<video controls src="${p.video}" style="width:100%;border-radius:14px"></video>`:'<div class="descricao-box"><h4>Vídeo</h4><p>Este produto ainda não possui vídeo cadastrado.</p></div>';atualizarTabsProduto()};
const abrirProdutoBase94=abrirProduto;
abrirProduto=function(i){produtoModoAtual='fotos';abrirProdutoBase94(i);setTimeout(configurarProdutoPremium,60)};
function configurarProdutoPremium(){const area=document.getElementById('foto-area-produto')||document.querySelector('.foto-area');const img=document.getElementById('foto-produto');if(!area||!img)return;area.onmousemove=(ev)=>{const r=area.getBoundingClientRect();const x=(ev.clientX-r.left)/r.width;const y=(ev.clientY-r.top)/r.height;area.style.setProperty('--spot-x',(x*100)+'%');area.style.setProperty('--spot-y',(y*100)+'%');img.style.setProperty('--tilt-x',((x-.5)*8)+'deg');img.style.setProperty('--tilt-y',((.5-y)*8)+'deg');img.style.setProperty('--zoom-produto','1.025')};area.onmouseleave=()=>{img.style.setProperty('--tilt-x','0deg');img.style.setProperty('--tilt-y','0deg');img.style.setProperty('--zoom-produto','1')};area.onpointerdown=(ev)=>{if(produtoModoAtual!=='360')return;rcruzDrag360=true;rcruzUltimoX=ev.clientX;area.setPointerCapture?.(ev.pointerId)};area.onpointermove=(ev)=>{if(!rcruzDrag360||produtoModoAtual!=='360'||!produtoAberto)return;const fotos=produtoAberto.imagens||[];if(fotos.length<3)return;const dx=ev.clientX-rcruzUltimoX;if(Math.abs(dx)>14){imagemAtual=(imagemAtual+(dx>0?1:-1)+fotos.length)%fotos.length;rcruzUltimoX=ev.clientX;document.getElementById('foto-produto').src=fotos[imagemAtual];document.getElementById('galeria-produto').querySelectorAll('.miniatura').forEach((m,i)=>m.classList.toggle('ativa',i===imagemAtual))}};area.onpointerup=()=>{rcruzDrag360=false};area.onpointercancel=()=>{rcruzDrag360=false}}
const trocarImagemBase94=trocarImagem;
trocarImagem=function(i){produtoModoAtual='fotos';trocarImagemBase94(i);atualizarTabsProduto();setTimeout(configurarProdutoPremium,40)};
const fecharProdutoBase94=fecharProduto;
fecharProduto=function(){produtoModoAtual='fotos';fecharProdutoBase94()};

/* Rcruz 12.1 - Home Premium teste: destaque alternado e parallax leve */
(function iniciarHomePremiumRcruz(){
  const hero=document.querySelector('.hero-v6-main');
  const cards=[...document.querySelectorAll('.hero-v6-products .produto-float')];
  if(!hero||!cards.length) return;
  let ativo=0;
  function marcarDestaque(){cards.forEach((c,i)=>c.classList.toggle('destaque-produto',i===ativo));ativo=(ativo+1)%cards.length}
  marcarDestaque();
  setInterval(marcarDestaque,3600);
  hero.addEventListener('mousemove',ev=>{
    const r=hero.getBoundingClientRect();
    const x=(ev.clientX-r.left)/r.width-.5;
    const y=(ev.clientY-r.top)/r.height-.5;
    cards.forEach((card,i)=>{
      const força=(i+1)*5;
      card.style.setProperty('--mx',(x*força)+'px');
      card.style.setProperty('--my',(y*força)+'px');
      card.style.setProperty('--rot',(x*(i%2?3:-3))+'deg');
    });
  });
  hero.addEventListener('mouseleave',()=>cards.forEach(card=>{
    card.style.setProperty('--mx','0px');
    card.style.setProperty('--my','0px');
    card.style.setProperty('--rot','0deg');
  }));
})();


/* ===== Rcruz 12.5 - descrição sempre visível e rolável ===== */
(function(){
  const atualizarModalAnterior = window.atualizarModal;
  window.atualizarModal = function(){
    if (typeof atualizarModalAnterior === 'function') atualizarModalAnterior();
    const p = window.produtoAberto || produtoAberto;
    const descEl = document.getElementById('descricao-produto');
    const box = descEl ? descEl.closest('.descricao-box') : null;
    if (!descEl || !p) return;
    const descricao = String(p.descricao || p.descricaoProduto || p.detalhes || '').trim();
    descEl.textContent = descricao || 'Descrição não cadastrada para este produto.';
    descEl.scrollTop = 0;
    descEl.style.display = 'block';
    descEl.style.visibility = 'visible';
    descEl.style.opacity = '1';
    if (box) {
      box.style.display = 'flex';
      box.style.visibility = 'visible';
      box.style.opacity = '1';
    }
  };

  const abrirProdutoAnterior = window.abrirProduto;
  window.abrirProduto = function(i){
    if (typeof abrirProdutoAnterior === 'function') abrirProdutoAnterior(i);
    setTimeout(()=>{
      const descEl = document.getElementById('descricao-produto');
      if(descEl){
        descEl.scrollTop = 0;
        descEl.style.overflowY = 'auto';
        descEl.style.webkitOverflowScrolling = 'touch';
      }
    }, 80);
  };
})();
