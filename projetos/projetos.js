(function(){
function um(s,r){return (r||document).querySelector(s);}
function todos(s,r){return [].slice.call((r||document).querySelectorAll(s));}

var bt=um('#menu-botao'),mn=um('#menu');
function menu(ab){mn.classList.toggle('aberto',ab);bt.setAttribute('aria-expanded',ab);bt.setAttribute('aria-label',ab?'Fechar menu':'Abrir menu');}
bt.addEventListener('click',function(){menu(!mn.classList.contains('aberto'));});
document.addEventListener('keydown',function(e){if(e.key==='Escape')menu(false);});
if('IntersectionObserver' in window){
  var ob=new IntersectionObserver(function(l){l.forEach(function(e){if(e.isIntersecting){e.target.classList.add('visto');ob.unobserve(e.target);}});},{threshold:.05});
  todos('.surge').forEach(function(e){ob.observe(e);});
}else todos('.surge').forEach(function(e){e.classList.add('visto');});
})();
