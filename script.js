(function(){

/* ============================================================
   PALETA Y CONFIG
   ============================================================ */
var PALETTE = ['#FEFCEA','#EB589B','#FFE201','#000000','#FFFFFF'];
var W = 1000, H = 1250;
var BOX_HALF = 55; // media caja local de cada silueta (para hit-test y manijas)
var POP_MS = 280;

/* ============================================================
   SILUETAS — objetos del propio catálogo/referencias de Arrastro:
   obelisco+salero (Edgardo Giménez), biblioteca escalonada (Cristian Mohaded),
   torre estilo Kavanagh, almohada y sachet de leche (Luis Goldfarb),
   surtidor YPF, vaso, binoculares y avión/ave (afiches de "planazos"),
   tacho, taba, libro y fuego (puntos del mapa "Día de planazos").
   Cada función dibuja centrada en (0,0), rango aprox. -55..55
   ============================================================ */
var SHAPES = {

  obelisco: function(ctx){
    ctx.beginPath();
    ctx.moveTo(-15,52); ctx.lineTo(-15,-18); ctx.lineTo(0,-52); ctx.lineTo(15,-18); ctx.lineTo(15,52);
    ctx.closePath();
    ctx.moveTo(-19,52); ctx.lineTo(19,52); ctx.lineTo(19,58); ctx.lineTo(-19,58); ctx.closePath();
  },

  salero: function(ctx){
    ctx.beginPath();
    ctx.moveTo(-16,48); ctx.lineTo(-16,-6); ctx.lineTo(-8,-30); ctx.lineTo(0,-38); ctx.lineTo(8,-30); ctx.lineTo(16,-6); ctx.lineTo(16,48);
    ctx.closePath();
    ctx.moveTo(-20,-30); ctx.rect(-20,-30,40,12);
    // agujeritos de la tapa
    for(var i=-2;i<=2;i++){ ctx.moveTo(i*6+3,-24); ctx.arc(i*6,-24,2.6,0,Math.PI*2); }
  },

  bibliotecaEscalonada: function(ctx){
    // estantería escalonada tipo ziggurat (referencia Mohaded)
    var steps=5, wBase=92, hStep=17;
    ctx.beginPath();
    for(var i=0;i<steps;i++){
      var w = wBase - i*16;
      var y0 = 50 - (i+1)*hStep;
      var y1 = 50 - i*hStep;
      ctx.rect(-w/2, y0, w, y1-y0);
    }
  },

  torreKavanagh: function(ctx){
    ctx.beginPath();
    ctx.rect(-26,20,52,32);
    ctx.rect(-19,-4,38,24);
    ctx.rect(-12,-26,24,22);
    ctx.moveTo(-4,-26); ctx.lineTo(4,-26); ctx.lineTo(2,-50); ctx.lineTo(-2,-50); ctx.closePath();
  },

  almohada: function(ctx){
    // forma torcida como el afiche rosa de referencia
    ctx.beginPath();
    ctx.moveTo(-46,-34);
    ctx.bezierCurveTo(-10,-44,20,-30,44,-40);
    ctx.bezierCurveTo(50,-14,30,-2,42,20);
    ctx.bezierCurveTo(14,34,-6,20,-34,38);
    ctx.bezierCurveTo(-48,14,-26,2,-46,-34);
    ctx.closePath();
  },

  sachetLeche: function(ctx){
    ctx.beginPath();
    ctx.moveTo(-34,-14); ctx.lineTo(-8,-46); ctx.lineTo(4,-46); ctx.lineTo(6,-30);
    ctx.bezierCurveTo(30,-26,40,-4,36,20);
    ctx.bezierCurveTo(32,42,-24,46,-34,26);
    ctx.bezierCurveTo(-44,6,-42,4,-34,-14);
    ctx.closePath();
  },

  surtidor: function(ctx){
    // pistola de nafta
    ctx.beginPath();
    ctx.moveTo(-6,-50); ctx.lineTo(30,-50); ctx.lineTo(36,-44); ctx.lineTo(36,-30); ctx.lineTo(6,-30);
    ctx.lineTo(6,-8); ctx.lineTo(-2,-8); ctx.lineTo(-2,-30); ctx.lineTo(-14,-30);
    ctx.bezierCurveTo(-30,-30,-30,-6,-14,2);
    ctx.lineTo(-14,16); ctx.lineTo(-24,16); ctx.lineTo(-24,4);
    ctx.bezierCurveTo(-42,-8,-40,-38,-18,-42);
    ctx.lineTo(-18,-50); ctx.closePath();
  },

  vaso: function(ctx){
    ctx.beginPath();
    ctx.moveTo(-22,-40); ctx.lineTo(22,-40); ctx.lineTo(16,46); ctx.lineTo(-16,46); ctx.closePath();
  },

  binoculares: function(ctx){
    ctx.beginPath();
    ctx.moveTo(-46,-8); ctx.lineTo(-14,-8); ctx.lineTo(-10,-24); ctx.lineTo(-30,-30); ctx.lineTo(-48,-20); ctx.closePath();
    ctx.moveTo(46,-8); ctx.lineTo(14,-8); ctx.lineTo(10,-24); ctx.lineTo(30,-30); ctx.lineTo(48,-20); ctx.closePath();
    ctx.moveTo(-24,-8); ctx.rect(-24,-8,48,10);
    ctx.moveTo(2,32); ctx.arc(-18,20,20,0,Math.PI*2);
    ctx.moveTo(38,20); ctx.arc(18,20,20,0,Math.PI*2);
  },

  avion: function(ctx){
    ctx.beginPath();
    ctx.moveTo(-50,6); ctx.lineTo(-6,0); ctx.lineTo(14,-38); ctx.lineTo(22,-38); ctx.lineTo(10,2);
    ctx.lineTo(40,2); ctx.lineTo(52,-10); ctx.lineTo(58,-10); ctx.lineTo(52,6);
    ctx.lineTo(58,22); ctx.lineTo(52,22); ctx.lineTo(40,10); ctx.lineTo(10,10);
    ctx.lineTo(22,44); ctx.lineTo(14,44); ctx.lineTo(-6,12); ctx.lineTo(-50,10);
    ctx.closePath();
  },

  ave: function(ctx){
    ctx.beginPath();
    ctx.moveTo(0,4);
    ctx.bezierCurveTo(-14,-16,-40,-20,-54,-6);
    ctx.bezierCurveTo(-34,-4,-16,4,-2,14);
    ctx.bezierCurveTo(2,20,4,26,0,34);
    ctx.bezierCurveTo(10,26,14,18,14,10);
    ctx.bezierCurveTo(26,2,42,-2,54,-12);
    ctx.bezierCurveTo(40,-22,16,-16,4,2);
    ctx.closePath();
  },

  tacho: function(ctx){
    ctx.beginPath();
    ctx.moveTo(-26,-24); ctx.lineTo(26,-24); ctx.lineTo(20,48); ctx.lineTo(-20,48); ctx.closePath();
    ctx.moveTo(-32,-24); ctx.rect(-32,-24,64,10);
    ctx.moveTo(-10,-34); ctx.rect(-10,-34,20,10);
  },

  taba: function(ctx){
    ctx.beginPath();
    ctx.moveTo(-30,-10);
    ctx.bezierCurveTo(-40,-22,-30,-38,-14,-32);
    ctx.bezierCurveTo(-4,-40,10,-38,10,-26);
    ctx.bezierCurveTo(26,-30,40,-14,28,0);
    ctx.bezierCurveTo(42,10,34,30,18,28);
    ctx.bezierCurveTo(18,42,-2,44,-8,32);
    ctx.bezierCurveTo(-24,36,-38,22,-28,6);
    ctx.bezierCurveTo(-40,2,-40,-8,-30,-10);
    ctx.closePath();
  },

  libro: function(ctx){
    ctx.beginPath();
    ctx.rect(-40,-32,80,64);
    ctx.moveTo(-40,-32); ctx.lineTo(-32,-38); ctx.lineTo(48,-38); ctx.lineTo(40,-32); ctx.closePath();
    ctx.moveTo(40,-32); ctx.lineTo(48,-38); ctx.lineTo(48,26); ctx.lineTo(40,32); ctx.closePath();
  },

  fuego: function(ctx){
    ctx.beginPath();
    ctx.moveTo(0,52);
    ctx.bezierCurveTo(-28,52,-34,26,-18,4);
    ctx.bezierCurveTo(-16,16,-8,18,-8,8);
    ctx.bezierCurveTo(-8,-14,4,-24,-2,-50);
    ctx.bezierCurveTo(26,-34,32,-6,22,10);
    ctx.bezierCurveTo(30,6,34,-4,34,-4);
    ctx.bezierCurveTo(42,14,32,52,0,52);
    ctx.closePath();
  }

};

var TRAY = [
  ['obelisco','Obelisco'],['salero','Salero'],['bibliotecaEscalonada','Biblioteca'],
  ['torreKavanagh','Torre'],['almohada','Almohada'],['sachetLeche','Sachet de leche'],
  ['surtidor','Surtidor YPF'],['vaso','Vaso'],['binoculares','Binoculares'],
  ['avion','Avión'],['ave','Ave'],['tacho','Tacho'],['taba','Taba'],
  ['libro','Libro'],['fuego','Fuego']
];

/* ============================================================
   ESTADO
   ============================================================ */
var canvas = document.getElementById('stage');
var ctx = canvas.getContext('2d');
var dpr = 1;
var objects = [];
var nextId = 1, nextZ = 1;
var selectedId = null;
var bgColor = PALETTE[0];
var hintEl = document.getElementById('hint');

function selectedObj(){
  for(var i=0;i<objects.length;i++) if(objects[i].id===selectedId) return objects[i];
  return null;
}

/* ============================================================
   RESPONSIVE CANVAS — corrige el bug de tamaño/arrastre
   ============================================================ */
function fitCanvas(){
  var mainEl = document.querySelector('main');
  var availW = Math.max(mainEl.clientWidth - 24, 150);
  var availH = Math.max(mainEl.clientHeight - 24, 150);
  var ratio = W/H;
  var dispW, dispH;
  if(availW/availH > ratio){ dispH = availH; dispW = dispH*ratio; }
  else { dispW = availW; dispH = dispW/ratio; }
  canvas.style.width = Math.round(dispW)+'px';
  canvas.style.height = Math.round(dispH)+'px';
  dpr = Math.min(window.devicePixelRatio||1, 2.5);
  canvas.width = Math.round(W*dpr);
  canvas.height = Math.round(H*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  render();
}
window.addEventListener('resize', fitCanvas);
window.addEventListener('orientationchange', function(){ setTimeout(fitCanvas,250); });

/* ============================================================
   TRANSFORMS
   ============================================================ */
function localToCanvas(obj, lx, ly){
  var rad = obj.rot * Math.PI/180;
  var sx = lx*obj.scale, sy = ly*obj.scale;
  var rx = sx*Math.cos(rad) - sy*Math.sin(rad);
  var ry = sx*Math.sin(rad) + sy*Math.cos(rad);
  return {x: obj.x+rx, y: obj.y+ry};
}
function canvasToLocal(obj, px, py){
  var dx = px-obj.x, dy = py-obj.y;
  var rad = -obj.rot * Math.PI/180;
  var rx = dx*Math.cos(rad) - dy*Math.sin(rad);
  var ry = dx*Math.sin(rad) + dy*Math.cos(rad);
  return {x: rx/obj.scale, y: ry/obj.scale};
}

/* ============================================================
   FONDO CON TEXTURA (cacheado por color, evita recalcular cada frame)
   ============================================================ */
var bgCache = {color:null, canvas:null};
function isLight(hex){
  var r=parseInt(hex.substr(1,2),16), g=parseInt(hex.substr(3,2),16), b=parseInt(hex.substr(5,2),16);
  return (0.299*r+0.587*g+0.114*b) > 150;
}
function getBgCanvas(){
  if(bgCache.color===bgColor && bgCache.canvas) return bgCache.canvas;
  var c = document.createElement('canvas'); c.width=W; c.height=H;
  var bctx = c.getContext('2d');
  bctx.fillStyle = bgColor; bctx.fillRect(0,0,W,H);
  bctx.fillStyle = isLight(bgColor) ? 'rgba(0,0,0,0.055)' : 'rgba(255,255,255,0.065)';
  var step = 36;
  for(var y=step/2;y<H;y+=step){
    for(var x=step/2;x<W;x+=step){
      bctx.beginPath(); bctx.arc(x,y,2.4,0,Math.PI*2); bctx.fill();
    }
  }
  bgCache = {color:bgColor, canvas:c};
  return c;
}

/* ============================================================
   ANIMACIÓN — pop de entrada tipo "sticker"
   ============================================================ */
function easeOutBack(t){
  var c1=1.70158, c3=c1+1;
  return 1 + c3*Math.pow(t-1,3) + c1*Math.pow(t-1,2);
}
function runPopLoop(){
  render();
  var now = performance.now();
  var stillPopping = objects.some(function(o){ return now-o.bornAt < POP_MS; });
  if(stillPopping) requestAnimationFrame(runPopLoop);
}

/* ============================================================
   RENDER
   ============================================================ */
function drawObject(ctx2, obj, now){
  var t = (now - obj.bornAt) / POP_MS;
  var pop = t<1 ? Math.max(easeOutBack(Math.max(t,0)), 0) : 1;
  var s = Math.max(obj.scale * pop * (obj._lifted ? 1.06 : 1), 0.001);
  var shadowOff = obj._lifted ? 16 : 8;

  // sombra tipo "sticker" — da profundidad sin perder el estilo flat
  ctx2.save();
  ctx2.translate(obj.x+shadowOff, obj.y+shadowOff);
  ctx2.rotate(obj.rot*Math.PI/180);
  ctx2.scale(s,s);
  SHAPES[obj.key](ctx2);
  ctx2.fillStyle = 'rgba(0,0,0,0.32)';
  ctx2.fill();
  ctx2.restore();

  // objeto
  ctx2.save();
  ctx2.translate(obj.x,obj.y);
  ctx2.rotate(obj.rot*Math.PI/180);
  ctx2.scale(s,s);
  SHAPES[obj.key](ctx2);
  ctx2.fillStyle = obj.color;
  ctx2.fill();
  ctx2.lineWidth = 4/s;
  ctx2.lineJoin = 'round';
  ctx2.strokeStyle = '#000000';
  ctx2.stroke();
  ctx2.restore();
}

function render(){
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,W,H);
  ctx.drawImage(getBgCanvas(), 0, 0);

  var now = performance.now();
  var sorted = objects.slice().sort(function(a,b){return a.z-b.z;});
  for(var i=0;i<sorted.length;i++) drawObject(ctx, sorted[i], now);

  var sel = selectedObj();
  if(sel){
    ctx.save();
    ctx.strokeStyle = '#EB589B';
    ctx.lineWidth = 3;
    ctx.setLineDash([10,8]);
    var corners = [[-BOX_HALF,-BOX_HALF],[BOX_HALF,-BOX_HALF],[BOX_HALF,BOX_HALF],[-BOX_HALF,BOX_HALF]];
    ctx.beginPath();
    for(var c=0;c<4;c++){
      var p = localToCanvas(sel, corners[c][0], corners[c][1]);
      if(c===0) ctx.moveTo(p.x,p.y); else ctx.lineTo(p.x,p.y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);

    var rot = localToCanvas(sel, 0, -BOX_HALF-38);
    var ctr = localToCanvas(sel, 0, -BOX_HALF);
    ctx.beginPath(); ctx.moveTo(ctr.x,ctr.y); ctx.lineTo(rot.x,rot.y); ctx.stroke();
    ctx.beginPath(); ctx.fillStyle='#EB589B'; ctx.arc(rot.x,rot.y,17,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='#000'; ctx.lineWidth=2.5; ctx.stroke();
    ctx.fillStyle='#000'; ctx.font='16px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText('↻', rot.x, rot.y+1);

    var scl = localToCanvas(sel, BOX_HALF, BOX_HALF);
    ctx.beginPath(); ctx.fillStyle='#FFE201'; ctx.rect(scl.x-15,scl.y-15,30,30); ctx.fill();
    ctx.strokeStyle='#000'; ctx.lineWidth=2.5; ctx.strokeRect(scl.x-15,scl.y-15,30,30);
    ctx.restore();
  }

  document.getElementById('selToolbar').classList.toggle('show', !!sel);
  if(sel){
    document.querySelectorAll('#selToolbar .swatch').forEach(function(s){
      s.classList.toggle('active', s.dataset.color===sel.color);
    });
  }
}

/* ============================================================
   COORD MAPPING (pantalla -> canvas lógico)
   ============================================================ */
function toCanvasCoords(clientX, clientY){
  var rect = canvas.getBoundingClientRect();
  return {
    x: (clientX-rect.left) * (W/rect.width),
    y: (clientY-rect.top) * (H/rect.height)
  };
}

/* ============================================================
   INTERACCIÓN — pointer events (mouse + touch unificados)
   ============================================================ */
var pointers = {};
var dragMode = null; // 'move' | 'rotate' | 'scale' | 'pinch'
var dragTarget = null;
var dragOffset = {x:0,y:0};
var rotStart = {objRot:0, pointerAng:0};
var sclStart = {objScale:1, pointerDist:1};
var pinchIds = [];
var pinchStartDist = 0, pinchStartAng = 0, pinchStartScale = 1, pinchStartRot = 0;

function hideHint(){ hintEl.style.display='none'; }
function angleTo(obj, px, py){ return Math.atan2(py-obj.y, px-obj.x) * 180/Math.PI; }
function distTo(obj, px, py){ return Math.hypot(px-obj.x, py-obj.y); }
function clamp(v,min,max){ return Math.max(min,Math.min(max,v)); }

canvas.addEventListener('pointerdown', function(e){
  canvas.setPointerCapture(e.pointerId);
  var p = toCanvasCoords(e.clientX, e.clientY);
  pointers[e.pointerId] = p;

  var pid = Object.keys(pointers);
  if(pid.length===2 && selectedObj()){
    pinchIds = pid;
    var a = pointers[pid[0]], b = pointers[pid[1]];
    pinchStartDist = Math.max(Math.hypot(b.x-a.x, b.y-a.y),1);
    pinchStartAng = Math.atan2(b.y-a.y, b.x-a.x);
    pinchStartScale = selectedObj().scale;
    pinchStartRot = selectedObj().rot;
    dragMode = 'pinch';
    return;
  }

  var sel = selectedObj();
  if(sel){
    var rotHandle = localToCanvas(sel, 0, -BOX_HALF-38);
    var sclHandle = localToCanvas(sel, BOX_HALF, BOX_HALF);
    if(Math.hypot(p.x-rotHandle.x,p.y-rotHandle.y) < 42){
      dragMode='rotate'; dragTarget=sel;
      rotStart.objRot = sel.rot; rotStart.pointerAng = angleTo(sel,p.x,p.y);
      return;
    }
    if(Math.hypot(p.x-sclHandle.x,p.y-sclHandle.y) < 42){
      dragMode='scale'; dragTarget=sel;
      sclStart.objScale = sel.scale; sclStart.pointerDist = Math.max(distTo(sel,p.x,p.y),1);
      return;
    }
  }

  var sorted = objects.slice().sort(function(a,b){return b.z-a.z;});
  for(var i=0;i<sorted.length;i++){
    var o = sorted[i];
    var lp = canvasToLocal(o, p.x, p.y);
    if(Math.abs(lp.x)<BOX_HALF && Math.abs(lp.y)<BOX_HALF){
      selectedId = o.id;
      dragMode='move'; dragTarget=o;
      o._lifted = true;
      dragOffset.x = p.x-o.x; dragOffset.y = p.y-o.y;
      hideHint();
      render();
      return;
    }
  }
  selectedId = null;
  dragMode = null;
  render();
});

canvas.addEventListener('pointermove', function(e){
  if(!(e.pointerId in pointers)) return;
  var p = toCanvasCoords(e.clientX, e.clientY);
  pointers[e.pointerId] = p;

  if(dragMode==='pinch' && pinchIds.length===2){
    var a = pointers[pinchIds[0]], b = pointers[pinchIds[1]];
    if(!a||!b) return;
    var dist = Math.hypot(b.x-a.x,b.y-a.y);
    var ang = Math.atan2(b.y-a.y,b.x-a.x);
    var sel = selectedObj();
    if(sel){
      sel.scale = clamp(pinchStartScale*(dist/pinchStartDist), 0.25, 4);
      sel.rot = pinchStartRot + (ang-pinchStartAng)*180/Math.PI;
      render();
    }
    return;
  }
  if(dragMode==='move' && dragTarget){
    dragTarget.x = p.x - dragOffset.x;
    dragTarget.y = p.y - dragOffset.y;
    render();
  } else if(dragMode==='rotate' && dragTarget){
    var ang2 = angleTo(dragTarget,p.x,p.y);
    dragTarget.rot = rotStart.objRot + (ang2-rotStart.pointerAng);
    render();
  } else if(dragMode==='scale' && dragTarget){
    var d = Math.max(distTo(dragTarget,p.x,p.y),1);
    dragTarget.scale = clamp(sclStart.objScale * (d/sclStart.pointerDist), 0.25, 4);
    render();
  }
});

function endPointer(e){
  delete pointers[e.pointerId];
  pinchIds = pinchIds.filter(function(id){ return id!=e.pointerId; });
  if(Object.keys(pointers).length < 2 && dragMode==='pinch') dragMode=null;
  if(dragTarget){ dragTarget._lifted = false; }
  if(Object.keys(pointers).length === 0){ dragMode=null; dragTarget=null; }
  render();
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);

/* ============================================================
   TRAY — agregar objetos (con preview dibujado en mini-canvas)
   ============================================================ */
var trayEl = document.getElementById('tray');
TRAY.forEach(function(item){
  var key=item[0], label=item[1];
  var btn = document.createElement('div');
  btn.className = 'tray-item';
  btn.title = label;
  var c = document.createElement('canvas');
  c.width=120; c.height=120;
  var cctx = c.getContext('2d');
  cctx.save();
  cctx.translate(60,60);
  SHAPES[key](cctx);
  cctx.fillStyle='#000'; cctx.fill();
  cctx.restore();
  btn.appendChild(c);
  btn.addEventListener('pointerdown', function(ev){
    ev.stopPropagation();
    hideHint();
    var obj = {
      id: nextId++,
      key: key,
      x: W/2 + (Math.random()*120-60),
      y: H/2 + (Math.random()*120-60),
      rot: (Math.random()*36-18),
      scale: 1,
      color: '#000000',
      z: nextZ++,
      bornAt: performance.now(),
      _lifted:false
    };
    objects.push(obj);
    selectedId = obj.id;
    requestAnimationFrame(runPopLoop);
  });
  trayEl.appendChild(btn);
});

/* ============================================================
   PALETA DE FONDO
   ============================================================ */
document.querySelectorAll('#bgPalette .swatch').forEach(function(s){
  s.addEventListener('click', function(){
    bgColor = s.dataset.bg;
    render();
  });
});

/* ============================================================
   TOOLBAR DE SELECCIÓN
   ============================================================ */
document.querySelectorAll('#selToolbar .swatch').forEach(function(s){
  s.addEventListener('click', function(){
    var sel = selectedObj();
    if(sel){ sel.color = s.dataset.color; render(); }
  });
});
document.getElementById('btnDuplicate').addEventListener('click', function(){
  var sel = selectedObj();
  if(!sel) return;
  var copy = Object.assign({}, sel);
  copy.id = nextId++; copy.z = nextZ++;
  copy.x += 34; copy.y += 34;
  copy.bornAt = performance.now();
  objects.push(copy);
  selectedId = copy.id;
  requestAnimationFrame(runPopLoop);
});
document.getElementById('btnFront').addEventListener('click', function(){
  var sel = selectedObj();
  if(sel){ sel.z = nextZ++; render(); }
});
document.getElementById('btnDelete').addEventListener('click', function(){
  objects = objects.filter(function(o){return o.id!==selectedId;});
  selectedId = null;
  render();
});

/* ============================================================
   NUEVA COMPOSICIÓN
   ============================================================ */
document.getElementById('btnClear').addEventListener('click', function(){
  if(objects.length===0) return;
  if(confirm('¿Empezar una composición nueva? Si no la guardaste, se pierde lo que armaste.')){
    objects = []; selectedId = null; bgColor = PALETTE[0];
    hintEl.style.display='block';
    render();
  }
});

/* ============================================================
   TOAST
   ============================================================ */
var toastEl = document.getElementById('toast');
var toastTimer = null;
function showToast(msg){
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ toastEl.classList.remove('show'); }, 2200);
}

/* ============================================================
   EXPORTAR A IMAGEN (sin manijas de selección)
   ============================================================ */
function exportDataURL(){
  var wasSelected = selectedId;
  selectedId = null;
  render();
  var data = canvas.toDataURL('image/png');
  selectedId = wasSelected;
  render();
  return data;
}

/* ============================================================
   GENERADOR DE TÍTULOS (local, sin API — tono Arrastro)
   ============================================================ */
var T_A = ['Manifiesto','Vestigio','Trofeo','Fragmento','Reliquia','Artefacto','Postal','Crónica','Retrato','Souvenir'];
var T_DE = ['de un','de una','del','de la'];
var T_S = ['domingo','sobremesa','siesta','barrio','asado','infancia','ronda de mate','esquina','feriado','living'];
var T_C = ['que no fue','descontextualizado','con memoria','sin bajar línea','de otro planeta','que se arrastra','de toda la vida','recién inventado'];
function rand(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function generateTitle(){ return rand(T_A)+' '+rand(T_DE)+' '+rand(T_S)+' '+rand(T_C); }

/* ============================================================
   MODAL GUARDAR / COMPARTIR
   ============================================================ */
var saveOverlay = document.getElementById('saveOverlay');
var savePreview = document.getElementById('savePreview');
var titleInput = document.getElementById('titleInput');
var currentExport = null;

document.getElementById('btnSave').addEventListener('click', function(){
  if(objects.length===0){ showToast('Agregá al menos un objeto primero'); return; }
  currentExport = exportDataURL();
  savePreview.src = currentExport;
  titleInput.value = generateTitle();
  saveOverlay.classList.add('show');
});
document.getElementById('closeSave').addEventListener('click', function(){ saveOverlay.classList.remove('show'); });
document.getElementById('btnRegenTitle').addEventListener('click', function(){ titleInput.value = generateTitle(); });

document.getElementById('btnDownload').addEventListener('click', function(){
  var a = document.createElement('a');
  a.href = currentExport;
  a.download = (titleInput.value||'arrastro-afiche').replace(/\s+/g,'-').toLowerCase()+'.png';
  a.click();
  showToast('Imagen descargada ✓');
});

document.getElementById('btnPrint').addEventListener('click', function(){
  var w = window.open('', '_blank');
  w.document.write('<html><head><title>Imprimir</title><style>body{margin:0;display:flex;align-items:center;justify-content:center;height:100vh;}img{max-width:100%;max-height:100%;}</style></head><body><img src="'+currentExport+'" onload="window.print()"></body></html>');
  w.document.close();
});

function dataURLtoBlob(dataURL){
  var parts = dataURL.split(',');
  var mime = parts[0].match(/:(.*?);/)[1];
  var bin = atob(parts[1]);
  var arr = new Uint8Array(bin.length);
  for(var i=0;i<bin.length;i++) arr[i]=bin.charCodeAt(i);
  return new Blob([arr], {type:mime});
}

document.getElementById('btnShare').addEventListener('click', async function(){
  var blob = dataURLtoBlob(currentExport);
  var file = new File([blob], 'arrastro-afiche.png', {type:'image/png'});
  var title = titleInput.value || 'Mi afiche Arrastro';
  if(navigator.canShare && navigator.canShare({files:[file]})){
    try{
      await navigator.share({files:[file], title:title, text:title+' — hecho en el Laboratorio de afiches de Arrastro.'});
    }catch(err){ /* cancelado por el usuario */ }
  } else {
    var a = document.createElement('a');
    a.href = currentExport; a.download = 'arrastro-afiche.png'; a.click();
    var body = encodeURIComponent('Te comparto mi afiche "'+title+'" hecho en el Laboratorio de afiches de Arrastro.\n\n(La imagen se descargó en tu dispositivo — adjuntala a este mail antes de enviarlo)');
    window.location.href = 'mailto:?subject='+encodeURIComponent(title)+'&body='+body;
  }
});

document.getElementById('btnAddGallery').addEventListener('click', function(){
  var title = titleInput.value || 'Sin título';
  var entry = { id: Date.now(), title: title, img: currentExport, date: new Date().toLocaleDateString('es-AR') };
  var list = getGallery();
  list.unshift(entry);
  saveGallery(list);
  saveOverlay.classList.remove('show');
  showToast('Guardado en la galería ✓');
});

/* ============================================================
   GALERÍA (localStorage — persiste en este iPad)
   ============================================================ */
var GALLERY_KEY = 'arrastro_laboratorio_galeria';
function getGallery(){
  try{ return JSON.parse(localStorage.getItem(GALLERY_KEY)) || []; }catch(e){ return []; }
}
function saveGallery(list){
  try{ localStorage.setItem(GALLERY_KEY, JSON.stringify(list)); }catch(e){ /* storage lleno */ }
}
function renderGallery(){
  var list = getGallery();
  var grid = document.getElementById('galleryGrid');
  var empty = document.getElementById('galleryEmpty');
  grid.innerHTML = '';
  empty.style.display = list.length ? 'none' : 'block';
  list.forEach(function(entry){
    var card = document.createElement('div');
    card.className = 'gallery-card';
    var img = document.createElement('img'); img.src = entry.img;
    var p = document.createElement('p'); p.textContent = entry.title + ' — ' + entry.date;
    var del = document.createElement('button'); del.textContent='✕';
    del.addEventListener('click', function(){
      saveGallery(getGallery().filter(function(e){return e.id!==entry.id;}));
      renderGallery();
    });
    card.appendChild(img); card.appendChild(p); card.appendChild(del);
    grid.appendChild(card);
  });
}
var galleryOverlay = document.getElementById('galleryOverlay');
document.getElementById('btnGalleryTop').addEventListener('click', function(){
  renderGallery();
  galleryOverlay.classList.add('show');
});
document.getElementById('closeGallery').addEventListener('click', function(){ galleryOverlay.classList.remove('show'); });

/* ============================================================
   INIT
   ============================================================ */
fitCanvas();

})();