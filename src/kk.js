/* Kvernbitt Kraft: felles lydmotor (SID-inspirert) og produsentintro */
window.KK=(function(){
'use strict';
let ac=null, master=null, on=true, waves={}, nbuf=null;
function init(){
  if(ac) return true;
  try{ ac=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ ac=null; return false; }
  master=ac.createGain(); master.gain.value=on?.55:0;
  const comp=ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);
  for(const d of [.125,.25,.5]){ const n=32,re=new Float32Array(n),im=new Float32Array(n);
    for(let i=1;i<n;i++){ re[i]=2/(i*Math.PI)*Math.sin(2*Math.PI*i*d); im[i]=2/(i*Math.PI)*(1-Math.cos(2*Math.PI*i*d)); }
    waves[d]=ac.createPeriodicWave(re,im); }
  nbuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate); const ch=nbuf.getChannelData(0); for(let i=0;i<ch.length;i++) ch[i]=Math.random()*2-1;
  document.addEventListener('visibilitychange',()=>{ try{ document.hidden?ac.suspend():ac.resume(); }catch(e){} });
  return true;
}
function resume(){ if(ac&&ac.state==='suspended'){ try{ac.resume()}catch(e){} } }
function setOn(v){ on=v; if(master) master.gain.value=on?.55:0; }
const mf=m=>440*Math.pow(2,(m-69)/12);
function osc(w,duty){ const o=ac.createOscillator(); if(w==='pulse'||w==='square') o.setPeriodicWave(waves[duty||.5]); else o.type=w==='saw'?'sawtooth':w==='tri'?'triangle':w; return o; }
/* enkel tone med glid: brukes til lydeffekter */
function tone(f,d,type,v,f2,delay){ if(!ac||ac.state!=='running') return; try{
  const t=ac.currentTime+(delay||0), o=osc(type||'pulse',.25), g=ac.createGain();
  o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+d);
  g.gain.setValueAtTime(v||.06,t); g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g); g.connect(master); o.start(t); o.stop(t+d+.03); }catch(e){} }
function noise(d,v,freq,delay,type,f2){ if(!ac||ac.state!=='running') return; try{
  const t=ac.currentTime+(delay||0), s=ac.createBufferSource(), g=ac.createGain(), fl=ac.createBiquadFilter();
  s.buffer=nbuf; s.loop=true; fl.type=type||'highpass'; fl.frequency.setValueAtTime(freq||1000,t); if(f2) fl.frequency.exponentialRampToValueAtTime(f2,t+d);
  g.gain.setValueAtTime(v||.06,t); g.gain.exponentialRampToValueAtTime(.0001,t+d);
  s.connect(fl); fl.connect(g); g.connect(master); s.start(t,Math.random()*.5); s.stop(t+d+.03); }catch(e){} }

