(function(){
function um(s,r){return (r||document).querySelector(s);}
// cria elemento sempre com textContent: nada digitado vira HTML
function cria(tag,texto,classe){var e=document.createElement(tag);if(texto!=null)e.textContent=texto;if(classe)e.className=classe;return e;}
function botao(texto,classe,fn){var b=cria('button',texto,classe);b.type='button';b.addEventListener('click',fn);return b;}
function brl(v){return v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});}
function foca(el){if(el)el.focus({preventScroll:true});}

// 1. CRM
(function(){
  var r=um('#crm'),etapas=[['Novo contato','#7C82F5'],['Proposta','#4CC9F0'],['Negociação','#FFB454'],['Fechado','#C9F26B']],
    donos={AN:'#FFB4C8',BR:'#9BE7D8',CA:'#FFD98A'},atual=null,
    leads=[{n:'Empresa 08',v:3200,f:0,d:'AN',h:['Chegou pelo site']},{n:'Empresa 15',v:1800,f:0,d:'BR',h:['Chegou por indicação']},{n:'Empresa 27',v:7900,f:0,d:'CA',h:['Chegou pelo WhatsApp']},
      {n:'Empresa 03',v:5400,f:1,d:'BR',h:['Proposta enviada','Reunião realizada','Chegou pelo site']},{n:'Empresa 19',v:2300,f:1,d:'AN',h:['Proposta enviada','Chegou por indicação']},
      {n:'Empresa 21',v:2600,f:2,d:'CA',h:['Pediu ajuste no prazo','Proposta enviada','Chegou pelo WhatsApp']},{n:'Empresa 11',v:4100,f:3,d:'AN',h:['Negócio fechado','Proposta enviada','Chegou por indicação']}],
    quadro=um('.crm-quadro',r),ficha=um('.crm-ficha',r),st=um('[role=status]',r.parentNode),levando=null;
  function soma(l){return l.reduce(function(t,x){return t+x.v;},0);}
  function move(x,f){if(x.f===f)return;x.f=f;x.h.unshift(f===3?'Negócio fechado':'Passou para '+etapas[f][0].toLowerCase());st.textContent=x.n+' passou para: '+etapas[f][0].toLowerCase()+'.';atual=x;desenha();}
  function desenha(){
    quadro.textContent='';var regua=um('.crm-regua',r);regua.textContent='';
    etapas.forEach(function(e,i){
      var l=leads.filter(function(x){return x.f===i;}),c=cria('section',null,'crm-col'),u=cria('ul'),s=cria('i');c.style.setProperty('--c',e[1]);
      s.style.setProperty('--c',e[1]);s.style.setProperty('--p',Math.max(soma(l),1));regua.append(s);
      l.forEach(function(x){var li=cria('li'),b=botao(null,'negocio',function(){atual=atual===x?null:x;desenha();foca(um('[data-n="'+leads.indexOf(x)+'"]',quadro));if(atual&&innerWidth<1081)ficha.scrollIntoView({block:'nearest'});}),p=cria('span',brl(x.v)),a=cria('i',x.d);
        b.setAttribute('data-n',leads.indexOf(x));b.setAttribute('aria-pressed',x===atual);b.draggable=true;a.style.setProperty('--a',donos[x.d]);p.append(a);b.append(cria('b',x.n),p);
        b.addEventListener('dragstart',function(ev){levando=x;ev.dataTransfer.effectAllowed='move';ev.dataTransfer.setData('text/plain',x.n);b.classList.add('levando');});
        b.addEventListener('dragend',function(){levando=null;b.classList.remove('levando');});
        li.append(b);u.append(li);});
      c.addEventListener('dragover',function(ev){if(levando){ev.preventDefault();c.classList.add('alvo');}});
      c.addEventListener('dragleave',function(ev){if(!c.contains(ev.relatedTarget))c.classList.remove('alvo');});
      c.addEventListener('drop',function(ev){ev.preventDefault();c.classList.remove('alvo');if(levando)move(levando,i);});
      c.append(cria('h4',e[0]),cria('p',brl(soma(l))),u);quadro.append(c);});
    var ab=leads.filter(function(x){return x.f<3;}),fe=leads.filter(function(x){return x.f===3;});
    um('[data-n=aberto]',r).textContent=brl(soma(ab));um('[data-n=fechado]',r).textContent=brl(soma(fe));um('[data-n=taxa]',r).textContent=Math.round(fe.length/leads.length*100)+'%';
    ficha.textContent='';
    if(!atual){ficha.append(cria('p','Clique em um cliente para abrir a ficha, ou arraste o cartão para outra etapa.','vazio'));return;}
    var et=cria('div',null,'crm-etapas'),h=cria('ul',null,'crm-hist');
    etapas.forEach(function(e,i){var b=botao(null,i<=atual.f?'cheia':'',function(){move(atual,i);foca(um('.crm-etapas',ficha).children[i]);});b.style.setProperty('--c',etapas[atual.f][1]);b.setAttribute('aria-label','Mover para '+e[0].toLowerCase());b.title=e[0];et.append(b);});
    atual.h.slice(0,5).forEach(function(t){h.append(cria('li',t));});
    ficha.append(cria('h4',atual.n),cria('p',brl(atual.v)),cria('div',etapas[atual.f][0]),et);
    if(atual.f<3)ficha.append(botao('Avançar para '+etapas[atual.f+1][0].toLowerCase(),'crm-b',function(){move(atual,atual.f+1);foca(um('.crm-b',ficha));}));
    ficha.append(botao('Registrar contato','crm-b leve',function(){atual.h.unshift('Contato registrado hoje');st.textContent='Contato registrado na ficha de '+atual.n+'.';desenha();foca(um('.crm-b.leve',ficha));}),h);
  }
  um('form',r).addEventListener('submit',function(e){e.preventDefault();var f=e.target,n=f.nome.value.trim(),v=parseFloat(f.valor.value);if(!n||!(v>0))return;atual={n:n,v:v,f:0,d:'BR',h:['Cadastrado hoje']};leads.unshift(atual);st.textContent=n+' entrou no funil.';f.reset();desenha();});
  desenha();
})();

