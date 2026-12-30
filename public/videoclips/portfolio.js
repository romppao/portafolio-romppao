'use strict';
const $ = selector => document.querySelector(selector);
const player = $('.player');
const pantalla = $('.screen');
const link = item => '#video/' + item.slug;
let abierto = 0;
let reproductor;


const raiz=document.documentElement;
const lista=$('.stack'), home=$('.home'), cantidad=proyectos.length;
const reducir=matchMedia('(prefers-reduced-motion: reduce)');
const modulo=n=>((n%cantidad)+cantidad)%cantidad;
const limitar=(n,a,b)=>Math.max(a,Math.min(b,n));
const tarjetas=[];
let paso=0,destino=0,actual=0,arrastre=null,raf=0,ultimo=0,altura=0;
const nombre = p => p.artista+' — '+p.titulo;
function fotograma(p) {
  return '<img src="portadas/'+p.id+(p.variante||'')+'.jpg" alt="" draggable="false" style="object-position:'+p.centro+'% center;--escala:'+(p.escala||1)+'">';
}
function rotulo(p) {
  return '<span class="by">'+p.artista+'</span><span class="title">'+p.titulo+'</span>';
}
function crearMenu(){
  proyectos.forEach((item,i)=>{
    const tarjeta=document.createElement('button');
    tarjeta.className='song';
    tarjeta.setAttribute('aria-haspopup','dialog');
    tarjeta.innerHTML='<span class="cover">'+fotograma(item)+'</span><span class="play"><svg class="icon" aria-hidden="true"><use href="#play"/></svg></span><span class="label">'+rotulo(item)+'</span>';
    tarjeta.addEventListener('click',()=>{
      if(i===actual) abrir(i);
      else elegir(i);
    });
    tarjeta.addEventListener('focus',()=>{
      if(tarjeta.matches(':focus-visible') && i!==actual)elegir(i);
    });
    lista.append(tarjeta);tarjetas.push(tarjeta);
    const li=document.createElement('li');
    li.innerHTML='<button class="project" aria-haspopup="dialog"><span class="still-frame">'+fotograma(item)+'</span><span class="caption">'+rotulo(item)+'</span></button>';
    li.querySelector('button').addEventListener('click',()=>abrir(i));
    $('.gallery').append(li);
  });
}
function marcar(i) {
  actual=i;
  tarjetas.forEach((t,n)=>{
    t.classList.toggle('selected',n===i);
    t.tabIndex=n===i?0:-1;
    t.setAttribute('aria-current',n===i?'true':'false');
    t.setAttribute('aria-label',(n===i?'Reproducir ':'Seleccionar ')+nombre(proyectos[n]));
  });
  $('.status').textContent=nombre(proyectos[i]);
  $('.music').setAttribute('aria-label','Reproducir '+nombre(proyectos[i]));
  $('.compartir .copy-video span').textContent='Copiar enlace a '+nombre(proyectos[i]);
  if(document.activeElement?.classList.contains('song'))tarjetas[i].focus({preventScroll:true});
  $('.current').style.setProperty('--shift',(Math.sin(i*Math.PI/3)*1.3)+'%');
}
function pintar(){
  const index=modulo(Math.round(paso));
  if(actual!==index)marcar(index);
  for(let i=0;i<cantidad;i++){
    const t=modulo(i-paso+cantidad/2)-cantidad/2;
    const d=Math.abs(t), btn=tarjetas[i];
    btn.style.visibility=d<2.32?'visible':'hidden';
    if(d>=2.32)continue;
    btn.style.opacity=t< -1.78?String(limitar((t+1.98)*5,0,1)):'1';
    const f=limitar(1-d,0,1);
    const escala=.714+.286*f*f*(3-2*f);
    btn.style.transform='translate3d(-50%,calc(-50% + '+(t*altura)+'px),0) scale('+escala+')';
    btn.style.zIndex=String(100-Math.round(d*10));
  }
}
function medir(){
  altura=home.clientHeight*(matchMedia('(max-aspect-ratio:4/5)').matches?.282:.287);
  pintar();
}
function mover(t) {
  raf=0;
  const dt=limitar((t-ultimo)*.001,.005,.115);
  ultimo=t;
  paso+=(destino-paso)*(reducir.matches?1:1-Math.exp(-dt*(arrastre?36:12.5)));
  if(Math.abs(paso-destino)<.001)paso=destino;
  pintar();
  if(paso!==destino)raf=requestAnimationFrame(mover);
}
function animar(){
  if(reducir.matches){paso=destino;pintar();return}
  if(!raf){ultimo=performance.now()-14;raf=requestAnimationFrame(mover)}
}
function elegir(i){
  const n=Math.round(paso);
  destino=n+modulo(i-n+cantidad/2)-cantidad/2;
  animar();
}
function fijar(i){paso=destino=i;marcar(i);pintar()}
function avanzar(d){
  destino=limitar(Math.round(destino)+d,Math.round(paso)-2,Math.round(paso)+2);
  animar();
}

