(function(){
function um(s,r){return (r||document).querySelector(s);}
function todos(s,r){return [].slice.call((r||document).querySelectorAll(s));}

// moldura de foco so para quem navega pelo teclado, nunca depois de um clique
addEventListener('pointerdown',function(){document.documentElement.classList.add('mouse');},true);
addEventListener('keydown',function(e){if(e.key==='Tab'||e.key.indexOf('Arrow')===0)document.documentElement.classList.remove('mouse');},true);

var bt=um('#menu-botao'),mn=um('#menu');
function menu(ab){mn.classList.toggle('aberto',ab);bt.setAttribute('aria-expanded',ab);bt.setAttribute('aria-label',ab?'Fechar menu':'Abrir menu');}
bt.addEventListener('click',function(){menu(!mn.classList.contains('aberto'));});
document.addEventListener('keydown',function(e){if(e.key==='Escape')menu(false);});
if('IntersectionObserver' in window){
  var ob=new IntersectionObserver(function(l){l.forEach(function(e){if(e.isIntersecting){e.target.classList.add('visto');ob.unobserve(e.target);}});},{threshold:.05});
  todos('.surge').forEach(function(e){ob.observe(e);});
}else todos('.surge').forEach(function(e){e.classList.add('visto');});

// tela do site: a imagem inteira so e baixada quando o mouse chega
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)todos('.janela').forEach(function(jan){
  var area=jan.parentNode,img=null,em=false;
  function rola(){
    if(!em||!img.naturalWidth)return;
    var dist=jan.clientWidth*img.naturalHeight/img.naturalWidth-jan.clientHeight;
    jan.style.setProperty('--ate',-dist+'px');jan.style.setProperty('--tempo',(dist/230).toFixed(1)+'s');
    void img.offsetWidth;jan.classList.add('rola');
  }
  area.addEventListener('pointerenter',function(e){
    if(e.pointerType!=='mouse')return;em=true;
    if(img){rola();return;}
    img=new Image();img.className='inteira';img.alt='';img.onload=rola;img.src=jan.getAttribute('data-inteira');jan.appendChild(img);
  });
  area.addEventListener('pointerleave',function(){em=false;jan.classList.remove('rola');});
});
})();