// 2. Agenda da semana
(function(){
  var r=um('#agenda'),dias=['Segunda','Terça','Quarta','Quinta','Sexta'],num=[14,15,16,17,18],INI=8,FIM=18,
    tipos={Consulta:['#0D7A62','#D3F0E6','#0A4F40'],'Avaliação':['#E4572E','#FFE3DA','#8A2A10'],Retorno:['#6C4BD8','#E8E1FF','#40288F']},
    ev=[[0,8,1,'Cliente 12','Retorno'],[0,10,2,'Cliente 07','Avaliação'],[0,14,1,'Cliente 21','Consulta'],[1,9,1,'Cliente 03','Consulta'],[1,11,1,'Cliente 18','Retorno'],[1,15,2,'Cliente 30','Consulta'],[2,8,2,'Cliente 09','Avaliação'],[2,13,1,'Cliente 25','Consulta'],[3,10,1,'Cliente 14','Consulta'],[3,14,2,'Cliente 02','Avaliação'],[4,9,2,'Cliente 28','Consulta'],[4,16,1,'Cliente 05','Retorno']],
    sel=null,dia=0,oculto={},grade=um('.ag-semana',r),tabs=um('.ag-dias',r),f=um('form',r),hora=um('.ag-hora',r),st=um('[role=status]',r.parentNode);
  function ocupa(d,h){return ev.some(function(e){return e[0]===d&&h>=e[1]&&h<e[1]+e[2];});}
  Object.keys(tipos).forEach(function(t){
    f.servico.append(new Option(t,t));
    var b=botao(t,'',function(){oculto[t]=!oculto[t];b.setAttribute('aria-pressed',!oculto[t]);desenha();});b.style.setProperty('--c',tipos[t][0]==='#0D7A62'?'#5FD3B5':tipos[t][0]==='#E4572E'?'#FF9A7B':'#B7A2FF');b.setAttribute('aria-pressed',true);um('.ag-filtros',r).append(b);});
  dias.forEach(function(n,i){tabs.append(botao(n.slice(0,3),'',function(){dia=i;desenha();}));});
  function desenha(){
    grade.textContent='';grade.append(cria('div',null,'canto'));
    dias.forEach(function(n,i){var h=cria('header',n.slice(0,3),i===0?'hoje':'');h.append(cria('b',num[i]));grade.append(h);tabs.children[i].setAttribute('aria-pressed',i===dia);});
    var hs=cria('div',null,'ag-horas');for(var h=INI;h<FIM;h++)hs.append(cria('span',h+'h'));grade.append(hs);
    dias.forEach(function(n,i){
      var c=cria('div',null,'ag-dia'+(i===dia?' ativo':''));
      for(var h=INI;h<FIM;h++)(function(h){
        var b=botao(null,'ag-vaga'+(sel&&sel[0]===i&&sel[1]===h?' sel':''),function(){sel=[i,h];dia=i;desenha();f.cliente.focus({preventScroll:innerWidth>900});});
        b.setAttribute('aria-label',n+', '+h+'h, livre');if(ocupa(i,h)){b.disabled=true;b.setAttribute('aria-hidden',true);}c.append(b);})(h);
      ev.forEach(function(e){if(e[0]!==i)return;var t=tipos[e[4]],b=botao(null,'ag-ev'+(oculto[e[4]]?' fora':''),function(){ev.splice(ev.indexOf(e),1);st.textContent=e[3]+' foi desmarcado: '+n.toLowerCase()+', '+e[1]+'h.';desenha();});
        b.style.cssText='top:calc(var(--h)*'+(e[1]-INI)+' + 2px);height:calc(var(--h)*'+e[2]+' - 3px)';b.style.setProperty('--c',t[0]);b.style.setProperty('--f',t[1]);b.style.setProperty('--t',t[2]);
        b.setAttribute('aria-label','Desmarcar '+e[3]+', '+e[4]+', '+n+' às '+e[1]+'h');b.append(cria('b',e[3]),cria('span',e[4]));c.append(b);});
      grade.append(c);});
    hora.textContent=sel?dias[sel[0]]+', '+num[sel[0]]+', às '+sel[1]+'h':'Escolha um horário livre';um('.ag-b',f).disabled=!sel;
  }
  f.addEventListener('submit',function(e){e.preventDefault();var n=f.cliente.value.trim(),d=+f.duracao.value;if(!sel||!n)return;
    if(sel[1]+d>FIM||(d===2&&ocupa(sel[0],sel[1]+1))){st.textContent='Não cabe: o horário seguinte está ocupado. Escolha 1 hora ou outro horário.';return;}
    ev.push([sel[0],sel[1],d,n,f.servico.value]);st.textContent=n+' agendado: '+dias[sel[0]].toLowerCase()+', '+sel[1]+'h.';oculto[f.servico.value]=false;um('.ag-filtros',r).children[f.servico.selectedIndex].setAttribute('aria-pressed',true);sel=null;f.reset();desenha();});
  desenha();
})();