let rueda=0,tiempoRueda=0,pausa=0;
home.addEventListener('wheel', e=>{
  if(e.ctrlKey||arrastre)return;
  e.preventDefault();
  const t=performance.now();
  const delta=(Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX)*(e.deltaMode===1?20:e.deltaMode===2?altura:1);
  if(t-tiempoRueda>125||Math.sign(rueda)!==Math.sign(delta))rueda=0;
  tiempoRueda=t;
  rueda+=delta;
  if(Math.abs(rueda)>=32&&(t>pausa||Math.abs(delta)>=95)){
    avanzar(Math.sign(rueda));rueda=0;pausa=t+235;
  }
},{passive:false});

let ignorarClick=false;
home.addEventListener('pointerdown',e=>{
  if(e.button!==0||arrastre)return;
  ignorarClick=false;
  if(e.target.closest('.rail'))return;
  arrastre={id:e.pointerId,x:e.clientX,y:e.clientY,origen:paso,t:e.timeStamp,prev:0,v:0,activo:false};
});
home.addEventListener('pointermove',e=>{
  const a=arrastre;
  if(!a||e.pointerId!==a.id)return;
  if(e.pointerType==='mouse'&&!e.buttons){soltar(e);return}
  const dy=a.y-e.clientY;
  if(!a.activo && Math.abs(dy)<7)return;
  if(!a.activo){
    a.activo=true;
    home.setPointerCapture(e.pointerId);
    home.classList.add('dragging');
  }
  const k=dy/altura;
  const vel=(k-a.prev)/Math.max(e.timeStamp-a.t,12);
  a.v=.47*a.v+.53*vel;
  a.t=e.timeStamp;a.prev=k;
  destino=a.origen+k;
  animar();
});
function soltar(e) {
  const a=arrastre;
  if(!a||a.id!==e.pointerId||(e.type==='lostpointercapture'&&e.target!==home))return;
  arrastre=null;home.classList.remove('dragging');
  if(!a.activo)return;
  ignorarClick=true;
  const impulso=e.timeStamp-a.t<100?limitar(a.v*115,-.97,.97):0;
  destino=Math.round(destino+impulso);
  if(destino===Math.round(a.origen)&&Math.abs(a.prev)>.19)destino+=Math.sign(a.prev);
  animar();
}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(ev,soltar);
home.addEventListener('click',e=>{
  if(!ignorarClick||e.detail===0)return;
  ignorarClick=false;e.stopPropagation();e.preventDefault();
},true);
home.addEventListener('dragstart',e=>e.preventDefault());
new ResizeObserver(medir).observe(home);

function vaciarPantalla() {
  reproductor?.destroy?.();
  reproductor = undefined;
  pantalla.replaceChildren();
}
function conectarReproductor() {
  const marco = pantalla.querySelector('iframe');
  if (!marco || !window.YT?.Player) return;
  reproductor = new YT.Player(marco, {
    events: {
      onStateChange(event) {
        if (event.data === YT.PlayerState.ENDED && marco.isConnected) cerrarVideo();
      },
      onError() {
        if (marco.isConnected) {
          $('.youtube-link').classList.add('highlight');
          $('.youtube-link').textContent = 'Abrir este vídeo en YouTube';
        }
      }
    }
  });
}
window.onYouTubeIframeAPIReady = conectarReproductor;

function reproducir(iniciar=true) {
  const item=proyectos[abierto];
  vaciarPantalla();
  player.dataset.slug=item.slug;
  $('.player-bar h2').textContent=nombre(item);
  $('.youtube-link').textContent='Ver en YouTube';
  $('.youtube-link').href='https://www.youtube.com/watch?v='+item.id;
  $('.youtube-link').classList.remove('highlight');
  if(!player.open)player.showModal();
  const marco = document.createElement('iframe');
  marco.id = 'youtube-' + item.id;
  marco.title = nombre(item);
  marco.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  marco.allowFullscreen = true;
  marco.referrerPolicy = 'strict-origin-when-cross-origin';
  const opciones = new URLSearchParams({
    autoplay: iniciar ? 1 : 0, playsinline: 1, rel: 0, enablejsapi: 1, origin: location.origin
  });
  marco.src = 'https://www.youtube-nocookie.com/embed/' + item.id + '?' + opciones;
  pantalla.append(marco);
  if (window.YT?.Player) conectarReproductor();
  else if (!$('#youtube-api')) {
    const api = document.createElement('script');
    api.id = 'youtube-api';
    api.src = 'https://www.youtube.com/iframe_api';
    document.head.append(api);
  }
}