/* ---------- sekvenser: tre stemmer + tromme, 16-delssteg ---------- */
const NOTE={c:0,d:2,e:4,f:5,g:7,a:9,b:11};
function midi(tok){ let i=1, n=NOTE[tok[0]]; if(tok[1]==='#'){ n++; i=2; } return 12*(+tok.slice(i)+1)+n; }
let song=null, bus=null, timer=null, nextT=0, bar=0, step=0, parsed=null, t0=0;
function voice(inst,m,t,dur){
  const o=osc(inst.w,inst.duty), g=ac.createGain(), v=inst.vol||.1, a=inst.a||.005, s=inst.s==null?.6:inst.s, dec=inst.d||.08, r=inst.r||.04;
  if(inst.arp){ let i=0; for(let tt=t;tt<t+dur;tt+=.02,i++) o.frequency.setValueAtTime(mf(m+inst.arp[i%inst.arp.length]),tt); }
  else { o.frequency.setValueAtTime(mf(m),t);
    if(inst.vib&&dur>.2){ const l=ac.createOscillator(), lg=ac.createGain(); l.frequency.value=6; lg.gain.setValueAtTime(0,t); lg.gain.setValueAtTime(mf(m)*inst.vib,t+.14); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t+dur+r+.05); } }
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+a); g.gain.linearRampToValueAtTime(v*s,t+a+dec);
  g.gain.setValueAtTime(v*s,Math.max(t+a+dec,t+dur)); g.gain.linearRampToValueAtTime(0,t+dur+r);
  o.connect(g); g.connect(bus); o.start(t); o.stop(t+dur+r+.05);
  if(inst.echo){ const d=ac.createDelay(1), eg=ac.createGain(); d.delayTime.value=inst.echo; eg.gain.value=.3; g.connect(d); d.connect(eg); eg.connect(bus); }
}
function drum(k,t){
  if(k==='k'){ const o=ac.createOscillator(), g=ac.createGain(); o.type='triangle'; o.frequency.setValueAtTime(170,t); o.frequency.exponentialRampToValueAtTime(42,t+.11);
    g.gain.setValueAtTime(.32,t); g.gain.exponentialRampToValueAtTime(.001,t+.13); o.connect(g); g.connect(bus); o.start(t); o.stop(t+.15); return; }
  const s=ac.createBufferSource(), g=ac.createGain(), f=ac.createBiquadFilter(); s.buffer=nbuf; f.type='highpass';
  const d=k==='s'?.11:.035; f.frequency.value=k==='s'?1400:6500; g.gain.setValueAtTime(k==='s'?.16:.06,t); g.gain.exponentialRampToValueAtTime(.001,t+d);
  s.connect(f); f.connect(g); g.connect(bus); s.start(t,Math.random()*.5); s.stop(t+d+.02);
}
function sched(){
  if(!song||!ac) return; const sd=60/song.bpm/4;
  if(nextT<ac.currentTime) nextT=ac.currentTime+.05;
  while(nextT<ac.currentTime+.3){
    const b=parsed[song.order[bar]];
    for(const tr in b){ const tok=b[tr][step]; if(!tok||tok==='.'||tok==='-') continue;
      if(tr==='drum'){ drum(tok,nextT); continue; }
      let len=1; while(b[tr][step+len]==='-') len++;
      voice(song.inst[tr],midi(tok),nextT,len*sd*(song.inst[tr].gate||.9)); }
    nextT+=sd; if(++step>=16){ step=0; if(++bar>=song.order.length) bar=song.loop||0; }
  }
}
const music={
  play(s){ if(!init()) return; this.stop(); song=s; parsed={};
    for(const k in s.bars){ parsed[k]={}; for(const tr in s.bars[k]) parsed[k][tr]=s.bars[k][tr].trim().split(/\s+/); }
    bus=ac.createGain(); bus.gain.value=s.vol||.5; bus.connect(master); bar=0; step=0; nextT=ac.currentTime+.08; t0=nextT; timer=setInterval(sched,40); sched(); },
  get beat(){ return song&&ac&&ac.state==='running'?Math.max(0,(ac.currentTime-t0)*song.bpm/60):performance.now()/536; },
  stop(){ if(timer) clearInterval(timer); timer=null; song=null; if(bus){ const b=bus; try{ b.gain.setValueAtTime(b.gain.value,ac.currentTime); b.gain.linearRampToValueAtTime(0,ac.currentTime+.08); setTimeout(()=>b.disconnect(),300);}catch(e){} bus=null; } }
};