// 3. Estoque em prateleiras
(function(){
  var r=um('#estoque'),p=[['A1','Café torrado',24,10,30,18.9],['A2','Filtro de papel',4,12,40,6.5],['A3','Açúcar 1 kg',31,15,40,5.2],['A4','Chá de camomila',17,8,24,7.9],['B1','Copo 200 ml',9,10,50,8.4],['B2','Leite em pó',14,6,20,21.5],['B3','Biscoito',38,12,48,4.7],['B4','Guardanapo',11,10,36,3.9]],at=1,es=um('.prateleiras',r),et=um('.etiqueta',r),q=um('.mov b',r),bs=um('.mov',r).querySelectorAll('button'),co=um('.compras',r);
  function desenha(){
    es.textContent='';
    [0,4].forEach(function(o){var l=cria('div',null,'prat');p.slice(o,o+4).forEach(function(x,k){var i=o+k,b=botao(null,'caixa-prod',function(){at=i;desenha();foca(um('[data-i="'+i+'"]',es));}),c=cria('span',null,'cx'+(x[2]<x[3]?' falta':''));
      c.style.setProperty('--n',Math.min(100,x[2]/x[4]*100)+'%');c.style.setProperty('--m',x[3]/x[4]*100+'%');c.append(cria('em',x[0]));b.setAttribute('data-i',i);b.setAttribute('aria-pressed',i===at);
      b.append(cria('span',x[1],'nome'),cria('span',x[2]+' un.'+(x[2]<x[3]?' · repor':''),'qt'),c);l.append(b);});es.append(l);});
    var x=p[at],cod=cria('div',null,'barras-cod');cod.setAttribute('aria-hidden',true);for(var i=0;i<46;i++){var b=cria('i');b.style.width=1+(at*7+i*i*3+i)%4+'px';cod.append(b);}
    et.textContent='';et.append(cria('h4',x[1]),cria('p','Posição '+x[0]+' · mínimo '+x[3]+' · '+brl(x[5])),cod);q.textContent=x[2];bs[0].disabled=x[2]===0;bs[1].disabled=x[2]>=x[4];
    co.textContent='';var falta=p.filter(function(y){return y[2]<y[3];}),u=cria('ul'),t=0;co.append(cria('h4','Lista de compras'));
    falta.forEach(function(y){var n=y[4]-y[2],li=cria('li',y[1]);t+=n*y[5];li.append(cria('b',n+' un.'));u.append(li);});co.append(u);
    var tot=cria('p',falta.length?'Total estimado':'Tudo acima do mínimo. Nada para comprar.');if(falta.length)tot.append(cria('b',brl(t)));co.append(tot);
  }
  function mexe(d){p[at][2]=Math.max(0,Math.min(p[at][4],p[at][2]+d));var c=es.querySelector('[data-i="'+at+'"] .cx'),de=c.style.getPropertyValue('--n');desenha();
    // parte da altura anterior para a caixa encher ou esvaziar com movimento
    c=es.querySelector('[data-i="'+at+'"] .cx');var para=c.style.getPropertyValue('--n');c.style.setProperty('--n',de);void c.offsetWidth;c.style.setProperty('--n',para);}
  bs[0].addEventListener('click',function(){mexe(-1);});bs[1].addEventListener('click',function(){mexe(1);});
  desenha();
})();

