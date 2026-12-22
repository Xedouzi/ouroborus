(function(){
function um(s,r){return (r||document).querySelector(s);}
function todos(s,r){return [].slice.call((r||document).querySelectorAll(s));}
// cria elemento sempre com textContent: nada digitado vira HTML
function cria(tag,texto,classe){var e=document.createElement(tag);if(texto!=null)e.textContent=texto;if(classe)e.className=classe;return e;}
function brl(v){return v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});}

var bt=um('#menu-botao'),mn=um('#menu');
function menu(ab){mn.classList.toggle('aberto',ab);bt.setAttribute('aria-expanded',ab);bt.setAttribute('aria-label',ab?'Fechar menu':'Abrir menu');}
bt.addEventListener('click',function(){menu(!mn.classList.contains('aberto'));});
document.addEventListener('keydown',function(e){if(e.key==='Escape')menu(false);});
if('IntersectionObserver' in window){
  var ob=new IntersectionObserver(function(l){l.forEach(function(e){if(e.isIntersecting){e.target.classList.add('visto');ob.unobserve(e.target);}});},{threshold:.05});
  todos('.surge').forEach(function(e){ob.observe(e);});
}else todos('.surge').forEach(function(e){e.classList.add('visto');});

// Agenda
var ag=um('#agenda');
if(ag){
  var horas=['08:00','09:00','10:00','11:00','13:30','14:30','15:30','16:30'],dia=0,hora=null,marcados=[
    {'08:00':['Cliente 12','Retorno'],'10:00':['Cliente 07','Avaliação'],'14:30':['Cliente 21','Atendimento']},
    {'09:00':['Cliente 03','Atendimento'],'11:00':['Cliente 18','Retorno']},
    {'13:30':['Cliente 09','Avaliação']}],grade=um('.horarios',ag),fa=um('form',ag),st=um('[role=status]',ag);
  var pinta=function(){
    grade.textContent='';
    horas.forEach(function(h){
      var m=marcados[dia][h],b=cria('button',null,m?'cheio':h===hora?'escolhido':'');b.type='button';
      b.append(cria('b',h),cria('span',m?m[0]+' · '+m[1]:h===hora?'Selecionado':'Livre'));
      if(!m)b.setAttribute('aria-pressed',h===hora);
      b.addEventListener('click',function(){
        if(m){delete marcados[dia][h];st.textContent='Horário das '+h+' liberado.';}
        else{hora=h;st.textContent='Horário das '+h+' selecionado. Informe o cliente e confirme.';}
        pinta();grade.children[horas.indexOf(h)].focus({preventScroll:true});});
      if(m)b.setAttribute('aria-label',h+', '+m[0]+', '+m[1]+'. Liberar horário');
      grade.append(b);});
    var n=Object.keys(marcados[dia]).length;
    um('[data-n=marcados]',ag).textContent=n;um('[data-n=livres]',ag).textContent=horas.length-n;um('[data-n=ocupacao]',ag).textContent=Math.round(n/horas.length*100)+'%';
    um('button',fa).disabled=!hora;
  };
  todos('.dias button',ag).forEach(function(b,i,l){b.addEventListener('click',function(){dia=i;hora=null;l.forEach(function(o){o.setAttribute('aria-pressed',o===b);});pinta();});});
  fa.addEventListener('submit',function(e){e.preventDefault();var n=fa.cliente.value.trim();if(!hora||!n)return;marcados[dia][hora]=[n,fa.servico.value];st.textContent='Agendado: '+n+', às '+hora+'.';hora=null;fa.cliente.value='';pinta();});
  pinta();
}

