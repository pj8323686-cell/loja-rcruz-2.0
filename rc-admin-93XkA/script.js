let fotosSelecionadas=[];
let capaSelecionada=0;
function qs(id){return document.getElementById(id)}
function lerJSON(k,p){try{return JSON.parse(localStorage.getItem(k))||p}catch{return p}}
function salvarJSON(k,v){localStorage.setItem(k,JSON.stringify(v))}
function moeda(v){return Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
function extras(){return lerJSON('rcruzProdutosExtras',[])}
function salvarExtras(v){salvarJSON('rcruzProdutosExtras',v)}
function configLoja(){return lerJSON('rcruzConfigLoja',{nomeLoja:'R Cruz Eletrônicos',whatsapp:'5512981880220',instagram:'https://www.instagram.com/rcruz.modas',endereco:'Perequê-Mirim, Ubatuba - SP'})}
function statsProdutos(){return lerJSON('rcruzStatsProdutos',{})}
function statsLoja(){return lerJSON('rcruzStatsLoja',{visitas:0})}
function normalizar(p){return{status:'ativo',precoAntigo:'',destaque:false,etiquetas:[],video:'',ordem:9999,imagens:[],categoria:'acessorios',descricao:'',...p}}
function todosProdutos(){const ex=extras();const overrides=ex.filter(p=>p.originalId);const novos=ex.filter(p=>!p.originalId);const fixos=(typeof produtosBase!='undefined'?produtosBase:[]).map(b=>normalizar(overrides.find(o=>String(o.originalId)===String(b.id))||b));return[...fixos,...novos.map(normalizar)].sort((a,b)=>(+a.ordem||9999)-(+b.ordem||9999))}
function aba(nome){document.querySelectorAll('.tab').forEach(t=>t.classList.remove('ativo'));qs(nome).classList.add('ativo');if(nome==='dashboard')atualizarDashboard();if(nome==='estatisticas')renderEstatisticas();if(nome==='produtos')listarProdutos()}
function src(s){if(!s)return'';if(s.startsWith('data:')||s.startsWith('http')||s.startsWith('../'))return s;return'../'+s}
function carregarConfig(){const c=configLoja();qs('cfgNome').value=c.nomeLoja||'';qs('cfgWhats').value=c.whatsapp||'';qs('cfgInsta').value=c.instagram||'';qs('cfgEnd').value=c.endereco||'';atualizarDashboard();listarProdutos();renderEstatisticas()}
function salvarConfigAdmin(){const c=configLoja();c.nomeLoja=qs('cfgNome').value;c.whatsapp=qs('cfgWhats').value;c.instagram=qs('cfgInsta').value;c.endereco=qs('cfgEnd').value;salvarJSON('rcruzConfigLoja',c);alert('Configurações salvas.')}
function arquivoBase64(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file)})}
async function carregarFotos(e){for(const f of Array.from(e.target.files||[])){if(f.type.startsWith('image/'))fotosSelecionadas.push({nome:f.name,src:await arquivoBase64(f)})}renderPreview();e.target.value=''}
function renderPreview(){const el=qs('preview');if(!el)return;el.innerHTML=fotosSelecionadas.map((f,i)=>`<div class="prev"><img src="${f.src}"><small>${i===capaSelecionada?'Capa':'Foto '+(i+1)}</small><button type="button" class="sec" onclick="capaSelecionada=${i};renderPreview()">Capa</button><button type="button" class="danger" onclick="fotosSelecionadas.splice(${i},1);renderPreview()">Remover</button></div>`).join('')}
function imagensForm(){const capa=qs('imagemCapa').value.trim();const man=qs('imagens').value.split('\n').map(x=>x.trim()).filter(Boolean);if(fotosSelecionadas.length){const imgs=fotosSelecionadas.map(f=>f.src);return{imagemCapa:imgs[capaSelecionada]||imgs[0],imagens:imgs}}if(capa||man.length){const imgs=man.length?man:[capa];return{imagemCapa:capa||imgs[0],imagens:imgs}}return{imagemCapa:'',imagens:[]}}
function novoProduto(){qs('form').classList.remove('hidden');qs('formTitulo').innerText='Novo produto';['editId','originalId','nome','ordem','preco','precoAntigo','etiquetas','video','imagemCapa','imagens','descricao'].forEach(id=>qs(id).value='');qs('status').value='ativo';qs('categoria').value='acessorios';qs('destaque').checked=false;fotosSelecionadas=[];capaSelecionada=0;renderPreview();scrollTo({top:0,behavior:'smooth'})}
function fecharForm(){qs('form').classList.add('hidden')}
function buscarExtra(id){return extras().find(p=>String(p.id)===String(id))}
function buscarBase(id){return(typeof produtosBase!='undefined'?produtosBase:[]).find(p=>String(p.id)===String(id))}
function editarProduto(id){let p=buscarExtra(id)||buscarBase(id);if(!p)return;p=normalizar(p);qs('form').classList.remove('hidden');qs('formTitulo').innerText='Editar produto';qs('editId').value=p.id;qs('originalId').value=p.originalId||'';qs('nome').value=p.nome;qs('ordem').value=p.ordem||'';qs('preco').value=p.preco;qs('precoAntigo').value=p.precoAntigo||'';qs('status').value=p.status;qs('categoria').value=p.categoria;qs('etiquetas').value=(p.etiquetas||[]).join(', ');qs('video').value=p.video||'';qs('destaque').checked=!!p.destaque;qs('imagemCapa').value=p.imagemCapa||'';qs('imagens').value=(p.imagens||[]).join('\n');qs('descricao').value=p.descricao||'';fotosSelecionadas=[];renderPreview();scrollTo({top:0,behavior:'smooth'})}
function salvarProduto(e){e.preventDefault();const id=qs('editId').value;const originalId=qs('originalId').value;const {imagemCapa,imagens}=imagensForm();const produto={id:id?Number(id):Date.now(),originalId:originalId?Number(originalId):undefined,nome:qs('nome').value.trim(),ordem:+qs('ordem').value||9999,preco:+qs('preco').value,precoAntigo:qs('precoAntigo').value?+qs('precoAntigo').value:'',status:qs('status').value,categoria:qs('categoria').value,etiquetas:qs('etiquetas').value.split(',').map(x=>x.trim()).filter(Boolean),video:qs('video').value.trim(),destaque:qs('destaque').checked,descricao:qs('descricao').value.trim(),imagemCapa,imagens};if(!produto.nome||!produto.preco||!produto.descricao){alert('Preencha nome, preço e descrição.');return}const lista=extras();let i=lista.findIndex(p=>String(p.id)===String(produto.id));if(i===-1 && !buscarExtra(produto.id) && buscarBase(produto.id)){produto.originalId=produto.id;produto.id=Date.now();i=lista.findIndex(p=>String(p.originalId)===String(produto.originalId))}if(i!==-1){produto.imagemCapa=produto.imagemCapa||lista[i].imagemCapa;produto.imagens=produto.imagens.length?produto.imagens:lista[i].imagens;lista[i]={...lista[i],...produto}}else{if(!produto.imagemCapa){alert('Adicione uma foto/capa.');return}lista.push(produto)}salvarExtras(lista);fecharForm();listarProdutos();atualizarDashboard();alert('Produto salvo.')}
function alternarStatus(id,status){const base=buscarBase(id);let lista=extras();let i=lista.findIndex(p=>String(p.id)===String(id)||String(p.originalId)===String(id));if(i===-1&&base)lista.push({...normalizar(base),id:Date.now(),originalId:Number(id),status});else if(i!==-1)lista[i].status=status;salvarExtras(lista);listarProdutos()}
function removerProduto(id){if(!confirm('Remover/pausar este produto?'))return;const base=buscarBase(id);if(base){alternarStatus(id,'pausado');return}salvarExtras(extras().filter(p=>String(p.id)!==String(id)));listarProdutos();atualizarDashboard()}
function listarProdutos(){const busca=(qs('busca')?.value||'').toLowerCase();const el=qs('lista');if(!el)return;el.innerHTML=todosProdutos().filter(p=>(p.nome+' '+p.categoria).toLowerCase().includes(busca)).map(p=>`<div class="item"><img src="${src(p.imagemCapa)}"><div><strong>${p.nome}</strong><small>${p.categoria} • ${moeda(p.preco)} • <span class="status">${p.status}</span></small><small>${p.destaque?'⭐ Destaque':'Produto comum'} ${(p.etiquetas||[]).join(' • ')}</small></div><div class="acoes"><button onclick="editarProduto(${p.id})">Editar</button><button class="sec" onclick="alternarStatus(${p.id},'${p.status==='pausado'?'ativo':'pausado'}')">${p.status==='pausado'?'Ativar':'Pausar'}</button><button class="danger" onclick="removerProduto(${p.id})">Excluir</button></div></div>`).join('')||'<p>Nenhum produto encontrado.</p>'}
function somaStats(campo){return Object.values(statsProdutos()).reduce((t,s)=>t+(+s[campo]||0),0)}
function atualizarDashboard(){qs('dashVisitantes').innerText=statsLoja().visitas||0;qs('dashAberturas').innerText=somaStats('aberturas');qs('dashCarrinho').innerText=somaStats('carrinho');qs('dashWhats').innerText=somaStats('whatsapp');const stats=statsProdutos();const top=todosProdutos().map(p=>({p,s:stats[p.id]||{}})).sort((a,b)=>(b.s.aberturas||0)-(a.s.aberturas||0)).slice(0,5);qs('dashMaisVistos').innerHTML=top.map(x=>`<div class="stat-prod"><img src="${src(x.p.imagemCapa)}"><div><strong>${x.p.nome}</strong><small>${moeda(x.p.preco)}</small></div><div class="stat-numeros"><span>👁️ ${x.s.aberturas||0}</span></div></div>`).join('')||'<p>Nenhum dado ainda.</p>'}
function renderEstatisticas(){const stats=statsProdutos();qs('estatisticasLista').innerHTML=todosProdutos().map(p=>{const s=stats[p.id]||{};return`<div class="stat-prod"><img src="${src(p.imagemCapa)}"><div><strong>${p.nome}</strong><small>${p.categoria} • ${moeda(p.preco)}</small></div><div class="stat-numeros"><span>👁️ ${s.aberturas||0}</span><span>🛒 ${s.carrinho||0}</span><span>💬 ${s.whatsapp||0}</span></div></div>`}).join('')}
function zerarEstatisticas(){if(confirm('Zerar estatísticas deste navegador?')){localStorage.removeItem('rcruzStatsProdutos');localStorage.removeItem('rcruzStatsLoja');atualizarDashboard();renderEstatisticas()}}
function addMsg(tipo,html){const chat=qs('iaChat');chat.innerHTML+=`<div class="msg ${tipo}">${html}</div>`;chat.scrollTop=chat.scrollHeight}
function abrirPerguntaIA(){aba('ia');qs('iaComando').focus()}
function comandoRapidoIA(txt){aba('ia');qs('iaComando').value=txt;executarComandoIA()}
function executarComandoIA(){const cmd=qs('iaComando').value.trim();if(!cmd)return;addMsg('user',`<p>${cmd}</p>`);qs('iaComando').value='';const res=interpretarIA(cmd);addMsg('bot',res)}
function interpretarIA(cmd){const c=cmd.toLowerCase();if(c.includes('promo')||c.includes('desconto'))return planoIA('Promoção criada como sugestão',['Selecionar produto mais relacionado ao comando','Aplicar selo Promoção','Colocar o produto em destaque','Gerar texto para WhatsApp e Instagram'],()=>aplicarPromocaoIA(c));if(c.includes('descri')||c.includes('anúncio')||c.includes('anuncio'))return gerarTextoProdutoIA(c);if(c.includes('mais clique')||c.includes('mais visto')||c.includes('estat'))return resumoStatsIA();if(c.includes('whatsapp'))return textoWhatsIA();if(c.includes('instagram')||c.includes('post'))return textoInstaIA();if(c.includes('cor')||c.includes('bot'))return planoIA('Alteração visual sugerida',['Mudar botão para azul premium','Manter fundo escuro','Usar destaque neon nos cards'],()=>aplicarTemaAzul());return `<strong>Entendi.</strong><p>Posso ajudar com produto, promoção, descrição, WhatsApp, Instagram, estatísticas e configurações básicas. Tente: “crie descrição para projetor” ou “coloque o projetor em promoção”.</p>`}
function planoIA(titulo,itens,fn){const id='ia_'+Date.now();window[id]=fn;return`<strong>${titulo}</strong><div class="ia-plano"><p>Plano que posso aplicar:</p><ul>${itens.map(i=>`<li>${i}</li>`).join('')}</ul><button onclick="${id}()">Aplicar alterações</button></div>`}
function produtoRelacionado(texto){let lista=todosProdutos();return lista.find(p=>texto.includes((p.nome||'').toLowerCase().split(' ')[0])||texto.includes(p.categoria))||lista[0]}
function aplicarPromocaoIA(c){const p=produtoRelacionado(c);if(!p)return;const lista=extras();const base=buscarBase(p.id);let i=lista.findIndex(x=>String(x.id)===String(p.id)||String(x.originalId)===String(p.id));const novo={...p,status:'promocao',destaque:true,precoAntigo:p.precoAntigo||Math.round(p.preco*1.2),etiquetas:[...new Set([...(p.etiquetas||[]),'Promoção','Oferta Rcruz'])]};if(base&&i===-1)lista.push({...novo,id:Date.now(),originalId:p.id});else if(i!==-1)lista[i]={...lista[i],...novo};salvarExtras(lista);listarProdutos();addMsg('bot',`<p>✅ Promoção aplicada em <strong>${p.nome}</strong>.</p>`)}
function gerarTextoProdutoIA(c){const p=produtoRelacionado(c)||{};return`<strong>Descrição sugerida</strong><div class="ia-plano"><p>${p.nome||'Produto Rcruz'}</p><p>Produto selecionado pela Rcruz para quem procura qualidade, praticidade e ótimo custo-benefício.</p><ul><li>Atendimento rápido pelo WhatsApp</li><li>Produto com fotos e informações claras</li><li>Ideal para uso no dia a dia</li></ul><button onclick="copiarTextoIA('Produto selecionado pela Rcruz com qualidade e atendimento rápido pelo WhatsApp.')">Copiar texto</button></div>`}
function resumoStatsIA(){return`<strong>Resumo das estatísticas</strong><p>Visitantes registrados: ${statsLoja().visitas||0}</p><p>Cliques em produtos: ${somaStats('aberturas')}</p><p>Cliques no WhatsApp: ${somaStats('whatsapp')}</p>`}
function textoWhatsIA(){return`<strong>Mensagem para WhatsApp</strong><div class="ia-plano"><p>Olá! Vi um produto no site da Rcruz e gostaria de consultar disponibilidade, valor atualizado e forma de entrega.</p><button onclick="copiarTextoIA('Olá! Vi um produto no site da Rcruz e gostaria de consultar disponibilidade, valor atualizado e forma de entrega.')">Copiar</button></div>`}
function textoInstaIA(){return`<strong>Post para Instagram</strong><div class="ia-plano"><p>🔥 Novidades na Rcruz! Produtos selecionados, atendimento rápido pelo WhatsApp e ofertas especiais. Chame agora e garanta o seu!</p><button onclick="copiarTextoIA('🔥 Novidades na Rcruz! Produtos selecionados, atendimento rápido pelo WhatsApp e ofertas especiais. Chame agora e garanta o seu!')">Copiar</button></div>`}
function aplicarTemaAzul(){const cfg=configLoja();cfg.corPrimaria='#00d9ff';cfg.corBotao='#0077ff';salvarJSON('rcruzConfigLoja',cfg);addMsg('bot','<p>✅ Tema azul premium salvo.</p>')}
function copiarTextoIA(t){navigator.clipboard?.writeText(t);alert('Copiado.')}
function limparIAChat(){qs('iaChat').innerHTML='<div class="msg bot"><strong>IA Rcruz</strong><p>Conversa limpa. O que você deseja fazer agora?</p></div>'}
function gerarIAForm(){const nome=qs('nome').value||'Produto Rcruz';qs('descricao').value=`${nome}\n\nProduto selecionado pela Rcruz com ótimo custo-benefício, qualidade e atendimento rápido pelo WhatsApp.\n\nDestaques:\n✓ Fácil de usar\n✓ Ideal para o dia a dia\n✓ Produto anunciado com fotos claras\n✓ Suporte antes da compra`;qs('etiquetas').value='Novo, Rcruz'}
function exportarProdutos(){baixar('backup-produtos-rcruz.json',extras())}
function importarProdutos(e){lerArquivoJSON(e,arr=>{if(Array.isArray(arr)){salvarExtras(arr);listarProdutos();alert('Produtos importados.')}})}
function exportarTudo(){baixar('backup-completo-rcruz.json',{produtos:extras(),config:configLoja(),statsProdutos:statsProdutos(),statsLoja:statsLoja()})}
function importarTudo(e){lerArquivoJSON(e,obj=>{if(obj.produtos)salvarExtras(obj.produtos);if(obj.config)salvarJSON('rcruzConfigLoja',obj.config);if(obj.statsProdutos)salvarJSON('rcruzStatsProdutos',obj.statsProdutos);if(obj.statsLoja)salvarJSON('rcruzStatsLoja',obj.statsLoja);carregarConfig();alert('Backup completo importado.')})}
function baixar(nome,dados){const blob=new Blob([JSON.stringify(dados,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=nome;a.click();URL.revokeObjectURL(url)}
function lerArquivoJSON(e,cb){const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{cb(JSON.parse(r.result))}catch{alert('Arquivo inválido.')}};r.readAsText(f);e.target.value=''}
carregarConfig();

/* ===== IA Rcruz 8.1 Inteligente =====
   Observação: esta IA é local/offline. Ela interpreta comandos por regras e aplica alterações no localStorage.
*/
function limparAcentosIA(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function escaparIA(t){return String(t||'').replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function palavrasIA(t){return limparAcentosIA(t).split(/[^a-z0-9]+/).filter(p=>p.length>2)}
function scoreProdutoIA(produto, comando){
  const texto=limparAcentosIA(`${produto.nome} ${produto.categoria} ${produto.descricao||''} ${(produto.etiquetas||[]).join(' ')}`)
  const termos=palavrasIA(comando)
  let score=0
  termos.forEach(termo=>{
    if(texto.includes(termo)) score+=3
    if((produto.nome||'').toLowerCase().includes(termo)) score+=5
    if(termo.length>4 && texto.includes(termo.slice(0,4))) score+=1
  })
  return score
}
function produtoRelacionado(texto){
  const lista=todosProdutos().map(normalizar)
  if(!lista.length) return null
  const rank=lista.map(p=>({p,score:scoreProdutoIA(p,texto)})).sort((a,b)=>b.score-a.score)
  return rank[0].score>0 ? rank[0].p : lista[0]
}
function detectarIntencoesIA(cmd){
  const c=limparAcentosIA(cmd)
  return {
    promocao: /(promo|promocao|oferta|desconto|liquidacao|black)/.test(c),
    pausar: /(paus|parar|tirar.*venda|suspender)/.test(c),
    ativar: /(ativ|reativ|voltar.*vender|reiniciar)/.test(c),
    destacar: /(destaque|destacar|topo|primeiro|home)/.test(c),
    descricao: /(descri|descricao|anuncio|anúncio|texto.*produto|mercado livre|shopee)/.test(c),
    whatsapp: /(whats|zap|mensagem)/.test(c),
    instagram: /(instagram|insta|post|publica)/.test(c),
    estatisticas: /(estat|mais visto|mais clique|forte|acesso|relatorio|relatório)/.test(c),
    tema: /(cor|tema|botao|botão|visual|aparencia|aparência)/.test(c),
    revisar: /(revis|problema|faltando|sem foto|sem descricao|sem descrição|incompleto)/.test(c),
    adicionar: /(adicion|cadastr|novo produto|criar produto)/.test(c)
  }
}
function executarComandoIA(){
  const input=qs('iaComando')
  const cmd=input.value.trim()
  if(!cmd)return
  addMsg('user',`<p>${escaparIA(cmd)}</p>`)
  input.value=''
  const res=interpretarIA(cmd)
  addMsg('bot',res)
}
function interpretarIA(cmd){
  const i=detectarIntencoesIA(cmd)
  if(i.estatisticas) return resumoStatsIA()
  if(i.revisar) return revisarLojaIA()
  if(i.tema) return planoTemaIA(cmd)
  if(i.whatsapp) return textoWhatsIA(cmd)
  if(i.instagram) return textoInstaIA(cmd)
  if(i.descricao) return gerarTextoProdutoIA(cmd)
  if(i.promocao || i.pausar || i.ativar || i.destacar) return planoProdutoIA(cmd,i)
  if(i.adicionar) return planoAdicionarProdutoIA(cmd)
  return ajudaIAInteligente(cmd)
}
function produtoBoxIA(p){
  if(!p) return ''
  return `<div class="ia-produto-detectado"><img src="${src(p.imagemCapa)}"><div><strong>${escaparIA(p.nome)}</strong><small>${escaparIA(p.categoria)} • ${moeda(p.preco)} • ${escaparIA(p.status)}</small><div>${(p.etiquetas||[]).map(e=>`<span class="ia-chip">${escaparIA(e)}</span>`).join('')}</div></div></div>`
}
function salvarAlteracaoProdutoIA(p, alteracoes){
  if(!p) return false
  const lista=extras()
  const base=buscarBase(p.id)
  let idx=lista.findIndex(x=>String(x.id)===String(p.id)||String(x.originalId)===String(p.id))
  const atualizado={...normalizar(p),...alteracoes}
  if(base && idx===-1){lista.push({...atualizado,id:Date.now(),originalId:p.id})}
  else if(idx!==-1){lista[idx]={...lista[idx],...atualizado}}
  else {lista.push({...atualizado,id:p.id||Date.now()})}
  salvarExtras(lista); listarProdutos(); atualizarDashboard(); renderEstatisticas?.()
  return true
}
function planoProdutoIA(cmd,intencoes){
  const p=produtoRelacionado(cmd)
  const alteracoes={}
  const passos=[]
  if(intencoes.promocao){
    alteracoes.status='promocao'; alteracoes.destaque=true
    alteracoes.precoAntigo=p?.precoAntigo || Math.round((p?.preco||100)*1.2)
    alteracoes.etiquetas=[...new Set([...(p?.etiquetas||[]),'Promoção','Oferta Rcruz'])]
    passos.push('Aplicar status Promoção','Adicionar selo Oferta Rcruz','Colocar o produto em destaque')
  }
  if(intencoes.pausar){alteracoes.status='pausado'; passos.push('Pausar venda do produto')}
  if(intencoes.ativar){alteracoes.status='ativo'; passos.push('Reativar venda do produto')}
  if(intencoes.destacar){alteracoes.destaque=true; alteracoes.ordem=1; passos.push('Colocar em destaque','Mover para o topo da loja')}
  if(!passos.length) passos.push('Analisar produto e preparar alteração')
  const id='ia_apply_'+Date.now(); window[id]=()=>{salvarAlteracaoProdutoIA(p,alteracoes); addMsg('bot',`<p>✅ Alteração aplicada em <strong>${escaparIA(p.nome)}</strong>.</p>`)}
  return `<strong>Plano inteligente pronto</strong><div class="ia-plano pro"><p>Produto identificado:</p>${produtoBoxIA(p)}<p>Vou fazer:</p><ul>${passos.map(x=>`<li>${x}</li>`).join('')}</ul><div class="ia-acoes-grid"><button onclick="${id}()">Aplicar alterações</button><button class="sec" onclick="editarProduto(${p.id})">Editar produto</button></div></div>`
}
function descricaoPorCategoriaIA(p){
  const cat=limparAcentosIA(p.categoria||p.nome)
  const nome=p.nome||'Produto Rcruz'
  if(cat.includes('projetor') || limparAcentosIA(nome).includes('projetor')) return `${nome}\n\nTransforme qualquer ambiente em uma experiência de cinema com este projetor selecionado pela Rcruz. Ideal para filmes, séries, jogos, apresentações e momentos em família.\n\nDestaques:\n✓ Imagem de ótima qualidade\n✓ Fácil instalação\n✓ Compatível com notebook, celular, TV Stick e videogame\n✓ Ideal para casa, trabalho e lazer\n✓ Atendimento rápido pelo WhatsApp\n\nProduto com excelente custo-benefício para quem quer tecnologia e praticidade.`
  if(cat.includes('gamer') || /mouse|teclado|headset|rgb/i.test(nome)) return `${nome}\n\nProduto gamer com visual moderno, boa pegada e desempenho ideal para jogar, estudar ou trabalhar. Uma ótima opção para montar ou melhorar seu setup.\n\nDestaques:\n✓ Design gamer moderno\n✓ Boa resposta para uso diário\n✓ Ideal para PC e notebook\n✓ Ótimo acabamento\n✓ Produto selecionado pela Rcruz\n\nPerfeito para quem busca estilo, qualidade e preço justo.`
  if(cat.includes('decor') || /astronauta|luz|led/i.test(nome)) return `${nome}\n\nProduto ideal para deixar seu ambiente mais bonito, moderno e aconchegante. Ótima escolha para quarto, decoração, presente e momentos de relaxamento.\n\nDestaques:\n✓ Visual diferenciado\n✓ Fácil de usar\n✓ Ótimo para presente\n✓ Combina com quarto, sala e setup\n✓ Atendimento pelo WhatsApp\n\nUm produto criativo que valoriza qualquer ambiente.`
  return `${nome}\n\nProduto selecionado pela Rcruz para quem procura praticidade, qualidade e ótimo custo-benefício. Ideal para o dia a dia e para quem gosta de tecnologia com atendimento rápido.\n\nDestaques:\n✓ Fácil de usar\n✓ Produto prático\n✓ Boa apresentação\n✓ Atendimento rápido pelo WhatsApp\n✓ Anúncio com fotos e informações claras\n\nConsulte disponibilidade e formas de entrega pelo WhatsApp.`
}
function gerarTextoProdutoIA(cmd){
  const p=produtoRelacionado(cmd)||{}
  const texto=descricaoPorCategoriaIA(p)
  const mercado=`${p.nome||'Produto Rcruz'} - Produto com ótimo custo-benefício, fotos reais e atendimento rápido. Ideal para quem busca qualidade, praticidade e compra segura. Consulte disponibilidade antes da compra.`
  const idCopy='ia_copy_'+Date.now(); window[idCopy]=()=>copiarTextoIA(texto)
  const idApply='ia_desc_'+Date.now(); window[idApply]=()=>{salvarAlteracaoProdutoIA(p,{descricao:texto,etiquetas:[...new Set([...(p.etiquetas||[]),'Descrição IA'])]}); addMsg('bot',`<p>✅ Descrição aplicada em <strong>${escaparIA(p.nome)}</strong>.</p>`)}
  return `<strong>Descrição premium gerada</strong><div class="ia-plano pro">${produtoBoxIA(p)}<div class="ia-texto-gerado">${escaparIA(texto)}</div><p><strong>Versão curta para marketplace:</strong></p><div class="ia-texto-gerado">${escaparIA(mercado)}</div><div class="ia-acoes-grid"><button onclick="${idApply}()">Aplicar no produto</button><button class="sec" onclick="${idCopy}()">Copiar descrição</button></div></div>`
}
function textoWhatsIA(cmd){
  const p=produtoRelacionado(cmd)
  const texto=p?`Olá! Tenho interesse no produto ${p.nome}.\n\nPode me informar se ainda está disponível, valor atualizado e forma de entrega?`:'Olá! Vi a loja Rcruz e gostaria de saber mais sobre os produtos disponíveis.'
  const id='ia_w_'+Date.now(); window[id]=()=>copiarTextoIA(texto)
  return `<strong>Mensagem pronta para WhatsApp</strong><div class="ia-plano pro">${p?produtoBoxIA(p):''}<div class="ia-texto-gerado">${escaparIA(texto)}</div><button onclick="${id}()">Copiar mensagem</button></div>`
}
function textoInstaIA(cmd){
  const p=produtoRelacionado(cmd)
  const texto=p?`🔥 ${p.nome} na Rcruz!\n\nProduto selecionado, atendimento rápido pelo WhatsApp e preço especial. Chame agora e consulte disponibilidade.\n\n#Rcruz #Eletronicos #Oferta #Tecnologia`:`🔥 Novidades na Rcruz! Produtos selecionados, atendimento rápido e ofertas especiais pelo WhatsApp. #Rcruz #Eletronicos`
  const id='ia_i_'+Date.now(); window[id]=()=>copiarTextoIA(texto)
  return `<strong>Post para Instagram</strong><div class="ia-plano pro">${p?produtoBoxIA(p):''}<div class="ia-texto-gerado">${escaparIA(texto)}</div><button onclick="${id}()">Copiar post</button></div>`
}
function resumoStatsIA(){
  const stats=statsProdutos(); const lista=todosProdutos().map(p=>({p,s:stats[p.id]||{}})).sort((a,b)=>((b.s.aberturas||0)+(b.s.carrinho||0)+(b.s.whatsapp||0))-((a.s.aberturas||0)+(a.s.carrinho||0)+(a.s.whatsapp||0))).slice(0,5)
  return `<strong>Relatório inteligente</strong><div class="ia-plano pro"><p>Visitantes registrados: <strong>${statsLoja().visitas||0}</strong></p><p>Cliques em produtos: <strong>${somaStats('aberturas')}</strong> • Carrinho: <strong>${somaStats('carrinho')}</strong> • WhatsApp: <strong>${somaStats('whatsapp')}</strong></p><p>Produtos mais fortes:</p><ul>${lista.map(x=>`<li>${escaparIA(x.p.nome)} — 👁️ ${x.s.aberturas||0} 🛒 ${x.s.carrinho||0} 💬 ${x.s.whatsapp||0}</li>`).join('')}</ul></div>`
}
function revisarLojaIA(){
  const problemas=[]
  todosProdutos().forEach(p=>{if(!p.imagemCapa)problemas.push(`${p.nome}: sem foto de capa`); if(!p.descricao||p.descricao.length<50)problemas.push(`${p.nome}: descrição curta`); if(!p.preco)problemas.push(`${p.nome}: sem preço`); if(!p.etiquetas||!p.etiquetas.length)problemas.push(`${p.nome}: sem etiquetas`)})
  return `<strong>Revisão da loja</strong><div class="ia-plano pro">${problemas.length?`<p>Encontrei pontos para melhorar:</p><ul>${problemas.map(p=>`<li>${escaparIA(p)}</li>`).join('')}</ul>`:'<p>✅ Não encontrei problemas básicos nos produtos.</p>'}<p>Sugestão: mantenha foto de capa, descrição completa, etiquetas e status correto em todos os produtos.</p></div>`
}
function planoTemaIA(cmd){
  const c=limparAcentosIA(cmd); let cfg={corPrimaria:'#00d9ff',corBotao:'#0077ff'}; let nome='Azul Rcruz Premium'
  if(c.includes('roxo')){cfg={corPrimaria:'#a855f7',corBotao:'#7c3aed'};nome='Roxo Premium'}
  if(c.includes('vermelho')){cfg={corPrimaria:'#ef4444',corBotao:'#dc2626'};nome='Vermelho Oferta'}
  if(c.includes('verde')){cfg={corPrimaria:'#22c55e',corBotao:'#16a34a'};nome='Verde WhatsApp'}
  const id='ia_tema_'+Date.now(); window[id]=()=>{const atual=configLoja();Object.assign(atual,cfg);salvarJSON('rcruzConfigLoja',atual);addMsg('bot',`<p>✅ Tema ${nome} salvo. Atualize a loja para ver.</p>`)}
  return `<strong>Tema sugerido: ${nome}</strong><div class="ia-plano pro"><p>Vou alterar as cores principais e botões mantendo o estilo escuro da Rcruz.</p><div><span class="ia-chip">${cfg.corPrimaria}</span><span class="ia-chip">${cfg.corBotao}</span></div><button onclick="${id}()">Aplicar tema</button></div>`
}
function planoAdicionarProdutoIA(cmd){
  return `<strong>Cadastro assistido</strong><div class="ia-plano pro"><p>Para adicionar um produto com ajuda da IA:</p><ol><li>Clique em <strong>Novo produto</strong>.</li><li>Digite o nome e preço.</li><li>Envie as fotos.</li><li>Clique em <strong>Gerar descrição IA</strong>.</li></ol><button onclick="novoProduto()">Abrir cadastro</button></div>`
}
function ajudaIAInteligente(cmd){
  return `<strong>Não apliquei nada ainda.</strong><div class="ia-plano pro"><p>Consigo entender comandos como:</p><ul><li>“Coloque o projetor em promoção”</li><li>“Pause o astronauta”</li><li>“Ative o mouse gamer”</li><li>“Crie descrição para o projetor”</li><li>“Crie post para Instagram do kit de gravação”</li><li>“Mostre produtos mais fortes”</li><li>“Revisar produtos incompletos”</li></ul><p>Quanto mais específico o nome do produto, melhor.</p></div>`
}
function gerarIAForm(){
  const nome=qs('nome').value||'Produto Rcruz'
  const p={nome,categoria:qs('categoria').value,descricao:qs('descricao').value,etiquetas:qs('etiquetas').value.split(',').map(x=>x.trim()).filter(Boolean)}
  qs('descricao').value=descricaoPorCategoriaIA(p)
  const baseTags=new Set([...(p.etiquetas||[]),'Rcruz','Novo'])
  if(qs('categoria').value==='gamer')baseTags.add('Gamer')
  if(qs('categoria').value==='projetores')baseTags.add('Projetor')
  qs('etiquetas').value=[...baseTags].join(', ')
}
