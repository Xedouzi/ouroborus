(function(){
var calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,NS='http://www.w3.org/2000/svg';
function um(s,r){return (r||document).querySelector(s);}
// cria elemento sempre com textContent: nada digitado vira HTML
function cria(tag,texto,classe){var e=document.createElement(tag);if(texto!=null)e.textContent=texto;if(classe)e.className=classe;return e;}
function botao(texto,classe,fn){var b=cria('button',texto,classe);b.type='button';b.addEventListener('click',fn);return b;}
function svg(tag,at){var e=document.createElementNS(NS,tag);for(var k in at)e.setAttribute(k,at[k]);return e;}
function brl(v){return v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});}

// ---------- editor de workflows ----------
(function(){
  var I={
    loja:'M4 9l1.5-5h13L20 9M4 9h16M5 9v11h14V9M9.5 20v-6h5v6',se:'M4 12h5M9 12c4 0 3-6 7-6h4M9 12c4 0 3 6 7 6h4M17 3l3 3-3 3M17 15l3 3-3 3',caixa:'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',
    doc:'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',zap:'M4 20l1.4-4A8 8 0 1 1 8.5 19zM9 10h6M9 13.5h4',relogio:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.5 2',pix:'M12 3l9 9-9 9-9-9zM8 12h8M12 8v8',
    form:'M4 4h16v16H4zM8 9h8M8 13h8M8 17h4',ia:'M12 3l2 6 6 3-6 3-2 6-2-6-6-3 6-3zM19 3v4M17 5h4',crm:'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c0-4 2.5-6 6-6s6 2 6 6M16 5a3 3 0 0 1 0 6M18 14c2 .7 3 2.800 3 6',
    mail:'M3 6h18v13H3zM3 7l9 7 9-7',sino:'M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4',tabela:'M4 5h16v14H4zM4 10h16M4 14.500h16M10 5v14',filtro:'M4 5h16l-6 8v6l-4-2v-4z',cerebro:'M4 7h16M4 12h16M4 17h16M8 4v16M16 4v16',agenda:'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',pessoa:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-5 3-7 8-7s8 2 8 7'};
  // x e y em % da tela. passos: nos que rodam juntos, em ordem
  var W=[
   {n:'Pedido da loja',d:'O pedido entra, o pagamento é conferido e cada área recebe a sua parte.',
    nos:{a:[8,42,'Pedido recebido','Loja virtual','loja','#FF8A98','gatilho','Dispara assim que alguém compra na loja.',{Pedido:'2087',Cliente:'Cliente 18',Total:'R$ 189,90'}],
      b:[28,42,'Pagou?','Condição','se','#FFD166','','Olha a situação do pagamento e escolhe o caminho.',{'Regra':'pagamento = aprovado'}],
      c:[50,20,'Baixar estoque','Sistema','caixa','#7CD6F5','','Tira os itens vendidos do estoque.',{Produto:'Mochila urbana',Antes:'12 un.',Depois:'11 un.'}],
      d:[71,20,'Emitir nota','Fiscal','doc','#B7A2FF','','Preenche e emite a nota com os dados do pedido.',{Nota:'000.412',Valor:'R$ 189,90'}],
      e:[91,20,'Avisar cliente','WhatsApp','zap','#5FE39A','','Envia a confirmação com a nota.',{Mensagem:'Pedido 2087 confirmado. A nota segue em anexo.'}],
      f:[50,72,'Esperar 30 min','Pausa','relogio','#FFB454','','Dá um tempo para o cliente concluir.',{'Tempo':'30 minutos'}],
      g:[71,72,'Lembrar do Pix','WhatsApp','pix','#5FE39A','','Manda o código de novo, com educação.',{Mensagem:'O seu Pix do pedido 2087 ainda está disponível.'}]},
    fios:[['a','b'],['b','c','sim'],['c','d'],['d','e'],['b','f','não'],['f','g']],casos:[['Pago',[['a'],['b'],['c'],['d'],['e']]],['Não pago',[['a'],['b'],['f'],['g']]]]},
   {n:'Atendimento com IA',d:'A IA responde as dúvidas, consulta a agenda e chama uma pessoa quando precisa.',
    nos:{a:[8,32,'Mensagem chega','WhatsApp','zap','#5FE39A','gatilho','Dispara a cada mensagem nova.',{Cliente:'Cliente 07',Texto:'Tem horário amanhã à tarde?'}],
      b:[34,32,'Agente de IA','Entende e decide','ia','#FF8A98','agente','Lê a mensagem, consulta as ferramentas e escreve a resposta.',{'Intenção':'agendar',Resposta:'Temos 14h e 16h. Qual prefere?'}],
      m1:[22,78,'Modelo','Linguagem','cerebro','#B7A2FF','mini','O modelo de IA que escreve as respostas.',{Tom:'cordial e direto'}],
      m2:[34,78,'Memória','Conversa','tabela','#7CD6F5','mini','Lembra o que o cliente já disse.',{'Guardadas':'últimas 10 mensagens'}],
      m3:[46,78,'Agenda','Consulta','agenda','#FFD166','mini','Mostra os horários livres de verdade.',{'Livres amanhã':'14h e 16h'}],
      c:[61,32,'Resolveu?','Condição','se','#FFD166','','Verifica se a IA conseguiu ajudar.',{Regra:'resolvido = sim'}],
      d:[86,16,'Responder','WhatsApp','zap','#5FE39A','','Envia a resposta ao cliente.',{Mensagem:'Temos 14h e 16h. Qual prefere?'}],
      e:[86,62,'Chamar a equipe','Aviso','pessoa','#FFB454','','Passa a conversa para uma pessoa, com o resumo.',{Para:'Recepção',Resumo:'Cliente pediu para falar com uma pessoa.'}]},
    fios:[['a','b'],['m1','b','',1],['m2','b','',1],['m3','b','',1],['b','c'],['c','d','sim'],['c','e','não']],casos:[['Dúvida simples',[['a'],['m1','m2','m3'],['b'],['c'],['d']]],['Caso delicado',[['a'],['m1','m2'],['b'],['c'],['e']]]]},
   {n:'Lead do site',d:'O contato chega qualificado ao vendedor certo, sem ninguém copiar dados.',
    nos:{a:[8,45,'Formulário','Site','form','#FF8A98','gatilho','Dispara quando alguém pede um orçamento.',{Nome:'Empresa 15',Pedido:'Loja virtual',Prazo:'30 dias'}],
      b:[28,45,'Classificar','IA','ia','#B7A2FF','','Lê o pedido e dá uma nota de interesse.',{Nota:'9 de 10',Motivo:'prazo curto e pedido claro'}],
      c:[48,45,'É urgente?','Condição','se','#FFD166','','Separa quem quer fechar agora.',{Regra:'nota maior que 7'}],
      d:[69,20,'Criar no CRM','Sistema','crm','#7CD6F5','','Cadastra o contato no funil.',{Etapa:'Novo contato','Responsável':'Vendedor 2'}],
      e:[91,20,'Avisar vendedor','Celular','sino','#FFB454','','Manda o aviso com o resumo do pedido.',{Aviso:'Empresa 15 quer uma loja virtual em 30 dias.'}],
      f:[69,72,'Salvar contato','Planilha','tabela','#5FE39A','','Guarda o contato para depois.',{Linha:'148'}],
      g:[91,72,'Enviar material','E-mail','mail','#FF8A98','','Envia uma apresentação e agenda o retorno.',{Assunto:'Como funciona uma loja virtual'}]},
    fios:[['a','b'],['b','c'],['c','d','sim'],['d','e'],['c','f','não'],['f','g']],casos:[['Quer fechar logo',[['a'],['b'],['c'],['d'],['e']]],['Só pesquisando',[['a'],['b'],['c'],['f'],['g']]]]},
   {n:'Fechamento do mês',d:'No dia certo, os relatórios saem e cada pessoa recebe o seu.',
    nos:{a:[8,45,'Todo dia 1º, 8h','Agendamento','relogio','#FF8A98','gatilho','Dispara sozinho, na data marcada.',{'Próxima':'1º de janeiro, 8h'}],
      b:[29,20,'Ler vendas','Loja','loja','#7CD6F5','','Busca as vendas do mês.',{Vendas:'342'}],
      c:[29,72,'Ler despesas','Planilha','tabela','#5FE39A','','Busca as despesas lançadas.',{'Lançamentos':'57'}],
      d:[51,45,'Juntar e conferir','Regra','filtro','#FFD166','','Cruza as duas bases e aponta o que não bate.',{Conferidos:'399','Diferenças':'2'}],
      e:[72,45,'Montar relatório','PDF','doc','#B7A2FF','','Gera o relatório com gráficos.',{'Páginas':'4'}],
      f:[92,20,'Enviar à gestão','E-mail','mail','#FF8A98','','Envia o relatório completo.',{Para:'Gestão'}],
      g:[92,72,'Apontar diferenças','Aviso','sino','#FFB454','','Avisa quem precisa corrigir.',{Para:'Financeiro',Itens:'2'}]},
    fios:[['a','b'],['a','c'],['b','d'],['c','d'],['d','e'],['e','f'],['e','g','se houver']],casos:[['Com diferenças',[['a'],['b','c'],['d'],['e'],['f','g']]],['Tudo certo',[['a'],['b','c'],['d'],['e'],['f']]]]}];
  // tela estreita: o fluxo desce em pe. coluna em %, linha
  var EMPE=[{a:[50,0],b:[50,1],c:[27,2],d:[27,3],e:[27,4],f:[73,2],g:[73,3]},{a:[32,0],b:[32,1],m1:[82,0],m2:[82,1],m3:[82,2],c:[32,2],d:[32,3],e:[73,3]},{a:[50,0],b:[50,1],c:[50,2],d:[27,3],e:[27,4],f:[73,3],g:[73,4]},{a:[50,0],b:[27,1],c:[73,1],d:[50,2],e:[50,3],f:[27,4],g:[73,4]}],ALT=112,emPe=false;
  function estreita(){return um('.fx-rola',r).clientWidth<700;}
  var r=um('#workflows'),abas=um('.fx-abas',r),tela=um('.fx-tela',r),des=um('svg',tela),lado=um('.fx-lado',r),log=um('.fx-log',r),rodar=um('.fx-rodar',r),casos=um('.fx-caso',r),w,caso,els,pos,fios,vez=0,atual=0;
  // medidas lidas da tela: o no muda de tamanho entre computador e celular
  function meia(k){return els[k].firstChild.offsetWidth/2+2;}
  function traca(){
    var L=tela.clientWidth,A=tela.clientHeight;
    fios.forEach(function(f){
      var p=pos[f.a],q=pos[f.b],x1=p[0]*L/100,y1=p[1]*A/100,x2=q[0]*L/100,y2=q[1]*A/100,d;
      if(emPe){var c0=els[f.a].firstChild,c1=els[f.b].firstChild;if(f.sub){x1-=c0.offsetWidth/2+3;x2+=c1.offsetWidth/2+5;var k=(x1-x2)/2;d='M'+x1+' '+y1+'C'+(x1-k)+' '+y1+' '+(x2+k)+' '+y2+' '+x2+' '+y2;}else{y1=els[f.a].offsetTop+els[f.a].offsetHeight+6;y2=els[f.b].offsetTop+c1.offsetTop-5;var v=Math.max(12,(y2-y1)*.6);d='M'+x1+' '+y1+'C'+x1+' '+(y1+v)+' '+x2+' '+(y2-v)+' '+x2+' '+y2;}}
      else if(f.sub){y1=els[f.a].offsetTop+els[f.a].firstChild.offsetTop-3;y2=els[f.b].offsetTop+els[f.b].offsetHeight+5;x2+=(x1-x2)*.35;d='M'+x1+' '+y1+'C'+x1+' '+(y1-34)+' '+x2+' '+(y2+34)+' '+x2+' '+y2;}
      else{x1+=meia(f.a);x2-=meia(f.b);var c=Math.max(34,Math.abs(x2-x1)/2);d='M'+x1+' '+y1+'C'+(x1+c)+' '+y1+' '+(x2-c)+' '+y2+' '+x2+' '+y2;}
      f.p.setAttribute('d',d);if(f.t){f.t.setAttribute('x',(x1+x2)/2);f.t.setAttribute('y',(y1+y2)/2+4);}});
  }
  function painel(k){
    var n=w.nos[k];for(var j in els)els[j].setAttribute('aria-pressed',j===k);
    lado.textContent='';var dl=cria('dl',null,'fx-dados');for(var c in n[8]){var v=cria('div');v.append(cria('dt',c),cria('dd',n[8][c]));dl.append(v);}
    lado.append(cria('h3',n[2]),cria('p',n[7]),dl);
  }
  function limpa(){vez++;rodar.disabled=false;log.textContent='';for(var k in els)els[k].classList.remove('roda','ok');fios.forEach(function(f){f.p.classList.remove('feito');if(f.t)f.t.classList.remove('feito');});des.querySelectorAll('.pulso-fio').forEach(function(p){p.remove();});}
  function arrasta(b,k){
    var ini=null,mexeu=false;
    b.addEventListener('pointerdown',function(e){if(e.pointerType==='touch'||e.button)return;ini=[e.clientX,e.clientY,pos[k][0],pos[k][1]];mexeu=false;b.setPointerCapture(e.pointerId);});
    b.addEventListener('pointermove',function(e){if(!ini)return;var dx=e.clientX-ini[0],dy=e.clientY-ini[1];if(!mexeu&&Math.hypot(dx,dy)<5)return;mexeu=true;
      pos[k]=[Math.max(7,Math.min(93,ini[2]+dx/tela.clientWidth*100)),Math.max(emPe?6:10,Math.min(emPe?92:82,ini[3]+dy/tela.clientHeight*100))];b.style.left=pos[k][0]+'%';b.style.top=pos[k][1]+'%';traca();});
    ['pointerup','pointercancel'].forEach(function(n){b.addEventListener(n,function(){ini=null;});});
    b.addEventListener('click',function(){if(mexeu){mexeu=false;return;}painel(k);});
  }
  function abre(i){
    w=W[i];atual=i;caso=0;emPe=estreita();r.classList.toggle('em-pe',emPe);var fim=0;if(emPe)for(var q in EMPE[i])fim=Math.max(fim,EMPE[i][q][1]);tela.style.height=emPe?(fim+1)*ALT+22+'px':'';
    [].forEach.call(abas.children,function(b,j){b.setAttribute('aria-selected',i===j);b.tabIndex=i===j?0:-1;});
    um('.fx-barra p',r).textContent=w.d;tela.querySelectorAll('.no-fx').forEach(function(e){e.remove();});des.textContent='';var df=svg('defs',{});[['sai','circle',{cx:5,cy:5,r:5}],['entra','rect',{x:2,y:0,width:6,height:14,rx:1.5}]].forEach(function(m){if(emPe&&m[0]==='entra')m[2]={x:0,y:2,width:14,height:6,rx:1.5};var k=svg('marker',{id:'fx-'+m[0],markerUnits:'userSpaceOnUse',markerWidth:14,markerHeight:14,refX:emPe&&m[0]==='entra'?7:5,refY:m[0]==='sai'||emPe?5:7});k.append(svg(m[1],m[2]));df.append(k);});des.append(df);els={};pos={};fios=[];
    w.fios.forEach(function(f){var o={a:f[0],b:f[1],sub:f[3],p:svg('path',{'class':'fio'+(f[3]?' sub':''),'marker-start':'url(#fx-sai)','marker-end':f[3]?'':'url(#fx-entra)'})};des.append(o.p);if(f[2]){o.t=svg('text',{'class':'fio-txt'});o.t.textContent=f[2];des.append(o.t);}fios.push(o);});
    for(var k in w.nos){var n=w.nos[k],em=EMPE[i][k],lx=emPe?em[0]:n[0],ly=emPe?(em[1]*ALT+44)/((fim+1)*ALT+22)*100:n[1],b=cria('button',null,'no-fx '+n[6]),c=cria('span',null,'cubo'),s=svg('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});b.type='button';
      s.append(svg('path',{d:I[n[4]],fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round'}));c.append(s);b.style.cssText='left:'+lx+'%;top:'+ly+'%';b.style.setProperty('--c',n[5]);b.append(c,cria('b',n[2]),cria('small',n[3]));pos[k]=[lx,ly];els[k]=b;arrasta(b,k);tela.append(b);}
    casos.textContent='';w.casos.forEach(function(c,j){casos.append(botao(c[0],'',function(){caso=j;[].forEach.call(casos.children,function(x,y){x.setAttribute('aria-pressed',y===j);});executa();}));casos.lastChild.setAttribute('aria-pressed',!j);});
    um('.fx-rola',r).scrollLeft=0;limpa();traca();painel('a');
  }
  function executa(){
    limpa();var minha=vez,ps=w.casos[caso][1],t0=Date.now(),feitos={},T=calmo?120:620;rodar.disabled=true;
    (function passo(i){
      if(minha!==vez)return;
      if(i===ps.length){rodar.disabled=false;var li=cria('li','Concluído: '+Object.keys(feitos).length+' etapas');log.append(li);return;}
      ps[i].forEach(function(k){els[k].classList.add('roda');});painel(ps[i][0]);
      var x=pos[ps[i][0]][0]*tela.clientWidth/100,ro=um('.fx-rola',r);if(ro.scrollWidth>ro.clientWidth+4)ro.scrollTo({left:x-ro.clientWidth/2,behavior:calmo?'auto':'smooth'});
      setTimeout(function(){
        if(minha!==vez)return;
        ps[i].forEach(function(k){els[k].classList.remove('roda');els[k].classList.add('ok');feitos[k]=1;var h=cria('li',w.nos[k][2]+' · '+((Date.now()-t0)/1000).toFixed(1).replace('.',',')+' s');log.append(h);});
        var prox=ps[i+1]||[];
        fios.forEach(function(f){var vai=feitos[f.a]&&prox.indexOf(f.b)>=0;if(!vai||f.p.classList.contains('feito'))return;if(f.t)f.t.classList.add('feito');
          if(calmo||f.sub)f.p.classList.add('feito');else{var p=svg('path',{'class':'pulso-fio',d:f.p.getAttribute('d')});p.style.setProperty('--l',f.p.getTotalLength()+'px');p.addEventListener('animationend',function(){f.p.classList.add('feito');p.remove();});f.p.after(p);}});
        setTimeout(function(){passo(i+1);},calmo?60:420);
      },T);
    })(0);
  }
  W.forEach(function(x,i){var b=botao(x.n,'',function(){abre(i);executa();});b.setAttribute('role','tab');abas.append(b);});
  abas.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;var i=([].indexOf.call(abas.children,document.activeElement)+d+W.length)%W.length;abre(i);abas.children[i].focus();});
  rodar.addEventListener('click',executa);addEventListener('resize',function(){if(estreita()!==emPe)abre(atual);else traca();});abre(0);
  if('IntersectionObserver' in window)new IntersectionObserver(function(l,o){if(l[0].isIntersecting){o.disconnect();if(!vez||vez===1)executa();}},{threshold:.3}).observe(um('.fx-rola',r));
})();

// ---------- planilha ----------
(function(){
  var r=um('#planilha'),d=[['Camiseta','12','59,90'],['Boné','7','45,00'],['Mochila','3','189,90'],['Garrafa','9','74,90'],['','',''],['','','']],tb=um('tbody',r),g=um('.pl-graf',r),tot=um('.pl-rel h3 b',r),b=um('.pl-b',r),arq='',nomes=['Produto','Quantidade','Valor'];
  function numero(t){t=(t||'').replace(/[R$\s]/g,'');if(t.indexOf(',')>=0)t=t.replace(/\./g,'').replace(',','.');return /^\d+(\.\d+)?$/.test(t)?+t:NaN;}
  function conta(){
    var m={},total=0;
    [].forEach.call(tb.rows,function(l){var i=l.querySelectorAll('input'),n=i[0].value.trim(),q=numero(i[1].value),v=numero(i[2].value),tem=n||i[1].value.trim()||i[2].value.trim();
      i[1].classList.toggle('ruim',!!tem&&isNaN(q));i[2].classList.toggle('ruim',!!tem&&isNaN(v));if(!n||isNaN(q)||isNaN(v))return;var k=' '+n;m[k]=(m[k]||0)+q*v;total+=q*v;});
    var ks=Object.keys(m).sort(function(a,c){return m[c]-m[a];});tot.textContent=brl(total);g.textContent='';b.disabled=!total;
    ks.slice(0,6).forEach(function(k){var li=cria('li'),i=cria('i');i.style.setProperty('--v',(total?m[k]/m[ks[0]]*72:0)+'%');li.append(cria('b',Math.round(m[k]/(total||1)*100)+'%'),i,cria('span',k.trim()));li.title=k.trim()+': '+brl(m[k]);g.append(li);});
    // apostrofo na frente evita que o Excel execute um texto como formula
    arq='\ufeffProduto;Total\r\n'+ks.map(function(k){var p=k.trim();if(/^[=+\-@]/.test(p))p="'"+p;return '"'+p.replace(/"/g,'""')+'";'+m[k].toFixed(2).replace('.',',');}).join('\r\n');
  }
  function linha(x){var l=cria('tr'),n=tb.rows.length+1,h=cria('th',n);h.scope='row';l.append(h);x.forEach(function(v,c){var t=cria('td'),i=cria('input');i.value=v;i.maxLength=30;if(c)i.inputMode='decimal';i.setAttribute('aria-label',nomes[c]+', linha '+n);i.addEventListener('input',conta);t.append(i);l.append(t);});tb.append(l);}
  d.forEach(linha);um('header button',r).addEventListener('click',function(){if(tb.rows.length<14){linha(['','','']);tb.lastChild.querySelector('input').focus();}});
  b.addEventListener('click',function(){var a=cria('a');a.href=URL.createObjectURL(new Blob([arq],{type:'text/csv'}));a.download='relatorio-de-vendas.csv';a.click();setTimeout(function(){URL.revokeObjectURL(a.href);},1000);});
  conta();
})();

// ---------- recibo ----------
(function(){
  var r=um('#recibo'),U=['','um','dois','três','quatro','cinco','seis','sete','oito','nove','dez','onze','doze','treze','quatorze','quinze','dezesseis','dezessete','dezoito','dezenove'],D=['','','vinte','trinta','quarenta','cinquenta','sessenta','setenta','oitenta','noventa'],C=['','cento','duzentos','trezentos','quatrocentos','quinhentos','seiscentos','setecentos','oitocentos','novecentos'];
  function ate999(n){if(n===100)return 'cem';var p=[];if(n>=100){p.push(C[Math.floor(n/100)]);n%=100;}if(n>=20){p.push(D[Math.floor(n/10)]);n%=10;}if(n)p.push(U[n]);return p.join(' e ');}
  function extenso(v){var ct=Math.round(v*100),x=Math.floor(ct/100),c=ct%100,m=Math.floor(x/1000),s=x%1000,p=[],t='';if(m)t=(m===1?'':ate999(m)+' ')+'mil';if(s)t+=(t?(s<100||s%100===0?' e ':' '):'')+ate999(s);if(x)p.push(t+(x===1?' real':' reais'));if(c)p.push(ate999(c)+(c===1?' centavo':' centavos'));return p.join(' e ');}
  var f=um('form',r),pa=um('.rec-papel',r),b=um('.rec-b',r),texto='';
  function faz(){
    var v=parseFloat(f.valor.value),n=f.nome.value.trim()||'nome do cliente',s=f.ref.value.trim()||'descrição do serviço';pa.textContent='';b.disabled=true;
    if(!(v>=.01&&v<=999999.99)){pa.append(cria('p','Informe um valor entre R$ 0,01 e R$ 999.999,99.','erro'));return;}
    var hoje=new Date().toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'}),h=cria('h4','Recibo'),a='Recebemos de '+n+' a quantia de '+brl(v)+' ('+extenso(v)+'), referente a '+s+'.';h.append(cria('span',brl(v)));
    pa.append(h,cria('p',a),cria('p',hoje),cria('div','Sua Empresa','ass'));texto='RECIBO\n\n'+a+'\n\n'+hoje+'\nSua Empresa';b.disabled=false;}
  f.addEventListener('input',faz);f.addEventListener('submit',function(e){e.preventDefault();});
  b.addEventListener('click',function(){function ok(t){b.textContent=t;setTimeout(function(){b.textContent='Copiar recibo';},1800);}if(navigator.clipboard)navigator.clipboard.writeText(texto).then(function(){ok('Recibo copiado');},function(){ok('Não foi possível copiar');});else ok('Não foi possível copiar');});
  faz();
})();

// ---------- lembretes ----------
(function(){
  var r=um('#lembretes'),l=[['Cliente 30',-4,150],['Cliente 04',0,180],['Cliente 11',2,240],['Cliente 16',3,95.5],['Cliente 23',6,320],['Cliente 09',9,410]],at=1,s=um('input',r),ti=um('h3',r),li=um('.lem-linha',r),fo=um('.zapfone>div',r),dito='';
  function data(x){var d=new Date();d.setDate(d.getDate()+x);return d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'});}
  function faz(){
    var lim=+s.value;ti.textContent='Avisar ';ti.append(cria('b',lim===1?'1 dia antes':lim+' dias antes'));li.textContent='';
    l.forEach(function(c,i){var vai=c[1]<=lim,b=botao(null,vai?'':'espera',function(){at=i;faz();li.children[i].focus({preventScroll:true});});b.setAttribute('aria-pressed',i===at);b.append(cria('b',data(c[1])),cria('span',c[0]+' · '+brl(c[2])),cria('small',c[1]<0?'Em atraso':!c[1]?'Vence hoje':vai?'Avisar hoje':'Aguardando'));li.append(b);});
    var c=l[at],v=brl(c[2]),h=cria('header',c[0]),p;h.append(cria('small','WhatsApp'));fo.textContent='';
    p=c[1]>lim?cria('p','Ainda não é hora. A mensagem sai '+data(c[1]-lim)+'.','nada'):cria('p',c[1]<0?'Olá. O pagamento de '+v+', com vencimento em '+data(c[1])+', ainda consta em aberto. Podemos ajudar?':!c[1]?'Olá. O seu pagamento de '+v+' vence hoje.':'Olá. O seu pagamento de '+v+' vence em '+data(c[1])+'.');
    // a mensagem so entra com movimento quando o texto muda de verdade
    if(p.textContent===dito)p.style.animation='none';dito=p.textContent;fo.append(h,p);}
  s.addEventListener('input',faz);faz();
})();
})();