/* ---------- produsentintro: 3 sekunder ---------- */
function introSound(){
  if(!ac) return;
  // svooosj: lang, mørk innsuging som stiger mot smellet
  noise(.72,.5,90,0,'lowpass',2600); noise(.72,.22,200,0,'bandpass',1800); tone(38,.72,'saw',.3,150,0); tone(76,.72,'pulse',.12,300,0); tone(55,.7,'tri',.3,110,0);
  // BANG: bittet
  tone(150,.9,'tri',.9,28,.7); tone(210,.5,'saw',.4,40,.7); tone(105,.6,'pulse',.3,35,.7); noise(.7,.7,1400,.7,'lowpass',70); noise(.18,.4,900,.7,'highpass');
  tone(55,1.6,'saw',.16,52,.72); tone(82.4,1.5,'saw',.1,80,.72);                                               // etterdrønn
  noise(.16,.25,3200,.86,'lowpass',300); tone(900,.25,'saw',.16,90,.86);                                       // lyn
  [26,33,38,45,50,53,57,62].forEach((m,i)=>tone(mf(m),1.5-i*.06,'saw',.085,null,1.1+i*.05));                   // mørk kraftakkord
  tone(mf(38),1.6,'pulse',.14,null,1.1); tone(mf(26),1.8,'tri',.4,null,1.1);
  noise(.3,.28,1500,1.2,'bandpass',5200); tone(700,.3,'saw',.08,1900,1.2);                                     // sverdet dras
  tone(170,.6,'tri',.8,34,1.5); tone(240,.35,'pulse',.3,60,1.5); noise(.35,.55,1600,1.5,'lowpass',120);        // sverdet smeller inn
  [392,587,880,1320].forEach((f,i)=>tone(f*1.006,1.2,'tri',.1,f*.992,1.5+i*.004)); tone(660,.08,'pulse',.2,330,1.5);
  tone(mf(38),1.0,'saw',.1,mf(26),2.0);
}
/* iPhone: uten dette tier WebAudio når ringebryteren står på lydløs */
let unlocked=false;
function unlock(){
  if(unlocked) return; unlocked=true;
  try{ if(navigator.audioSession) navigator.audioSession.type='playback'; }catch(e){}
  try{ const n=4410, buf=new Uint8Array(44+n), dv=new DataView(buf.buffer), W=(o,t)=>{ for(let i=0;i<t.length;i++) buf[o+i]=t.charCodeAt(i); };
    W(0,'RIFF'); dv.setUint32(4,36+n,true); W(8,'WAVEfmt '); dv.setUint32(16,16,true); dv.setUint16(20,1,true); dv.setUint16(22,1,true); dv.setUint32(24,22050,true); dv.setUint32(28,22050,true); dv.setUint16(32,1,true); dv.setUint16(34,8,true); W(36,'data'); dv.setUint32(40,n,true); buf.fill(128,44);
    let bin=''; for(let i=0;i<buf.length;i++) bin+=String.fromCharCode(buf[i]);
    const a=new Audio('data:audio/wav;base64,'+btoa(bin)); a.loop=true; a.setAttribute('playsinline',''); const pr=a.play(); if(pr&&pr.catch) pr.catch(()=>{}); }catch(e){}
}
/* Ingen startskjerm: introen går med en gang. Nettlesere slipper først lyd løs etter første trykk eller tast,
   så lyden låses opp ved første berøring hvor som helst. */
