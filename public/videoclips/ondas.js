'use strict';

// Cada banda tiene dos orillas independientes, una sección de luz y una
// intensidad que cambia al girar el pliegue. El espacio de diseño es 4:3.
(() => {
  const salida=document.querySelector('#silk');
  const w=1632,h=1224, yInicio=146, alto=848;
  function curva(puntos,t) {
    const n=puntos.length-1, i=Math.min(n-1,Math.floor(t*n)), f=t*n-i;
    const a=puntos[Math.max(0,i-1)], b=puntos[i], c=puntos[i+1], d=puntos[Math.min(n,i+2)];
    return b+f*.5*((c-a)+f*((2*a-5*b+4*c-d)+f*(3*(b-c)+d-a)));
  }
  function hoja() {
    const c=document.createElement('canvas');
    c.width=w;c.height=alto;
    return c.getContext('2d');
  }
  const fondo=hoja(), medio=hoja(), reflejos=hoja();
  const plata=[207,218,243], fria=[183,212,255], seda=[225,229,240];
  function banda(g,a,b,perfil,intensidad){
    for(let x=0;x<w;x++){
      const u=x/(w-1),y=curva(a,u)-yInicio,z=curva(b,u)-yInicio;
      const luz=curva(intensidad,u);
      const grad=g.createLinearGradient(0,y,0,z);
      for(const [t,op,c=plata] of perfil){
        grad.addColorStop(t,'rgba('+c.join(',')+','+Math.min(1,op*luz)+')');
      }
      g.fillStyle=grad;g.fillRect(x,Math.floor(y)-1,1,Math.ceil(z-y)+2);
    }
  }
  // Velo lejano que conserva el azul entre los dos haces.
  banda(fondo,
    [501,514,517,488,438,376,317,271,252,282,308],
    [873,888,882,842,755,668,582,536,501,499,524],
    [[0,0],[.04,.1],[.48,.14],[.66,.136],[.97,.106],[1,0]],
    [1.32,1.21,.93,1.11,.66,.42,.68,.39,.62,.44,.74]);
  // Raíz en el borde izquierdo. La luz se concentra en el canto inferior.
  banda(fondo,
    [711,733,735,696,622,543,513,473,459,469,482],
    [868,884,881,828,741,634,572,528,494,485,519],
    [[0,0],[.045,.71,fria],[.105,.76,seda],[.19,.49],[.31,.45],[.57,.275],
     [.78,.32],[.935,.465],[.972,.69,fria],[1,0]],
    [1.07,.93,.91,1,1.08,.94,.87,1.04,1.05,1.22,1.12]);
  // Onda intermedia. El borde cede en el cruce para dejar un valle oscuro.
  banda(medio,
    [710,687,641,569,528,474,429,376,354,352,371],
    [775,758,757,724,675,603,544,471,457,477,507],
    [[0,0],[.035,.52,fria],[.095,.335],[.21,.23],[.5,.205],[.7,.26],[.84,.39],
     [.93,.56,seda],[.97,.43],[1,0]],
    [.87,.83,.5,.38,.32,.49,.79,1.1,1.29,1.49,1.51]);
  // Hojas que se separan por arriba y vuelven a tocarse cerca de la derecha.
  banda(fondo,
    [505,520,519,492,472,407,340,305,284,295,312],
    [600,621,615,560,533,465,392,354,322,331,377],
    [[0,0],[.03,.49,fria],[.08,.6,fria],[.195,.35],[.38,.22],[.66,.203],
     [.86,.25],[.965,.445,seda],[1,0]],
    [1,.98,.85,.85,.97,1.21,1,.97,.92,1.14,1.22]);
  banda(medio,
    [595,601,543,500,438,373,340,281,258,291,331],
    [723,721,659,581,475,437,371,315,306,330,377],
    [[0,0],[.028,.45,fria],[.078,.62,fria],[.135,.51],[.39,.31],[.625,.242],
     [.856,.38],[.934,.54,fria],[.991,.35],[1,0]],
    [1,.83,.88,1.02,1.14,1,.88,.92,1.04,1.21,1.14]);
  // Reflejos más estrechos. Siguen trayectorias distintas a las orillas.
  banda(reflejos,
    [588,605,571,539,486,422,355,306,285,302,323],
    [665,639,619,581,546,448,388,343,303,319,386],
    [[0,0],[.105,.22],[.367,.09],[.65,.18],[.79,.44,seda],[.93,.31],[1,0]],
    [.96,.74,1.23,.99,.97,1,.91,1.13,.97,.96,1.15]);
  banda(reflejos,
    [693,697,638,561,508,497,483,440,391,360,346],
    [759,736,670,586,538,510,501,463,421,385,385],
    [[0,0],[.12,.12],[.36,.27],[.6,.51,fria],[.83,.24],[1,0]],
    [.94,.99,1.12,1.04,.55,.81,1.05,1.17,.71,.97,.84]);
  banda(reflejos,
    [742,750,739,699,611,537,517,477,452,454,465],
    [773,779,771,734,680,600,557,513,486,483,509],
    [[0,0],[.12,.22],[.26,.59,seda],[.42,.34],[.61,.12],[.765,.26],[1,0]],
    [.91,.89,1,.97,.88,.99,1.09,.84,.83,.87,.82]);

  const capas=[fondo.canvas,medio.canvas,reflejos.canvas];
  // Fondo invariable de detalle. La frecuencia y la fase se abren en abanico.
  const m=document.getElementById('mesh');
  m.width=w;m.height=400;
  const g=m.getContext('2d');
  for(let i=0;i<234;i++){
    const u=i/234;
    g.beginPath();
    for(let j=0;j<=206;j++) {
      const t=j/206;
      const phi=i*.18+103*t+14*Math.sin(i*.024+8*t)+1.4*Math.sin(i*.048-20*t);
      const px=i*8.2-58+32*t+12*Math.sin(i*.055+7*t)+Math.sin(phi)*(1.12+3.4*t);
      g.lineTo(px,t*400+78*Math.sin(u*2.7)+18*Math.cos(8*u-1.6));
    }
    g.strokeStyle='rgba(137,173,255,'+(.435-.386*u)+')';g.lineWidth=1.97;g.stroke();
  }
  const anchoFinal=Math.min(w,Math.max(1080,Math.round(innerWidth*Math.min(devicePixelRatio,1.5))));
  salida.width=anchoFinal;salida.height=Math.round(anchoFinal*alto/w);

  // Las texturas se cargan una vez. En cada cuadro sólo cambia la fase
  // de la curvatura, con distintos desplazamientos en crestas y valles.
  function iniciar(){
    const gl=salida.getContext('webgl',{antialias:false,depth:false,alpha:true,premultipliedAlpha:true,powerPreference:'low-power'});
    if(!gl) return null;
    const programa=gl.createProgram();
    function compilar(tipo,fuente){
      const shader=gl.createShader(tipo);
      gl.shaderSource(shader,fuente);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(programa,shader);
    }
    compilar(gl.VERTEX_SHADER,`
      attribute vec2 posicion;
      varying vec2 uv;
      void main(){
        gl_Position=vec4(posicion,0.,1.);
        uv=vec2(.5+posicion.x*.5,.5-posicion.y*.5);
      }`);
    compilar(gl.FRAGMENT_SHADER,`
      precision highp float;
      varying vec2 uv;
      uniform sampler2D capa0,capa1,capa2;
      uniform float fase;
      void main(){
        float x=uv.x;
        float a=sin(5.3*x+fase*.61)-sin(5.3*x);
        float b=sin(6.6*x-fase*.79)-sin(6.6*x);
        float c=sin(8.7*x+fase*.92)-sin(8.7*x);
        float base=.012*sin(3.14*x+fase*.5)-.012*sin(3.14*x);
        vec2 st=uv+vec2(.016*sin(fase*.68)*sin(3.14159*x),base);
        vec4 back=texture2D(capa0,st+vec2(0.,a*.012));
        vec4 mid=texture2D(capa1,st+vec2(0.,b*.014));
        vec4 gloss=texture2D(capa2,st+vec2(0.,a*.005+c*.012));
        vec4 result=gloss+(1.-gloss.a)*(mid+back*(1.-mid.a));
        gl_FragColor=result;
      }`);
    gl.linkProgram(programa);
    if(!gl.getProgramParameter(programa,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(programa));
    gl.useProgram(programa);
    const attr=gl.getAttribLocation(programa,'posicion');
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(attr);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    capas.forEach((canvas,i)=>{
      gl.activeTexture(gl.TEXTURE0+i); gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.uniform1i(gl.getUniformLocation(programa,'capa'+i),i);
    });
    const tiempo=gl.getUniformLocation(programa,'fase');
    return (t)=>{gl.uniform1f(tiempo,t);gl.drawArrays(gl.TRIANGLES,0,3)};
  }
  let pintar,raf=0,anterior=0,fase=0;
  try {pintar=iniciar()}catch{pintar=null}
  function plano(){
    cancelAnimationFrame(raf);raf=0;pintar=null;
    salida.hidden=true;
    capas.forEach(c=>{c.className='seda';salida.parentElement.append(c)});
  }
  if(!pintar){plano();return}
  function cuadro(t){
    if(t-anterior>=33){
      fase+=Math.min(.075,(t-anterior)/1000);
      pintar(fase);anterior=t;
    }
    raf=requestAnimationFrame(cuadro);
  }
  function revisar(){
    cancelAnimationFrame(raf);raf=0;
    if(!pintar)return;
    const quieto=document.documentElement.classList.contains('still');
    if(quieto)fase=0;
    pintar(fase);
    if(!document.hidden&&!quieto&&!document.querySelector('dialog[open]:not(.colores)')){
      anterior=performance.now();raf=requestAnimationFrame(cuadro);
    }
  }
  salida.addEventListener('webglcontextlost',plano,{once:true});
  document.addEventListener('visibilitychange',revisar);
  window.addEventListener('pageshow',revisar);
  const cambios=new MutationObserver(revisar);
  cambios.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  document.querySelectorAll('dialog').forEach(d=>cambios.observe(d,{attributes:true,attributeFilter:['open']}));
  revisar();
})();
