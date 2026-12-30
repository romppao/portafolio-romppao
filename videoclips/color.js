'use strict';
(() => {
  const panel=document.querySelector('.colores');
  const botones=panel.querySelector('.swatches');
  const raiz=document.documentElement;
  const nativo=panel.querySelector('#color');
  const hex=panel.querySelector('#hex');
  const clave='romppao-tono';
  const tonos=[
    ['Azul','#0056ef'],['Violeta','#7d35ed'],['Rosa','#ea3287'],['Rojo','#db2437'],
    ['Naranja','#f2711d'],['Verde','#009b69'],['Turquesa','#048dbe'],['Grafito','#465063']
  ];
  const original=tonos[0][1];
  let tono=original;
  const valido=s=>/^#?[\da-f]{6}$/i.test(s);
  function aplicar(c,guardar=true){
    if(!valido(c))return;
    tono='#'+c.replace('#','').toLowerCase();
    const rgb=tono.slice(1).match(/../g).map(s=>parseInt(s,16));
    const brillo=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
    // Conservar el tono elegido y una caída de luz que permita leer el blanco.
    const tinte=(f,l=0)=>'rgb('+rgb.map(v=>Math.min(255,Math.round(v*f+l))).join(' ')+')';
    const fuerza=Math.min(1,158/Math.max(1,brillo));
    const fondo=(f,l=0)=>tinte(f*fuerza,l);
    const vars={
      tono, alto:tono, nivel1:tinte(.842*(.69+.31*fuerza)), nivel2:fondo(.748), nivel3:fondo(.626),
      nivel4:fondo(.454,3), nivel5:fondo(.185,3), panel:fondo(.39,13), base:fondo(.11,5)
    };
    for(const [k,v] of Object.entries(vars))raiz.style.setProperty('--'+k,v);
    raiz.classList.toggle('claro',brillo>142);
    raiz.classList.toggle('palido',brillo>170);
    document.querySelector('meta[name=theme-color]').content=tono;
    nativo.value=tono;
    if(document.activeElement!==hex)hex.value=tono.toUpperCase();
    botones.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.value===tono)));
    if(guardar)try {localStorage.setItem(clave,tono)}catch{}
  }
  for(const [nombre,v] of tonos){
    const boton=document.createElement('button');
    boton.value=v;boton.title=nombre;
    boton.setAttribute('aria-label',nombre);
    boton.style.setProperty('--muestra',v);
    boton.addEventListener('click',()=>aplicar(v));
    botones.append(boton);
  }
  let guardado;
  try {guardado=localStorage.getItem(clave)}catch{}
  aplicar(valido(guardado)?guardado:original,false);
  panel.querySelector('.reset').addEventListener('click',()=>aplicar(original));
  nativo.addEventListener('input',()=>aplicar(nativo.value));
  nativo.addEventListener('change',()=>aplicar(nativo.value));
  hex.addEventListener('focus',()=>hex.select());
  hex.addEventListener('input',()=>aplicar(hex.value));
  hex.addEventListener('blur',()=>{hex.value=tono.toUpperCase()});
  hex.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();hex.blur()}});
})();