function ver(i, autoplay){
  document.querySelectorAll('dialog[open]:not(.player)').forEach(d=>d.close());
  abierto=modulo(i);fijar(abierto);
  document.title=nombre(proyectos[abierto])+' — ROMPPAO';
  $('.player .notice').replaceChildren();
  reproducir(autoplay);
}
function abrir(indice){
  const i=modulo(indice);
  const metodo=player.open?'replaceState':'pushState';
  history[metodo]({desdeMenu:player.open?history.state?.desdeMenu:true},'',link(proyectos[i]));
  ver(i,true);
}
function parar(){
  if(player.open)player.close();
  vaciarPantalla();
  document.title='ROMPPAO — Videoclips';
}
function cerrarVideo(){
  parar();
  if(history.state?.desdeMenu)history.back();
  else history.replaceState(null,'',location.pathname+location.search);
}
function sincronizar(){
  const i=proyectos.findIndex(p=>link(p)===location.hash);
  if(i>=0)ver(i,false);
  else if(player.open)parar();
}
$('.music').addEventListener('click',()=>abrir(actual));
$('.exit-player').addEventListener('click',cerrarVideo);
player.addEventListener('cancel',e=>{e.preventDefault();cerrarVideo()});
$('.previous').addEventListener('click',()=>abrir(abierto-1));
$('.following').addEventListener('click',()=>abrir(abierto+1));
addEventListener('hashchange',sincronizar);

document.querySelectorAll('[data-panel]').forEach(b=>{
  b.setAttribute('aria-haspopup','dialog');
  b.addEventListener('click',()=>{
    b.closest('dialog')?.close();
    const d=$('.'+b.dataset.panel);
    d.querySelector('.notice')?.replaceChildren();
    d.showModal();
    d.scrollTop=0;
  });
});
for(const d of document.querySelectorAll('dialog:not(.player)')){
  d.querySelector('.dismiss').addEventListener('click',()=>d.close());
  d.addEventListener('click',e=>{
    if(e.target!==d)return;
    const r=d.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
  });
}
let aviso;
async function copiar(b,valor,mensaje) {
  const panel=b.closest('dialog').querySelector('.notice');
  clearTimeout(aviso);panel.replaceChildren();
  try{
    await navigator.clipboard.writeText(valor);
    panel.textContent=mensaje;
    aviso=setTimeout(()=>panel.replaceChildren(),2400);
  }catch{
    const campo=document.createElement('input');
    campo.value=valor;campo.readOnly=true;
    campo.setAttribute('aria-label','Selecciona y copia');
    panel.append(campo);campo.select();
  }
}
const urlBase=()=>document.querySelector('link[rel="canonical"]').href;
$('.email button').addEventListener('click',e=>copiar(e.currentTarget,$('.email a').textContent,'Correo copiado'));
$('.copy-site').addEventListener('click',e=>copiar(e.currentTarget,urlBase(),'Enlace copiado'));
for(const b of document.querySelectorAll('.copy-video')){
  b.addEventListener('click',()=>copiar(b,urlBase()+link(proyectos[actual]),'Enlace copiado'));
}
function ajuste(clase,selector,defecto){
  const boton=$(selector);
  const key='romppao-'+clase;
  function aplicar(activo){
    boton.setAttribute('aria-pressed',String(activo));
    boton.querySelector('strong').textContent=activo?'Sí':'No';
    raiz.classList.toggle(clase,!activo);
    if(clase==='still')raiz.classList.toggle('animate',activo&&reducir.matches);
  }
  let valor;
  try {valor=localStorage.getItem(key)}catch{}
  aplicar(valor==null?defecto:valor==='true');
  boton.addEventListener('click',()=>{
    const activo=boton.getAttribute('aria-pressed')!=='true';
    aplicar(activo);
    try{localStorage.setItem(key,String(activo))}catch{}
  });
}
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.target.matches('input')||$('dialog[open]:not(.player)'))return;
  const dir=['ArrowDown','ArrowRight'].includes(e.key)?1:['ArrowUp','ArrowLeft'].includes(e.key)?-1:0;
  if(dir){
    e.preventDefault();
    if(player.open)abrir(abierto+dir);
    else avanzar(dir);
  }else if(!player.open&&['Enter',' '].includes(e.key)&&!e.target.closest('button,a')){
    e.preventDefault();abrir(actual);
  }
});
crearMenu();medir();marcar(0);
ajuste('still','.motion',!reducir.matches);
ajuste('clean','.tv',true);
sincronizar();