let introT0=null, introPlayed=false;
function tryIntroSound(){ if(introPlayed||!ac||ac.state!=='running'||introT0===null) return; if(performance.now()-introT0<1200){ introPlayed=true; introSound(); } }
function gesture(){ init(); unlock(); if(!ac) return; if(ac.state==='running') tryIntroSound(); else { try{ const p=ac.resume(); if(p&&p.then) p.then(tryIntroSound,()=>{}); }catch(e){} } }
['pointerdown','touchend','keydown'].forEach(ev=>window.addEventListener(ev,gesture,true));
/* opts.mount: introen tegnes i dette elementet og blir stående som ferdig logo (felles startskjerm) */
function intro(done,opts){
  const mount=opts&&opts.mount, el=document.createElement('div');
  el.style.cssText=mount?'position:absolute;inset:0;background:#081a36':'position:fixed;inset:0;z-index:999;background:#081a36;touch-action:none;transition:opacity .3s';
  const cv=document.createElement('canvas'); cv.style.cssText='width:100%;height:100%;display:block'; el.appendChild(cv); (mount||document.body).appendChild(el);
  const c=cv.getContext('2d'), off=document.createElement('canvas'), oc=off.getContext('2d');
  let w,h,dpr,t0=null,raf,ended=false,held=false;
  const sparks=[]; for(let i=0;i<26;i++){ const a=-Math.PI/4+(Math.random()-.5)*2.2, v=.6+Math.random()*1.6; sparks.push({vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.45+Math.random()*.5,s:1+Math.random()*2}); }
  function size(){ dpr=Math.min(window.devicePixelRatio||1,2.5); w=el.clientWidth; h=el.clientHeight; cv.width=w*dpr; cv.height=h*dpr; if(held) draw(2.62,false); }
  size(); window.addEventListener('resize',size);
  const eo=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);
  const back=x=>{ x=Math.min(1,Math.max(0,x)); const k=2.2; return 1+(k+1)*Math.pow(x-1,3)+k*Math.pow(x-1,2); };
  function gear(S,bite,shine){
    const R=Math.ceil(S*1.15); off.width=off.height=R*2; oc.setTransform(1,0,0,1,R,R);
    const gr=oc.createLinearGradient(-S,-S,S,S); gr.addColorStop(0,'#f7f9fc'); gr.addColorStop(.35,'#9aa7ba'); gr.addColorStop(.55,'#e8edf4'); gr.addColorStop(1,'#66728a');
    oc.fillStyle=gr; oc.beginPath(); const n=10;
    for(let i=0;i<n;i++){ const a=i/n*Math.PI*2, d=Math.PI*2/n; const p=(r,x)=>oc.lineTo(Math.cos(a+d*x)*r*S,Math.sin(a+d*x)*r*S);
      p(.72,0); p(.76,.06); p(1,.14); p(1,.42); p(.76,.5); p(.72,.56); p(.72,1); }
    oc.closePath(); oc.moveTo(.44*S,0); oc.arc(0,0,.44*S,0,Math.PI*2,true); oc.fill('evenodd');
    oc.lineJoin='round'; oc.strokeStyle='#22304d'; oc.lineWidth=S*.035; oc.stroke();
    oc.strokeStyle='rgba(20,34,60,.55)'; oc.lineWidth=S*.035; oc.beginPath(); oc.arc(0,0,.6*S,0,7); oc.stroke();
    oc.strokeStyle='rgba(255,255,255,.55)'; oc.lineWidth=S*.02; oc.beginPath(); oc.arc(0,0,.565*S,0,7); oc.stroke();
    for(let i=0;i<n;i++){ const a=(i+.28)/n*Math.PI*2; oc.fillStyle='rgba(20,34,60,.6)'; oc.beginPath(); oc.arc(Math.cos(a)*.66*S,Math.sin(a)*.66*S,S*.022,0,7); oc.fill(); }
    if(shine>0&&shine<1){ oc.globalCompositeOperation='source-atop'; const x=(-1.6+shine*3.2)*S, g2=oc.createLinearGradient(x-S*.3,0,x+S*.3,0);
      g2.addColorStop(0,'rgba(255,255,255,0)'); g2.addColorStop(.5,'rgba(255,255,255,.9)'); g2.addColorStop(1,'rgba(255,255,255,0)');
      oc.save(); oc.rotate(-.5); oc.fillStyle=g2; oc.fillRect(-S*2,-S*2,S*4,S*4); oc.restore(); oc.globalCompositeOperation='source-over'; }
    if(bite>0){ oc.globalCompositeOperation='destination-out'; oc.beginPath();
      for(const [x,y,r] of [[.72,-.72,.4],[.3,-.9,.2],[.92,-.3,.2],[.5,-.48,.17],[.52,-.98,.14],[1,-.52,.14]]){ oc.moveTo(x*S+r*S*bite,y*S); oc.arc(x*S,y*S,r*S*bite,0,7); }
      oc.fill(); oc.globalCompositeOperation='source-over'; }
    return R;
  }
  function draw(t,gate){
    c.setTransform(dpr,0,0,dpr,0,0);
    const bg=c.createRadialGradient(w/2,h*.42,10,w/2,h*.42,Math.max(w,h)*.75); bg.addColorStop(0,'#17366b'); bg.addColorStop(1,'#061328');
    c.fillStyle=bg; c.fillRect(0,0,w,h);
    const S=Math.min(w,h)*.2, cx=w/2, cy=h*.4, fs=Math.min(w/22,30);
    c.textAlign='center'; c.textBaseline='middle';
    if(gate){
      c.globalAlpha=.16; const R=gear(S,1,0); c.drawImage(off,cx-R,cy-R); c.globalAlpha=1;
      c.globalAlpha=.55+.45*Math.sin(performance.now()/260); c.fillStyle='#e8edf4'; c.font='800 '+Math.round(fs*.9)+'px Figtree,system-ui,sans-serif';
      c.fillText('Trykk for å starte',cx,h*.72); c.globalAlpha=1; return; }
    // tannhjul flyr inn
    const p=eo(t/.7), sc=3.4-2.4*p+(t>.7&&t<.85?Math.sin((t-.7)/.15*Math.PI)*.08:0), rot=(1-p)*-6.3+Math.max(0,t-.7)*.12;
    const R=gear(S,t>=.7?eo((t-.7)/.08):0,(t-2.0)/.5);
    c.save(); c.translate(cx,cy); c.rotate(rot); c.scale(sc,sc); c.globalAlpha=Math.min(1,t/.3);
    c.shadowColor='rgba(0,0,0,.5)'; c.shadowBlur=18; c.shadowOffsetY=6; c.drawImage(off,-R,-R); c.restore();
    // vikingsverd: spissen opp mot venstre, hjaltet ned mot høyre
    if(t>1.2){ const q=Math.pow(Math.min(1,(t-1.2)/.3),3), off=(1-q)*S*4.2, hit=t>1.5&&t<1.62?Math.sin((t-1.5)/.12*Math.PI)*S*.05:0; c.save(); c.translate(cx,cy); c.rotate(Math.PI*2/3); c.translate(0,off-hit); c.globalAlpha=Math.min(1,(t-1.2)/.1);
      c.shadowColor='rgba(0,0,0,.55)'; c.shadowBlur=10; c.shadowOffsetX=3; c.shadowOffsetY=5; c.lineJoin='round';
      const bw=S*.12, top=-S, gy=S*.45, bl=c.createLinearGradient(-bw,0,bw,0); bl.addColorStop(0,'#7d8aa0'); bl.addColorStop(.45,'#ffffff'); bl.addColorStop(.55,'#c3ccd9'); bl.addColorStop(1,'#6a768c');
      c.fillStyle=bl; c.strokeStyle='#1d2a45'; c.lineWidth=S*.022; c.beginPath(); c.moveTo(-bw,gy); c.lineTo(-bw*.82,top+S*.24); c.lineTo(0,top); c.lineTo(bw*.82,top+S*.24); c.lineTo(bw,gy); c.closePath(); c.fill(); c.shadowColor='transparent'; c.stroke();
      c.strokeStyle='rgba(40,56,90,.55)'; c.lineWidth=S*.03; c.beginPath(); c.moveTo(0,gy-S*.06); c.lineTo(0,top+S*.4); c.stroke();
      const og=c.createLinearGradient(0,gy,0,gy+S*.5); og.addColorStop(0,'#ffc15a'); og.addColorStop(.5,'#ff6a1a'); og.addColorStop(1,'#c4390a'); c.fillStyle=og; c.strokeStyle='#1d2a45'; c.lineWidth=S*.022;
      c.beginPath(); c.moveTo(-S*.4,gy-S*.02); c.lineTo(S*.4,gy-S*.02); c.lineTo(S*.35,gy+S*.1); c.lineTo(-S*.35,gy+S*.1); c.closePath(); c.fill(); c.stroke();
      c.fillStyle='#2a2f3d'; c.fillRect(-S*.065,gy+S*.09,S*.13,S*.3); c.strokeStyle='#c3ccd9'; c.lineWidth=S*.014; for(let i=0;i<4;i++){ c.beginPath(); c.moveTo(-S*.05,gy+S*(.13+i*.07)); c.lineTo(S*.05,gy+S*(.16+i*.07)); c.stroke(); }
      c.fillStyle=og; c.strokeStyle='#1d2a45'; c.lineWidth=S*.022; c.beginPath(); c.moveTo(-S*.17,gy+S*.47); c.lineTo(-S*.17,gy+S*.41); c.lineTo(S*.17,gy+S*.41); c.lineTo(S*.17,gy+S*.47);
      c.arc(S*.11,gy+S*.47,S*.06,0,Math.PI); c.arc(0,gy+S*.49,S*.075,0,Math.PI); c.arc(-S*.11,gy+S*.47,S*.06,0,Math.PI); c.closePath(); c.fill(); c.stroke();
      if(t>2.0&&t<2.5){ const u=(t-2)/.5, y=gy+(top-gy)*u; c.globalAlpha=.9*Math.sin(u*Math.PI); c.fillStyle='#fff'; c.beginPath(); c.moveTo(-bw,y+S*.12); c.lineTo(bw,y); c.lineTo(bw,y-S*.1); c.lineTo(-bw,y+S*.02); c.fill(); }
      c.restore(); c.globalAlpha=1; }
    // gnister fra bittet
    if(t>.7) for(const s of sparks){ const u=(t-.7)/s.l; if(u>1) continue; const x=cx+S*.68+s.vx*S*1.6*u*s.l*2.2, y=cy-S*.7+s.vy*S*1.6*u*s.l*2.2+S*1.4*u*u;
      c.globalAlpha=1-u; c.fillStyle=u<.3?'#fff3c4':'#ff7a1a'; c.fillRect(x,y,s.s*2,s.s*2); }
    c.globalAlpha=1;
    // lynet
    if(t>.85){ const b=back((t-.85)/.28)*S/125; c.save(); c.translate(cx,cy); c.scale(b,b); c.shadowColor='#ff6a1a'; c.shadowBlur=26+10*Math.sin(t*20);
      const g=c.createLinearGradient(0,-40,0,42); g.addColorStop(0,'#ffc15a'); g.addColorStop(.5,'#ff6a1a'); g.addColorStop(1,'#d9340b'); c.fillStyle=g;
      c.beginPath(); c.moveTo(12,-42); c.lineTo(-22,6); c.lineTo(-3,6); c.lineTo(-12,42); c.lineTo(24,-10); c.lineTo(5,-10); c.closePath(); c.fill(); c.restore(); }
    // teksten snurrer inn
    if(t>1.05){ const q=eo((t-1.05)/.45); c.save(); c.translate(cx,cy+S*1.9); c.rotate((1-q)*Math.PI*5); c.scale(q*(1+(1-q)*1.5),q*(1+(1-q)*1.5)*Math.abs(Math.cos((1-q)*Math.PI*3))+.001); c.globalAlpha=Math.min(1,q*1.6);
      c.font='800 '+fs+'px Figtree,system-ui,sans-serif'; const parts=['– et ','Kvernbitt Kraft','-produkt –'], ws=parts.map(s=>c.measureText(s).width); let x=-(ws[0]+ws[1]+ws[2])/2;
      c.textAlign='left'; c.shadowColor='rgba(0,0,0,.6)'; c.shadowBlur=8;
      parts.forEach((s,i)=>{ const g=c.createLinearGradient(0,-fs/2,0,fs/2); if(i===1){ g.addColorStop(0,'#ffb347'); g.addColorStop(1,'#ff5a1f'); } else { g.addColorStop(0,'#ffffff'); g.addColorStop(.5,'#b9c3d2'); g.addColorStop(1,'#e8edf4'); }
        c.fillStyle=g; c.fillText(s,x,0); x+=ws[i]; }); c.restore();
      const lw=Math.min(w*.7,fs*14)*eo((t-1.5)/.4); c.fillStyle='#ff6a1a'; c.fillRect(cx-lw/2,cy+S*1.9+fs*.95,lw,2); }
    if(t>1.5&&t<1.65){ c.globalAlpha=(1-(t-1.5)/.15)*.35; c.fillStyle='#fff'; c.fillRect(0,0,w,h); c.globalAlpha=1; }
    if(t>.7&&t<.9){ c.globalAlpha=(1-(t-.7)/.2)*.55; c.fillStyle='#fff'; c.fillRect(0,0,w,h); c.globalAlpha=1; }
  }
  function loop(now){
    if(ended) return;
    if(t0===null){ draw(0,true); raf=requestAnimationFrame(loop); return; }
    const t=(now-t0)/1000; draw(t,false);
    if(mount){ if(t>=2.62){ held=true; draw(2.62,false); done&&done(); return; } raf=requestAnimationFrame(loop); return; }
    if(t>=2.7) el.style.opacity=0;
    if(t>=3.0){ finish(); return; }
    raf=requestAnimationFrame(loop);
  }
  function finish(){ if(ended) return; ended=true; cancelAnimationFrame(raf); window.removeEventListener('resize',size); el.remove(); done&&done(); }
  if(!mount) el.addEventListener('pointerdown',e=>e.preventDefault());
  t0=performance.now(); introT0=t0; init(); tryIntroSound();
  raf=requestAnimationFrame(loop);
}

