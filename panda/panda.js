(function(){
  'use strict';

  const script = document.currentScript;
  const base = new URL('./', script ? script.src : location.href).href;
  const ASSETS = {
    avatar: base + 'assets/panda-rcruz.jpg',
    full: base + 'assets/panda-rcruz-full.jpg'
  };

  const state = {
    open:false,
    idleTimer:null,
    bubbleTimer:null,
    blinkTimer:null,
    lastIntent:'inicio',
    customerName: localStorage.getItem('pandaRcruzNome') || '',
    lastProduct:null,
    messageCount:0
  };

  const quickGroups = {
    inicio:[
      ['celular','📱 Celulares'],
      ['fone','🎧 Fones'],
      ['projetor','📽️ Projetores'],
      ['ofertas','🔥 Ofertas'],
      ['entrega','🚚 Entrega'],
      ['pagamento','💳 Pagamento'],
      ['garantia','🛡️ Garantia'],
      ['whatsapp','💬 WhatsApp']
    ],
    compra:[
      ['whatsapp','💬 Chamar atendente'],
      ['pagamento','💳 Pagamento'],
      ['entrega','🚚 Entrega'],
      ['garantia','🛡️ Garantia']
    ],
    categorias:[
      ['celular','📱 Celulares'],
      ['fone','🎧 Áudio'],
      ['projetor','📽️ Projetores'],
      ['gamer','🎮 Gamer'],
      ['presentes','🎁 Presentes'],
      ['voltar','↩️ Voltar']
    ]
  };

  function el(tag, attrs = {}, html = ''){
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([k,v])=>{
      if(k === 'class') node.className = v;
      else if(k === 'id') node.id = v;
      else node.setAttribute(k,v);
    });
    if(html) node.innerHTML = html;
    return node;
  }

  function createPanda(){
    if(document.getElementById('panda-rcruz-root')) return;

    const root = el('div',{id:'panda-rcruz-root'});
    root.innerHTML = `
      <div class="panda-bubble" id="panda-bubble"><strong>Panda Rcruz</strong><br>Posso ajudar?</div>
      <div class="panda-mini-tip">⌃</div>
      <section class="panda-chat" id="panda-chat" aria-label="Chat Panda Rcruz">
        <header class="panda-chat-header">
          <div class="panda-chat-title">
            <img src="${ASSETS.avatar}" alt="Panda Rcruz" onerror="this.style.display='none'">
            <div><strong>Panda Rcruz</strong><small>Online agora</small></div>
          </div>
          <div class="panda-chat-actions">
            <button type="button" id="panda-minimize" title="Minimizar">−</button>
            <button type="button" id="panda-close" title="Fechar">×</button>
          </div>
        </header>
        <div class="panda-chat-body" id="panda-chat-body"></div>
        <div class="panda-quick" id="panda-quick"></div>
        <footer class="panda-chat-footer">
          <input id="panda-input" placeholder="Ex: quero um projetor barato..." autocomplete="off">
          <button type="button" id="panda-send">➤</button>
        </footer>
      </section>
      <button class="panda-toggle" id="panda-toggle" type="button" aria-label="Abrir Panda Rcruz">
        <span class="panda-avatar-wrap"><img src="${ASSETS.avatar}" alt="Panda Rcruz" onerror="this.outerHTML='<span style=&quot;font-size:38px&quot;>🐼</span>'"></span>
        <span class="panda-online-dot"></span>
        <span class="panda-notification" id="panda-notification">1</span>
      </button>
    `;
    document.body.appendChild(root);

    addEvents();
    renderQuick('inicio');
    botMsg(welcomeMessage());
    startBlink();
    startIdleBubbles();
    observeProductModal();

    if(!sessionStorage.getItem('pandaRcruzBoasVindas')){
      setTimeout(()=>wave('Olá! Bem-vindo à Rcruz!'), 900);
      sessionStorage.setItem('pandaRcruzBoasVindas','1');
    }
  }

  function welcomeMessage(){
    const nome = state.customerName ? `, ${escapeHtml(state.customerName)}` : '';
    return `Olá${nome}! 🐼<br>Eu sou o Panda da Rcruz. Posso te ajudar a escolher produtos, tirar dúvidas sobre entrega, pagamento, garantia ou chamar atendimento pelo WhatsApp.`;
  }

  function addEvents(){
    const toggle = document.getElementById('panda-toggle');
    const close = document.getElementById('panda-close');
    const min = document.getElementById('panda-minimize');
    const send = document.getElementById('panda-send');
    const input = document.getElementById('panda-input');

    toggle.addEventListener('click', openChat);
    close.addEventListener('click', closeChat);
    min.addEventListener('click', closeChat);
    send.addEventListener('click', sendUserMessage);
    input.addEventListener('keydown', e=>{ if(e.key === 'Enter') sendUserMessage(); });

    toggle.addEventListener('mouseenter',()=>{ toggle.style.transform = 'translateY(-5px) scale(1.06) rotate(-3deg)'; });
    toggle.addEventListener('mouseleave',()=>{ toggle.style.transform = ''; });

    document.addEventListener('click', (ev)=>{
      const target = ev.target.closest('button,a');
      if(!target) return;
      const txt = normalize(target.innerText || target.getAttribute('aria-label') || '');
      if(/comprar|carrinho|adicionar/.test(txt)) react('Boa escolha! Se quiser, posso ajudar a confirmar entrega e pagamento. 🛒');
      if(/favorit|❤|❤️/.test(txt)) react('Produto salvo! ❤️');
      if(/whats|zap/.test(txt)) react('Ótimo! O atendimento pelo WhatsApp costuma ser o caminho mais rápido. 💬');
    }, true);
  }

  function renderQuick(group='inicio'){
    const box = document.getElementById('panda-quick');
    if(!box) return;
    const buttons = quickGroups[group] || quickGroups.inicio;
    box.innerHTML = buttons.map(([key,label])=>`<button type="button" data-panda-quick="${key}">${label}</button>`).join('');
    box.querySelectorAll('[data-panda-quick]').forEach(btn=>{
      btn.addEventListener('click',()=>handleQuick(btn.dataset.pandaQuick));
    });
  }

  function openChat(){
    state.open = true;
    document.getElementById('panda-chat').classList.add('open');
    document.getElementById('panda-notification').classList.remove('show');
    document.getElementById('panda-toggle').classList.add('panda-happy');
    setTimeout(()=>document.getElementById('panda-toggle')?.classList.remove('panda-happy'), 700);
    hideBubble();
    setTimeout(()=>document.getElementById('panda-input')?.focus(), 250);
  }

  function closeChat(){
    state.open = false;
    document.getElementById('panda-chat').classList.remove('open');
  }

  function botMsg(text){
    const body = document.getElementById('panda-chat-body');
    if(!body) return;
    const msg = el('div',{class:'panda-msg bot'},`<img src="${ASSETS.avatar}" alt="Panda"><div class="txt">${text}</div>`);
    body.appendChild(msg);
    body.scrollTop = body.scrollHeight;
  }

  function userMsg(text){
    const body = document.getElementById('panda-chat-body');
    const msg = el('div',{class:'panda-msg user'},`<div class="txt">${escapeHtml(text)}</div>`);
    body.appendChild(msg);
    body.scrollTop = body.scrollHeight;
  }

  function typing(){
    const body = document.getElementById('panda-chat-body');
    const node = el('div',{class:'panda-msg bot panda-typing',id:'panda-typing'},`<img src="${ASSETS.avatar}" alt="Panda"><div class="txt"><span></span><span></span><span></span></div>`);
    body.appendChild(node);
    body.scrollTop = body.scrollHeight;
  }

  function removeTyping(){ document.getElementById('panda-typing')?.remove(); }

  function sendUserMessage(){
    const input = document.getElementById('panda-input');
    const text = input.value.trim();
    if(!text) return;
    input.value = '';
    userMsg(text);
    state.messageCount++;
    typing();
    const delay = Math.min(1200, 480 + text.length * 8);
    setTimeout(()=>{ removeTyping(); const res = answer(text); botMsg(res.html); renderQuick(res.quick || 'inicio'); }, delay);
  }

  function handleQuick(type){
    if(type === 'voltar') { renderQuick('inicio'); botMsg('Claro! Voltei para as opções principais. 🐼'); return; }
    const map = {
      celular:'Quero um celular', fone:'Quero um fone', projetor:'Quero um projetor', gamer:'Quero produto gamer', presentes:'Quero presente', ofertas:'Quero ver ofertas', entrega:'Como funciona a entrega?', pagamento:'Formas de pagamento', garantia:'Garantia e troca', whatsapp:'Falar no WhatsApp'
    };
    userMsg(map[type] || 'Ajuda');
    state.messageCount++;
    if(type === 'whatsapp'){
      typing();
      setTimeout(()=>{
        removeTyping();
        botMsg('Claro! Vou te mandar para o WhatsApp da Rcruz. Antes, se quiser, mande o nome do produto para agilizar o atendimento.');
        const link = document.querySelector('#btn-whats-hero,#contato-whatsapp,#mobile-whats,a[href*="wa.me"]');
        if(link) window.open(link.href,'_blank');
      }, 550);
      return;
    }
    typing();
    setTimeout(()=>{ removeTyping(); const res = answer(type); botMsg(res.html); renderQuick(res.quick || 'inicio'); }, 600);
  }

  function answer(text){
    const t = normalize(text);

    const name = detectName(text);
    if(name){
      state.customerName = name;
      localStorage.setItem('pandaRcruzNome', name);
      return {html:`Prazer, <strong>${escapeHtml(name)}</strong>! 🐼<br>Me diga o que você procura: celular, fone, projetor, gamer ou presente?`, quick:'categorias'};
    }

    if(/oi|ola|olá|bom dia|boa tarde|boa noite|eai|e ai/.test(t)){
      return {html:`Oi${state.customerName ? ', '+escapeHtml(state.customerName) : ''}! 👋<br>Quer que eu te ajude a encontrar um produto ou prefere falar direto no WhatsApp?`, quick:'inicio'};
    }

    if(/barato|menor preco|preço baixo|preco baixo|ate|até|orcamento|orçamento/.test(t)){
      return budgetAnswer(t);
    }

    if(/oferta|promo|promocao|promoção|desconto/.test(t)){
      return {html:`🔥 Posso te ajudar com ofertas. Os produtos com selo <strong>Promoção</strong> ou <strong>Destaque</strong> costumam ser os melhores para olhar primeiro.<br><br>${productSuggestions('promocao')}`, quick:'categorias'};
    }

    if(/celular|iphone|xiaomi|samsung|redmi|motorola/.test(t)){
      return {html:`📱 Para celular, eu recomendo escolher pelo uso:<br><br>• <strong>Uso básico:</strong> WhatsApp, Instagram e chamadas.<br>• <strong>Fotos e vídeos:</strong> procure boa câmera e mais memória.<br>• <strong>Jogos:</strong> priorize processador e RAM.<br><br>${productSuggestions('celulares')}`, quick:'compra'};
    }

    if(/fone|airpod|airpods|audio|áudio|bluetooth|caixa de som/.test(t)){
      return {html:`🎧 Para áudio, pense em bateria, conforto e conexão Bluetooth. Para presente, eu recomendo opções bonitas e fáceis de usar.<br><br>${productSuggestions('audio')}`, quick:'compra'};
    }

    if(/projetor|cinema|filme|quarto|tv|imagem/.test(t)){
      return {html:`📽️ Projetor é ótimo para quarto, filmes e apresentações. Antes de comprar, confirme brilho, resolução, entrada HDMI/USB e se tem espelhamento de tela.<br><br>${productSuggestions('projetores')}`, quick:'compra'};
    }

    if(/gamer|mouse|teclado|headset|rgb|jogo|setup/.test(t)){
      return {html:`🎮 Para setup gamer, eu olharia conforto, acabamento, RGB e compatibilidade com PC/notebook.<br><br>${productSuggestions('gamer')}`, quick:'compra'};
    }

    if(/presente|namorada|namorado|mae|mãe|pai|filho|amigo|aniversario|aniversário/.test(t)){
      return {html:`🎁 Para presente, escolha algo bonito, útil e fácil de usar. Projetor astronauta, acessórios e áudio geralmente funcionam muito bem.<br><br>${productSuggestions('presentes')}`, quick:'compra'};
    }

    if(/entrega|frete|retirar|envio|endereco|endereço|prazo/.test(t)){
      return {html:'🚚 A entrega ou retirada é combinada pelo WhatsApp. Me diga o produto e seu bairro/cidade para a Rcruz confirmar disponibilidade e prazo.', quick:'compra'};
    }

    if(/pagamento|pix|cartao|cartão|parcel|boleto|debito|débito/.test(t)){
      return {html:'💳 As formas de pagamento podem variar por produto. Normalmente o melhor caminho é confirmar pelo WhatsApp para receber valor atualizado, Pix e opções disponíveis.', quick:'compra'};
    }

    if(/garantia|troca|defeito|devolver|devolucao|devolução/.test(t)){
      return {html:'🛡️ Para garantia ou troca, guarde o comprovante e fale com a Rcruz pelo WhatsApp. Se possível, envie foto ou vídeo mostrando o problema.', quick:'compra'};
    }

    if(/obrigado|obrigada|valeu|vlw/.test(t)){
      return {html:'Disponha! 🐼💙 Quando precisar, estou por aqui para ajudar na Rcruz.', quick:'inicio'};
    }

    return {html:'Entendi! 🐼 Posso te ajudar melhor se você me disser o que procura. Exemplo: <strong>“quero um projetor barato”</strong>, <strong>“quero um presente”</strong> ou <strong>“formas de pagamento”</strong>.', quick:'categorias'};
  }

  function detectName(text){
    const m = String(text).match(/(?:meu nome é|me chamo|sou o|sou a|aqui é|aqui e)\s+([a-záéíóúãõâêîôûç ]{2,24})/i);
    if(!m) return '';
    return m[1].trim().split(/\s+/).slice(0,2).map(w=>w.charAt(0).toUpperCase()+w.slice(1).toLowerCase()).join(' ');
  }

  function budgetAnswer(t){
    const valores = [...t.matchAll(/(?:r\$\s*)?(\d{2,5})/g)].map(m=>Number(m[1])).filter(Boolean);
    const limite = valores.length ? Math.max(...valores) : null;
    let html = limite ? `💰 Com orçamento de até <strong>${money(limite)}</strong>, eu procuraria produtos com melhor custo-benefício e confirmaria disponibilidade pelo WhatsApp.` : '💰 Posso ajudar a procurar algo mais em conta. Me diga até quanto você pretende gastar.';
    if(limite) html += '<br><br>' + productSuggestions('', limite);
    return {html, quick:'compra'};
  }

  function getProducts(){
    try{
      let list = [];
      if(typeof window.produtos !== 'undefined' && Array.isArray(window.produtos)) list = window.produtos;
      else if(typeof produtos !== 'undefined' && Array.isArray(produtos)) list = produtos;
      else if(typeof produtosBase !== 'undefined' && Array.isArray(produtosBase)) list = produtosBase;
      else if(typeof montarProdutos === 'function') list = montarProdutos();
      return list.filter(p=>p && p.nome && p.status !== 'pausado').slice(0, 60);
    }catch(e){ return []; }
  }

  function productSuggestions(category='', maxPrice=null){
    const list = getProducts();
    if(!list.length) return 'Toque em <strong>Produtos</strong> para ver as opções disponíveis.';
    const cat = normalize(category);
    let filtered = list.filter(p=>{
      const text = normalize(`${p.nome} ${p.categoria} ${(p.etiquetas||[]).join(' ')} ${p.descricao||''}`);
      const okCat = !cat || cat === 'promocao' ? (p.status === 'promocao' || p.destaque) : text.includes(cat.slice(0,5)) || categoryMap(cat).some(x=>text.includes(x));
      const okPrice = !maxPrice || Number(p.preco||0) <= maxPrice;
      return okCat && okPrice;
    });
    if(!filtered.length) filtered = list.filter(p=>!maxPrice || Number(p.preco||0) <= maxPrice);
    if(!filtered.length) filtered = list;
    filtered = filtered.sort((a,b)=>(b.destaque?1:0)-(a.destaque?1:0) || (a.preco||0)-(b.preco||0)).slice(0,3);
    return `<div class="panda-products">${filtered.map(p=>productCard(p)).join('')}</div>`;
  }

  function categoryMap(cat){
    const map = {
      celulares:['celular','iphone','redmi','xiaomi','samsung','motorola'],
      audio:['audio','áudio','fone','bluetooth','som'],
      projetores:['projetor','cinema','4k'],
      gamer:['gamer','mouse','teclado','headset','rgb'],
      presentes:['presente','decoracao','decoração','astronauta','luz']
    };
    return map[cat] || [cat];
  }

  function productCard(p){
    const img = p.imagemCapa || (p.imagens && p.imagens[0]) || ASSETS.avatar;
    return `<button class="panda-product-card" type="button" onclick="window.pandaRcruzProdutoClick('${String(p.id).replace(/'/g,'')}')">
      <img src="${escapeAttr(img)}" alt="">
      <span><strong>${escapeHtml(p.nome)}</strong><small>${money(p.preco)} ${p.status === 'promocao' ? '• Promoção' : ''}</small></span>
    </button>`;
  }

  window.pandaRcruzProdutoClick = function(id){
    const list = getProducts();
    const index = list.findIndex(p=>String(p.id) === String(id));
    const globalIndex = typeof produtos !== 'undefined' && Array.isArray(produtos) ? produtos.findIndex(p=>String(p.id) === String(id)) : index;
    if(typeof abrirProduto === 'function' && globalIndex >= 0){ abrirProduto(globalIndex); return; }
    document.getElementById('produtos')?.scrollIntoView({behavior:'smooth'});
  };

  function money(v){ return Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}); }

  function showBubble(text, time = 4200){
    const bubble = document.getElementById('panda-bubble');
    if(!bubble || state.open) return;
    bubble.innerHTML = `<strong>Panda Rcruz</strong><br>${text}`;
    bubble.classList.add('show');
    const n = document.getElementById('panda-notification');
    n.classList.add('show');
    clearTimeout(state.bubbleTimer);
    state.bubbleTimer = setTimeout(hideBubble, time);
  }

  function hideBubble(){ document.getElementById('panda-bubble')?.classList.remove('show'); }

  function wave(text){
    const toggle = document.getElementById('panda-toggle');
    toggle?.classList.add('panda-wave');
    showBubble(text, 4600);
    setTimeout(()=>toggle?.classList.remove('panda-wave'), 1000);
  }

  function react(text){
    const toggle = document.getElementById('panda-toggle');
    toggle?.classList.add('panda-happy');
    showBubble(text, 3200);
    if(state.open) botMsg(text);
    setTimeout(()=>toggle?.classList.remove('panda-happy'), 750);
  }

  function startBlink(){
    function blink(){
      const toggle = document.getElementById('panda-toggle');
      if(toggle){
        toggle.classList.add('panda-blink');
        setTimeout(()=>toggle.classList.remove('panda-blink'), 260);
      }
      state.blinkTimer = setTimeout(blink, 4500 + Math.random()*7500);
    }
    state.blinkTimer = setTimeout(blink, 2500);
  }

  function startIdleBubbles(){
    const messages = [
      'Posso ajudar?',
      'Quer ver nossas ofertas?',
      'Está procurando eletrônico?',
      'Me diga seu orçamento que eu ajudo 🐼',
      'Quer ajuda para escolher um produto?'
    ];
    let i = 0;
    const loop = () => {
      if(!state.open) showBubble(messages[i++ % messages.length]);
      state.idleTimer = setTimeout(loop, 18000 + Math.random()*12000);
    };
    state.idleTimer = setTimeout(loop, 8000);
  }

  function observeProductModal(){
    document.addEventListener('click', e=>{
      const img = e.target.closest('.card img, .miniatura, #foto-produto');
      if(img && !state.open){
        setTimeout(()=>showBubble('Gostou desse produto? Posso ajudar com entrega, pagamento ou garantia.'), 1200);
      }
    }, true);
  }

  function normalize(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''); }
  function escapeHtml(s){ return String(s||'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c])); }
  function escapeAttr(s){ return escapeHtml(s).replace(/`/g,'&#096;'); }

  window.pandaRcruzFalar = showBubble;
  window.pandaRcruzReagir = react;
  window.pandaRcruzAbrir = openChat;

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', createPanda);
  else createPanda();
})();