// 4. Ordens de servico: o que o tecnico marca aparece no escritorio
(function(){
  var r=um('#ordens'),o=[{n:1045,s:'Troca de tela',c:'Cliente 14',l:['Conferir o aparelho','Trocar a tela','Testar o toque','Limpar e embalar'],k:[1,1,0,0]},{n:1044,s:'Instalação de ar',c:'Cliente 08',l:['Fixar o suporte','Passar a tubulação','Ligar a energia','Testar a temperatura'],k:[0,0,0,0]},{n:1043,s:'Revisão elétrica',c:'Cliente 22',l:['Medir a tensão','Trocar disjuntores','Testar as tomadas'],k:[1,1,1]},{n:1042,s:'Limpeza preventiva',c:'Cliente 05',l:['Abrir o equipamento','Limpar os filtros','Registrar em foto'],k:[1,1,1],f:1}],at=0,mesa=um('.os-linhas',r),tela=um('.fone-tela',r),av=um('.os-aviso',r);
  function feitos(x){return x.k.filter(Boolean).length;}
  function linhas(){
    mesa.textContent='';o.forEach(function(x,i){var v=feitos(x)/x.k.length,b=botao(null,'os-lin',function(){at=i;linhas();fone();foca(mesa.children[i]);}),t=cria('span'),p=cria('span',null,'os-prog'+(x.f?' fim':'')),z=cria('i');
      t.append(cria('b',x.s),cria('small','OS '+x.n+' · '+x.c));z.style.setProperty('--v',v);p.append(z);b.setAttribute('aria-pressed',i===at);
      b.append(t,p,cria('span',x.f?'Concluída':v?'Em serviço':'Aguardando','os-sit'+(x.f?' fim':v?' and':'')));mesa.append(b);});}
  function fone(){
    var x=o[at];tela.textContent='';var h=cria('header','OS '+x.n);h.append(cria('b',x.s),document.createTextNode(x.c));var l=cria('div',null,'lista-tec'),b;
    x.l.forEach(function(t,i){var la=cria('label'),c=cria('input');c.type='checkbox';c.checked=!!x.k[i];c.disabled=!!x.f;
      c.addEventListener('change',function(){x.k[i]=c.checked?1:0;av.textContent=(c.checked?'Técnico concluiu: ':'Técnico reabriu: ')+t.toLowerCase()+'.';linhas();b.disabled=feitos(x)<x.k.length;});la.append(c,cria('span',t));l.append(la);});
    tela.append(h,l);
    if(!x.f){var a=cria('div',null,'assina'),cv=cria('canvas'),d=cria('span','Assinatura do cliente (opcional)'),g,des=false;cv.setAttribute('aria-label','Área para assinar com o dedo ou o mouse');a.append(cv,d);tela.append(a);
      cv.addEventListener('pointerdown',function(e){if(!g){var q=Math.min(devicePixelRatio||1,2);cv.width=cv.clientWidth*q;cv.height=cv.clientHeight*q;g=cv.getContext('2d');g.scale(q,q);g.lineWidth=2.4;g.lineCap=g.lineJoin='round';g.strokeStyle='#0B1530';}des=true;d.hidden=true;cv.setPointerCapture(e.pointerId);g.beginPath();g.moveTo(e.offsetX,e.offsetY);});
      cv.addEventListener('pointermove',function(e){if(des){g.lineTo(e.offsetX,e.offsetY);g.stroke();}});['pointerup','pointercancel'].forEach(function(n){cv.addEventListener(n,function(){des=false;});});}
    b=botao(x.f?'Serviço concluído':'Concluir serviço','os-b',function(){x.f=1;av.textContent='OS '+x.n+' concluída. O cliente já pode ser avisado.';linhas();fone();});b.disabled=!!x.f||feitos(x)<x.k.length;tela.append(b);}
  linhas();fone();
})();
})();