// Estoque
var es=um('#estoque');
if(es){
  var prod=[['Café torrado 500 g',24,10,18.9],['Filtro de papel',6,12,6.5],['Açúcar 1 kg',31,15,5.2],['Copo descartável 200 ml',9,10,8.4],['Chá de camomila',17,8,7.9]],corpo=um('tbody',es),busca=um('input',es);
  var lista=function(){
    corpo.textContent='';var q=busca.value.trim().toLowerCase(),uni=0,val=0,rep=0,achou=0;
    prod.forEach(function(p,i){
      uni+=p[1];val+=p[1]*p[3];if(p[1]<p[2])rep++;
      if(p[0].toLowerCase().indexOf(q)<0)return;achou++;
      var tr=cria('tr'),ps=cria('span',null,'passo'),td=cria('td'),sit=cria('td');
      [['−',-1,'Dar saída de 1: '],['+',1,'Dar entrada de 1: ']].forEach(function(o,k){
        var b=cria('button',o[0]);b.type='button';b.setAttribute('aria-label',o[2]+p[0]);
        b.addEventListener('click',function(){p[1]=Math.max(0,p[1]+o[1]);lista();var alvo=um('[data-b="'+i+k+'"]',corpo);if(alvo)alvo.focus({preventScroll:true});});
        b.setAttribute('data-b',''+i+k);if(k)ps.append(cria('b',p[1]));ps.append(b);});
      td.append(ps);sit.append(cria('span',p[1]===0?'Em falta':p[1]<p[2]?'Repor':'Em dia','selo'+(p[1]>=p[2]?' ok':'')));
      tr.append(cria('td',p[0]),cria('td',p[2],'some'),td,sit);corpo.append(tr);});
    if(!achou){var v=cria('td','Nenhum produto encontrado.');v.colSpan=4;var l=cria('tr');l.append(v);corpo.append(l);}
    um('[data-n=unidades]',es).textContent=uni;um('[data-n=valor]',es).textContent=brl(val);um('[data-n=repor]',es).textContent=rep;
  };
  busca.addEventListener('input',lista);lista();
}

// CRM
var cr=um('#crm');
if(cr){
  var fases=['Novo contato','Proposta','Negociação','Fechado'],passos=['Enviar a proposta','Retornar sobre a proposta','Confirmar o fechamento','Combinar o início'],
    leads=[
      {n:'Empresa 08',v:3200,f:0,h:['Chegou pelo site']},
      {n:'Empresa 15',v:1800,f:0,h:['Chegou por indicação']},
      {n:'Empresa 03',v:5400,f:1,h:['Proposta enviada','Reunião realizada','Chegou pelo site']},
      {n:'Empresa 21',v:2600,f:2,h:['Pediu ajuste no prazo','Proposta enviada','Chegou pelo WhatsApp']},
      {n:'Empresa 11',v:4100,f:3,h:['Negócio fechado','Proposta enviada','Chegou por indicação']}],
    atual=leads[2],fu=um('.funil',cr),fi=um('.ficha',cr),fc=um('form',cr),sc=um('[role=status]',cr);
  var soma=function(l){return l.reduce(function(t,x){return t+x.v;},0);};
  var crm=function(){
    fu.textContent='';fi.textContent='';
    fases.forEach(function(nome,i){
      var d=leads.filter(function(x){return x.f===i;}),s=cria('section'),h=cria('h4',nome),u=cria('ul');h.append(cria('span',d.length));
      d.forEach(function(x){var li=cria('li'),b=cria('button');b.type='button';b.setAttribute('aria-pressed',x===atual);b.append(cria('b',x.n),document.createTextNode(brl(x.v)));
        b.addEventListener('click',function(){atual=x;crm();um('[aria-pressed=true]',fu).focus({preventScroll:true});fi.scrollIntoView({block:'nearest'});});li.append(b);u.append(li);});
      s.append(h,cria('p',brl(soma(d))),u);fu.append(s);});
    var ab=leads.filter(function(x){return x.f<3;}),fe=leads.filter(function(x){return x.f===3;});
    um('[data-n=aberto]',cr).textContent=brl(soma(ab));um('[data-n=fechado]',cr).textContent=brl(soma(fe));um('[data-n=taxa]',cr).textContent=Math.round(fe.length/leads.length*100)+'%';
    var a=cria('div'),ac=cria('div',null,'ficha-acoes'),hi=cria('div'),ul=cria('ul',null,'historico');
    a.append(cria('h4',atual.n),cria('p',fases[atual.f]+' · '+brl(atual.v)),cria('p','Próximo passo: '+passos[atual.f].toLowerCase()+'.'));
    [atual.f<3?['Avançar para '+fases[atual.f+1].toLowerCase(),'acao',function(){atual.f++;atual.h.unshift(atual.f===3?'Negócio fechado':'Passou para '+fases[atual.f].toLowerCase());sc.textContent=atual.n+' passou para: '+fases[atual.f].toLowerCase()+'.';}]:null,
     ['Registrar contato','acao leve',function(){atual.h.unshift('Contato registrado hoje');sc.textContent='Contato registrado na ficha de '+atual.n+'.';}]].forEach(function(o){
      if(!o)return;var b=cria('button',o[0],o[1]);b.type='button';b.addEventListener('click',function(){o[2]();crm();var r=todos('button',fi);(o[1]==='acao'?r[0]:r[r.length-1]).focus({preventScroll:true});});ac.append(b);});
    a.append(ac);atual.h.slice(0,5).forEach(function(t){ul.append(cria('li',t));});hi.append(cria('h4','Histórico'),ul);fi.append(a,hi);
  };
  fc.addEventListener('submit',function(e){e.preventDefault();var n=fc.nome.value.trim(),v=parseFloat(fc.valor.value);if(!n||!(v>0))return;atual={n:n,v:v,f:0,h:['Cadastrado hoje']};leads.unshift(atual);sc.textContent=n+' entrou no funil.';fc.reset();crm();});
  crm();
}

