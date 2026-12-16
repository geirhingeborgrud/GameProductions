function tone(f,d,type,v,f2,dl){ KK.tone(f,d,type,v,f2,dl); }
const sfx={
  toss(){tone(900,.1,'pulse',.06,300)},
  hit(){tone(784,.07,'pulse',.07);tone(1047,.07,'pulse',.07,null,.07);tone(1568,.16,'pulse',.07,null,.14)},
  step(){tone(660,.07,'pulse',.06);tone(880,.12,'pulse',.06,null,.07)},
  miss(){tone(220,.16,'saw',.05,90)},
  crash(){KK.noise(.4,.22,300,0,'lowpass',80);tone(200,.4,'saw',.1,40)},
  pick(){[523,659,784,1047].forEach((f,i)=>tone(f,.07,'tri',.09,null,i*.05))},
  bell(){tone(2093,.25,'tri',.09);tone(2637,.3,'tri',.07,null,.09)},
  bonus(){[784,988,1175,1568].forEach((f,i)=>tone(f,.09,'pulse',.07,null,i*.05))},
  scold(){[196,233,175,247,165,220,147].forEach((f,i)=>tone(f*(1+Math.random()*.08),.11,'saw',.09,f*.8,i*.1))},
  empty(){tone(110,.07,'pulse',.06)},
  bark(){tone(420,.07,'saw',.07,230);tone(400,.09,'saw',.07,210,.13)},
  done(){[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,.14,'pulse',.07,null,i*.1))}
};
const THEME={bpm:138,vol:.42,loop:0,
  inst:{lead:{w:'pulse',duty:.25,vol:.085,s:.55,d:.06,vib:.008,gate:.85},bass:{w:'tri',vol:.2,s:.7,gate:.8},chord:{w:'pulse',duty:.125,vol:.045,arp:[0,4,7,12],s:.5,gate:.7},chordm:{w:'pulse',duty:.125,vol:.045,arp:[0,3,7,12],s:.5,gate:.7}},
  bars:{
   c1:{lead:'e5 . g5 . c6 . g5 e5 . g5 . . a5 . g5 .',bass:'c2 . e2 . g2 . a2 . c3 . a2 . g2 . e2 .',chord:'. . c4 . . . c4 . . . c4 . . . c4 .',drum:'k . h . s . h . k . h k s . h .'},
   c2:{lead:'e5 . g5 . c6 . g5 e5 . d5 . . c5 - . .',bass:'c2 . e2 . g2 . a2 . c3 . a2 . g2 . e2 .',chord:'. . c4 . . . c4 . . . c4 . . . c4 .',drum:'k . h . s . h . k . h k s . h h'},
   f1:{lead:'f5 . a5 . c6 . a5 f5 . a5 . . d6 . c6 .',bass:'f2 . a2 . c3 . d3 . f3 . d3 . c3 . a2 .',chord:'. . f4 . . . f4 . . . f4 . . . f4 .',drum:'k . h . s . h . k . h k s . h .'},
   c3:{lead:'g5 . e5 . c5 . e5 g5 - - . . e5 . g5 .',bass:'c2 . e2 . g2 . a2 . c3 . a2 . g2 . e2 .',chord:'. . c4 . . . c4 . . . c4 . . . c4 .',drum:'k . h . s . h . k . h k s . s s'},
   g1:{lead:'d5 . g5 . b5 . g5 d5 . g5 . . b5 . d6 .',bass:'g2 . b2 . d3 . e3 . g3 . e3 . d3 . b2 .',chord:'. . g4 . . . g4 . . . g4 . . . g4 .',drum:'k . h . s . h . k . h k s . h .'},
   f2:{lead:'c6 . a5 . f5 . a5 c6 - - . . a5 . f5 .',bass:'f2 . a2 . c3 . d3 . f3 . d3 . c3 . a2 .',chord:'. . f4 . . . f4 . . . f4 . . . f4 .',drum:'k . h . s . h . k . h k s . h .'},
   c4:{lead:'e5 . g5 . c6 . e6 d6 . c6 . . g5 . e5 .',bass:'c2 . e2 . g2 . a2 . c3 . a2 . g2 . e2 .',chord:'. . c4 . . . c4 . . . c4 . . . c4 .',drum:'k . h . s . h . k . h k s . h .'},
   g2:{lead:'d5 . . g5 . . b5 . d6 - - - . . g5 b5',bass:'g2 . g2 . b2 . b2 . d3 . d3 . g2 a2 b2 .',chord:'. . g4 . . . g4 . . . g4 . g4 . g4 .',drum:'k . h . s . h . k k h . s s s s'},
   a1:{lead:'a5 - . c6 . a5 . e5 - - . . c5 . e5 .',bass:'a1 . a2 . a1 . a2 . a1 . a2 . e2 . g2 .',chordm:'. . a3 . . . a3 . . . a3 . . . a3 .',drum:'k . h . s . h . k . h k s . h .'},
   d1:{lead:'f5 - . a5 . f5 . d5 - - . . f5 . a5 .',bass:'d2 . d3 . d2 . d3 . d2 . d3 . a2 . c3 .',chordm:'. . d4 . . . d4 . . . d4 . . . d4 .',drum:'k . h . s . h . k . h k s . h .'},
   g3:{lead:'g5 . b5 . d6 . b5 . g5 . f5 . e5 . d5 .',bass:'g2 . b2 . d3 . e3 . g3 . f3 . d3 . b2 .',chord:'. . g4 . . . g4 . . . g4 . . . g4 .',drum:'k . h . s . h . k . h k s . s s'}
  },
  order:['c1','c2','f1','c3','g1','f2','c4','g2','c1','c2','f1','c3','g1','f2','c4','g2','a1','d1','g3','c3','a1','d1','g1','g2']};