/* ---------- felles toppscore: navnefelt og rulleliste med de ti beste (lagres på enheten) ---------- */
const hs=(function(){
  const clean=v=>(v||'').replace(/[^A-Za-zÆØÅæøå]/g,'').slice(0,10).toUpperCase();
  let styled=false, ov=null, again=null;
  function style(){ if(styled) return; styled=true; const st=document.createElement('style'); st.textContent=`
.kkf{display:flex;flex-direction:column;gap:5px}
.kkf label{font:800 11px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;opacity:.8}
.kkf input{font:400 22px var(--font-display,"Arial Black",sans-serif);letter-spacing:.06em;text-transform:uppercase;color:#fff;background:#0b1220;border:2px solid #d9e0ea;border-radius:8px;padding:9px 12px;width:100%;-webkit-user-select:text;user-select:text;touch-action:auto}
.kkf input:focus-visible{outline:3px solid #ff6a1a;outline-offset:2px}
#kkhs{position:fixed;inset:0;z-index:50;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(5,10,22,.82);font-family:var(--font-body,system-ui,sans-serif);color:#d9e0ea}
#kkhs.show{display:flex}
#kkhs .kc{width:100%;max-width:370px;max-height:100%;overflow-y:auto;background:#0c2247;border:2px solid #d9e0ea;border-radius:10px;padding:18px;display:flex;flex-direction:column;gap:11px;box-shadow:0 0 0 4px #050a16}
#kkhs .kt{font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#7fe0c3}
#kkhs h2{font:400 26px/1 var(--font-display,"Arial Black",sans-serif);color:#ff6a1a;margin:0}
#kkhs .kw{max-height:calc(100vh - 250px);overflow-x:hidden;overflow-y:auto;border-top:2px solid #d9e0ea;border-bottom:2px solid #d9e0ea}
#kkhs ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;font-variant-numeric:tabular-nums}
#kkhs ol.roll{animation:kkroll 4.5s cubic-bezier(.2,.6,.3,1) both}
@keyframes kkroll{from{transform:translateY(400px)}to{transform:translateY(0)}}
@media (prefers-reduced-motion:reduce){#kkhs ol.roll{animation:none}}
#kkhs li{display:grid;grid-template-columns:30px 1fr auto;gap:8px;align-items:baseline;padding:5px 4px;border-bottom:1px solid rgba(217,224,234,.18);font-size:15px;font-weight:800;line-height:21px}
#kkhs li i{font:400 15px var(--font-display,"Arial Black",sans-serif);font-style:normal;color:#ff6a1a}
#kkhs li small{margin-left:7px;font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#7fe0c3}
#kkhs li b{font:400 16px var(--font-display,"Arial Black",sans-serif);color:#fff}
#kkhs li.me{background:rgba(255,106,26,.22);border-radius:6px;border-bottom-color:transparent}
#kkhs li.me span{color:#ffd23f}
#kkhs .kn{font-size:12px;font-weight:700;opacity:.8}
#kkhs button{border:0;border-radius:8px;background:#ff6a1a;color:#fff;font:400 18px var(--font-display,"Arial Black",sans-serif);padding:13px 10px;cursor:pointer;box-shadow:0 4px 0 #9c3a06}
#kkhs button:active{transform:translateY(3px);box-shadow:0 1px 0 #9c3a06}
#kkhs button:focus-visible{outline:3px solid #fff;outline-offset:2px}
#kkhs .kh{display:block;margin-top:10px;padding:11px 10px;border:2px solid #b9c3d2;border-radius:10px;color:#e8edf5;text-align:center;text-decoration:none;font:800 14px/1.1 system-ui,sans-serif;letter-spacing:.04em}
#kkhs .kh:focus-visible{outline:3px solid #fff;outline-offset:2px}`; document.head.appendChild(st); }
  function nameField(before,key,def){ style(); const d=document.createElement('div'); d.className='kkf'; const l=document.createElement('label'); l.htmlFor='kkname'; l.textContent='Navnet ditt (maks 10 bokstaver)';
    const i=document.createElement('input'); i.id='kkname'; i.type='text'; i.maxLength=10; i.autocomplete='off'; i.spellcheck=false; i.setAttribute('autocapitalize','characters'); i.placeholder=def;
    try{ i.value=clean(localStorage.getItem(key)); }catch(e){}
    i.addEventListener('input',()=>{ const v=clean(i.value); if(v!==i.value) i.value=v; }); for(const ev of ['keydown','keyup','pointerdown']) i.addEventListener(ev,e=>e.stopPropagation());
    d.append(l,i); before.parentNode.insertBefore(d,before);
    return ()=>{ const n=clean(i.value)||def; try{ localStorage.setItem(key,n); }catch(e){} i.blur(); return n; }; }
  function homeLink(a){ const h=window.KK_HOME; a.href=h||'../index.html'; if(h){ a.target='_blank'; a.rel='noopener'; } }
  function show(o){ style();
    if(!ov){ ov=document.createElement('div'); ov.id='kkhs'; ov.innerHTML='<div class="kc"><div class="kt">Æresgalleriet</div><h2>Toppscore</h2><div class="kw"><ol></ol></div><div class="kn"></div><button type="button">Spill igjen</button><a class="kh">Tilbake til SpillSenteret</a></div>'; document.body.appendChild(ov); homeLink(ov.querySelector('.kh'));
      ov.querySelector('button').addEventListener('click',()=>{ ov.classList.remove('show'); again&&again(); }); }
    again=o.again; let list=null; try{ const a=JSON.parse(localStorage.getItem(o.key)); if(Array.isArray(a)&&a.length) list=a.filter(e=>e&&typeof e.s==='number').slice(0,10); }catch(e){}
    if(!list) list=o.seed.map(([n,s,g])=>({n,s,g}));
    list.forEach(e=>{ if(!e.r&&!o.seed.some(s=>s[0]===e.n&&s[1]===e.s)) e.r=1; });   // r = ekte spiller (ikke forhåndsutfylt)
    const me={n:o.name,s:o.score,g:o.tag||'',r:1,d:Date.now()}; list.push(me); const mine=[me]; (o.others||[]).forEach(x=>{ const e={n:x.name,s:x.score,g:x.tag||'',r:1,d:Date.now()}; list.push(e); mine.push(e); });
    list.sort((a,b)=>b.s-a.s); const top=list.slice(0,10), rank=top.indexOf(me);
    try{ localStorage.setItem(o.key,JSON.stringify(top)); }catch(e){}
    const ol=ov.querySelector('ol'); ol.innerHTML=''; top.forEach((e,i)=>{ const li=document.createElement('li'); if(mine.includes(e)) li.className='me';
      const r=document.createElement('i'); r.textContent=(i+1)+'.'; const n=document.createElement('span'); n.textContent=String(e.n).slice(0,10); const g=document.createElement('small'); g.textContent=String(e.g||'').slice(0,12); n.appendChild(g);
      const sc=document.createElement('b'); sc.textContent=e.s; li.append(r,n,sc); ol.appendChild(li); });
    ov.querySelector('.kn').textContent=rank>=0?'Du kom på '+(rank+1)+'. plass med '+o.score+' poeng.':'Du fikk '+o.score+' poeng. Det holdt ikke til topp ti denne gangen.';
    ol.classList.remove('roll'); void ol.offsetWidth; ol.classList.add('roll'); ov.classList.add('show');
    [523,659,784,1047,1319].forEach((f,i)=>tone(f,.16,'pulse',.07,null,i*.09)); }
  return {nameField,show,clean};
})();
return {init,resume,setOn,tone,noise,music,intro,hs,get on(){return on}};
})();