// Ordens de servico
var os=um('#ordens');
if(os){
  var prox=1046,nova=null,ord=[[1045,'Troca de tela','Cliente 14',0],[1044,'Revisão geral','Cliente 08',0],[1043,'Instalação','Cliente 22',1],[1042,'Limpeza preventiva','Cliente 05',2]],nomes=['Em aberto','Em andamento','Concluídas'],fo=um('form',os),so=um('[role=status]',os);
  var quadro=function(){
    var q=um('.quadro',os);q.textContent='';
    nomes.forEach(function(n,c){
      var s=cria('section'),h=cria('h4',n),u=cria('ul'),d=ord.filter(function(o){return o[3]===c;});h.append(cria('span',d.length));
      d.forEach(function(o){var li=cria('li',null,o[0]===nova?'novo':'');li.append(cria('b',o[1]),document.createTextNode('OS '+o[0]+' · '+o[2]));
        if(c<2){var b=cria('button',c?'Concluir':'Iniciar');b.type='button';b.setAttribute('aria-label',(c?'Concluir':'Iniciar')+' a OS '+o[0]);b.addEventListener('click',function(){o[3]++;nova=o[0];so.textContent='OS '+o[0]+' passou para: '+nomes[o[3]].toLowerCase()+'.';quadro();});li.append(b);}
        u.append(li);});
      s.append(h,u);q.append(s);});
  };
  fo.addEventListener('submit',function(e){e.preventDefault();var s=fo.servico.value.trim(),c=fo.cliente.value.trim();if(!s||!c)return;nova=prox++;ord.unshift([nova,s,c,0]);so.textContent='OS '+nova+' aberta.';fo.reset();quadro();});
  quadro();
}

// Planilha -> relatorio
var pl=um('#planilha');
if(pl){
  var resumo='',txt=um('textarea',pl),sai=um('.saida',pl);
  var numero=function(t){t=(t||'').replace(/[R$\s]/g,'');if(t.indexOf(',')>=0)t=t.replace(/\./g,'').replace(',','.');return /^\d+(\.\d+)?$/.test(t)?+t:NaN;};
  var gera=function(){
    var soma={},total=0,qt=0,ruins=0;
    txt.value.split(/\r?\n/).forEach(function(l,i){
      if(!l.trim())return;var c=l.split(/[;\t]/).map(function(x){return x.trim();}),q=numero(c[1]),v=numero(c[2]);
      if(!c[0]||isNaN(q)||isNaN(v)){if(i)ruins++;return;}
      var k=' '+c[0];soma[k]=(soma[k]||0)+q*v;total+=q*v;qt+=q;});
    var ks=Object.keys(soma).sort(function(a,b){return soma[b]-soma[a];});
    sai.textContent='';
    if(!ks.length||!total){sai.append(cria('p','Não encontramos vendas. Use uma linha por venda: produto; quantidade; valor.','erro'));return;}
    var n=cria('div',null,'numeros');[['Faturamento',brl(total)],['Itens vendidos',qt.toLocaleString('pt-BR')],['Valor por item',brl(total/qt)]].forEach(function(x){var d=cria('div',x[0]);d.append(cria('b',x[1]));n.append(d);});
    var u=cria('ul',null,'barras');ks.forEach(function(k){var li=cria('li'),i=cria('i');i.style.setProperty('--v',soma[k]/soma[ks[0]]*100+'%');li.append(cria('span',k.trim()),cria('b',brl(soma[k])),i);u.append(li);});
    sai.append(n,u);
    if(ruins)sai.append(cria('p',ruins===1?'1 linha ficou de fora por estar incompleta.':ruins+' linhas ficaram de fora por estarem incompletas.','nota'));
    // apostrofo na frente evita que o Excel execute um texto como formula
    resumo='\ufeffProduto;Total\r\n'+ks.map(function(k){var p=k.trim();if(/^[=+\-@]/.test(p))p="'"+p;return '"'+p.replace(/"/g,'""')+'";'+soma[k].toFixed(2).replace('.',',');}).join('\r\n');
    var b=cria('button','Baixar relatório','acao leve');b.type='button';b.addEventListener('click',function(){var a=cria('a');a.href=URL.createObjectURL(new Blob([resumo],{type:'text/csv'}));a.download='relatorio-de-vendas.csv';a.click();setTimeout(function(){URL.revokeObjectURL(a.href);},1000);});sai.append(b);
  };
  um('button',pl).addEventListener('click',gera);gera();
}

// Recibo
var rc=um('#recibo');
if(rc){
  var U=['','um','dois','três','quatro','cinco','seis','sete','oito','nove','dez','onze','doze','treze','quatorze','quinze','dezesseis','dezessete','dezoito','dezenove'],D=['','','vinte','trinta','quarenta','cinquenta','sessenta','setenta','oitenta','noventa'],C=['','cento','duzentos','trezentos','quatrocentos','quinhentos','seiscentos','setecentos','oitocentos','novecentos'];
  var ate999=function(n){if(n===100)return 'cem';var p=[];if(n>=100){p.push(C[Math.floor(n/100)]);n%=100;}if(n>=20){p.push(D[Math.floor(n/10)]);n%=10;}if(n)p.push(U[n]);return p.join(' e ');};
  var extenso=function(v){
    var ct=Math.round(v*100),r=Math.floor(ct/100),c=ct%100,m=Math.floor(r/1000),s=r%1000,p=[],t='';
    if(m)t=(m===1?'':ate999(m)+' ')+'mil';
    if(s)t+=(t?(s<100||s%100===0?' e ':' '):'')+ate999(s);
    if(r)p.push(t+(r===1?' real':' reais'));
    if(c)p.push(ate999(c)+(c===1?' centavo':' centavos'));
    return p.join(' e ');};
  var fr=um('form',rc),pr=um('.papel-recibo',rc),cp=um('.saida .acao',rc),texto='';
  var recibo=function(){
    var v=parseFloat(fr.valor.value),n=fr.nome.value.trim()||'nome do cliente',s=fr.ref.value.trim()||'descrição do serviço';
    pr.textContent='';cp.disabled=true;
    if(!(v>=.01&&v<=999999.99)){pr.append(cria('p','Informe um valor entre R$ 0,01 e R$ 999.999,99.','erro'));return;}
    var hoje=new Date().toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'});
    var h=cria('h4','Recibo');h.append(cria('span',brl(v)));
    var a='Recebemos de '+n+' a quantia de '+brl(v)+' ('+extenso(v)+'), referente a '+s+'.';
    pr.append(h,cria('p',a),cria('p',hoje),cria('div','Sua Empresa','ass'));texto='RECIBO\n\n'+a+'\n\n'+hoje+'\nSua Empresa';cp.disabled=false;
  };
  fr.addEventListener('input',recibo);fr.addEventListener('submit',function(e){e.preventDefault();});
  cp.addEventListener('click',function(){var ok=function(t){cp.textContent=t;setTimeout(function(){cp.textContent='Copiar recibo';},1800);};
    if(navigator.clipboard)navigator.clipboard.writeText(texto).then(function(){ok('Recibo copiado');},function(){ok('Não foi possível copiar');});else ok('Não foi possível copiar');});
  recibo();
}

// Lembretes de vencimento
var lb=um('#lembretes');
if(lb){
  var cont=[['Cliente 04',0,180],['Cliente 11',2,240],['Cliente 16',3,95.5],['Cliente 23',6,320],['Cliente 30',-4,150]],sel=um('select',lb),ul=um('.avisos',lb);
  var avisa=function(){
    var lim=+sel.value;ul.textContent='';var env=0;
    cont.forEach(function(c){
      var d=new Date();d.setDate(d.getDate()+c[1]);var dt=d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}),v=brl(c[2]),x=c[1],msg,s,cl;
      if(x<0){msg='Olá. O pagamento de '+v+', com vencimento em '+dt+', ainda consta em aberto. Podemos ajudar?';s='Em atraso';cl='';}
      else if(x===0){msg='Olá. O seu pagamento de '+v+' vence hoje.';s='Vence hoje';cl=' meio';}
      else if(x<=lim){msg='Olá. O seu pagamento de '+v+' vence em '+dt+'.';s='Lembrete';cl=' ok';}
      else return;
      env++;var li=cria('li'),b=cria('b',c[0]);b.append(cria('span',s,'selo'+cl));li.append(b,document.createTextNode(msg));ul.append(li);});
    um('[data-n=env]',lb).textContent=env;um('[data-n=esp]',lb).textContent=cont.length-env;
  };
  sel.addEventListener('change',avisa);avisa();
}
})();
