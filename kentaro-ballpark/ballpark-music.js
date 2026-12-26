/* 賢太郎のタイピング甲子園  |  虎のブラスバンド
   Each letter is an eighth, _ sustains the previous note, . is a rest.
   Four written phrases per song, with an independent, usually lower answer
   to the opening and the bridge. Letters are pitches, not chord symbols. */
(() => {
 'use strict';
 const pitch={L:55,M:57,N:59,C:60,D:62,E:64,F:65,H:66,G:67,J:68,A:69,X:70,B:71,c:72,t:73,d:74,u:75,e:76,f:77,h:78,g:79,a:81};
 // Bass, then voiced low to high. Slash chords steer the bass line.
 const chords={
  C:[36,55,60,64], C6:[36,55,57,60,64], C9:[36,55,60,62,64], CM:[36,55,59,60,64],
  'C/E':[40,55,60,64], 'C/G':[43,55,60,64], C7:[36,58,60,64,67],
  Dm:[38,57,62,65], D7:[38,54,57,60,62], Dm7:[38,57,60,62,65], 'Dm/F':[41,57,62,65],
  Em:[40,55,59,64], Em7:[40,55,59,62,64], E7:[40,56,59,62,64], 'E7/G#':[44,56,59,62,64],
  F:[41,57,60,65], FM:[41,57,60,64], F6:[41,57,60,62,65], 'F/C':[36,57,60,65],
  Fm:[41,56,60,65], Fm6:[41,56,60,62,65], 'F/G':[43,57,60,65],
  G:[43,55,59,62], G7:[43,55,59,62,65], G9:[43,57,59,62,65], 'G/B':[35,55,59,62],
  Gm7:[43,58,62,65], 'G/D':[38,55,59,62], A7:[45,55,57,61,64], Am:[45,57,60,64],
  Am7:[45,55,57,60,64], 'Am/G':[43,57,60,64], 'Am/E':[40,57,60,64],
  Bm5:[35,57,59,62,65], Bb:[46,58,62,65], BbM:[46,57,58,62,65]
 };
 const sheets=Object.create(null),titles={};
 const bars=str=>str.trim().split(/\s+/);
 function song(id,name,tempo,shift,style,front,second,harmony,melody,answer){
  const changes=bars(harmony),line=bars(melody),echo=bars(answer),size=line[0].length;
  sheets[id]={tempo,shift,style,front,second,changes,line,echo,size};
  titles[id]=name;
 }
 // The theme calls G–C–E and answers D–C–A. Its rhythm returns in the stands.
 song('home','空までかっとばせ！',138,0,'parade','horn','reed',
  'C G/B Am7 Em7  F6 C/E Dm7 G7   Am Em7 F C7   F C/E Dm7 G7',
  'G.c_e__d d_cB_G.. A.c_e__g e___d.B.  A.c_f__e e_dc_G.E F_A_d_cA B___..DG '+
  'c_BA_E.A B_G_E..G A.c_f_ed c__XG_G. A.c_g__f e_dc_G.E F_Ad_c.A G___..DE',
  '..E_G__. .....BDG ..E_A__. ....G_B_ E___..CE ....B_G_ F___A__F E___....');
 song('select','ベンチの作戦ノート',111,2,'skip','pluck','flute',
  'C6 Am7 Dm7 G9   C6 Am7 Dm7 G7   FM Em7 Dm7 C6   F6 Em7 Dm7 G9',
  'E_G.E.c_ A__G..EG F_A.F.d_ B___G... E_G.E.c_ A_GA_c.G F_dc_A.F G___..AB '+
  'c___A.cA B___G.BG A__FG_AF E__G..CE F_A.G.c_ B_G_E..G F.dc_A.F G___..CD',
  '...G..EG ...E_CA. ...A..FA ..DB..GD A_FE.C.. G_DE.... F__D..DC C___..LM');
 song('bat1','はじめの一歩',98,0,'walk','flute','pluck',
  'C C6 F C   C Am Dm G7   F G Em Am   F C/E Dm7 G',
  'E_G_G___ G_E.D.C_ F_A_A___ G___E___ E_G_G___ A_G.E.C_ D_F_E_D_ G___..G_ '+
  'A___G_FA B___A_G_ E_G_B_AG A___E___ F_A_A___ G_E.D.C_ F_E_D_F_ G___..CD',
  '....C_E_ ..C___.. ....C_F_ ..E_G___ ..C_C... ..D_D... ....E_G_ ..C_C_E_');
 song('bat2','土のにおい、青い空',116,-3,'strum','reed','guitar',
  'C G/B Am7 F6   C G/B Dm G7   F6 C/E Dm7 G   Am Em7 F G7',
  'c__G.EG_ B__G.DG_ A__E.CE_ F___..GA c__G.EG_ d_B.A_G_ F_AD_F_A G___..AB '+
  'c_A_F_GA G_E_C_EG A_F_D_FA B___d_B_ c__A.EA_ B__G.EG_ A_c_F_EF G___..EG',
  '..C_G___ ..D_G___ ..C_E___ ..A_F_E_ ..C_..C_ ..C_..C_ ..D_..D_ ....G_D_');
 song('bat3','スパイクでスウィング',124,0,'swing','reed','vibe',
  'C6 C7 F6 Fm6   C/G A7 Dm7 G9   Em7 A7 Dm7 G7   C6 A7 Dm7 G9',
  'G.E.G_Ac X_G.E... A.F.A_cd c_J.F... G.E.G_Ac t_A.G.E_ F.A.c_AF G___..EG '+
  'B__G..GB e__t..At d__A..Ac B_G.F.D_ G.E.G_Ac t_A.G.E_ F.dc_A.F G___..CD',
  '....C_DE ..D_C__X ....F_GA ..C_J_F_ D___.... G___E... F___..D_ ..D_.F..');
 song('bat4','走れ、風より速く',134,2,'drive','guitar','horn',
  'Am F C G   Am F C G   Dm Em F E7   Am F Dm E7',
  'A.A.cBA_ G_FE_F.A G.G.edc_ B_G_D_EG A.A.cBA_ G_FA_c.d e_dc_G.E G___..GA '+
  'd_cA_F.A B_GE_GAB c_A_F.Ac B_J_E.JB A.A.cBA_ G_FE_F.A d_cA_d.f e__B..EJ',
  'E_..E_DC C_D___.. E_..G_E_ D___B.G_ A___..FD G___..GE F___C_F_ E___....');
 song('bat5','七回の大合唱',114,-2,'anthem','horn','strings',
  'C G/B Am7 Em7   F C/E Dm G7   F C/E Dm Em   F C/G G7 C',
  'G___E_G_ d___B_G_ c__A_G_E G___..EG A___F_A_ e___c_G_ d__c_A_F G___..GA '+
  'f__e_dc_ e__d_cG_ A_c_d_A_ B___..DG c__d_fc_ e__d_cG_ A_B_d_B_ c___..GE',
  'E___..DE G___D___ E___..CA B___G___ A___..FA G___..EG F___..DF G___B_G_');
 song('bat6','九回裏の約束',146,0,'drive','horn','guitar',
  'F G Em7 Am7   F G C C7   Dm7 Em7 F G   Am7 Em7 F/G G7',
  'A_A.c_A_ B_B.d_B_ G_G.e_dB c___..GA A_A.c_A_ B_d.B_G_ e_dc_G_E G__X..G_ '+
  'F_A_d_dc G_B_e_dB A_c_f_ec d___..BG A_c_e__g e__dB_G_ c_d_f_dc B__G.DGB',
  'C__A..FE D__B..GA E__G..GB A_G_E___ D__F..FA E__G..GB F__A..GA B___..GD');
 song('review','ひと息ついたら',95,0,'lilt','vibe','flute',
  'FM C/E Dm7 C   F C/E Dm G7   Am7 Em7 FM C   Dm7 C/E F/G G7',
  'A_G_F_ E__..G F_ED__ C___.. A_G_F_ E_G_c_ A_F_D_ G___.. '+
  'c__A_E B__G_E A_G_FA G__E__ F_A_d_ c_G_E_ D_F_A_ G__..E',
  'C___.. ..G_E_ D___.. ..E_G_ E___.. E___G_ C___.. ..G_E_');

 // Fielding, editing, and the scorekeeper's desk.
 song('field','グラブをのばせ',128,-2,'skip','pluck','reed',
  'F C/E Dm7 C   F C/E Bb C7   Dm7 G7 C Am7   Bb F/C Gm7 C7',
  'F.F.Ac_A G.E.G... F.D.FA_F E.C.E..G F.F.Ac_A G.E.G..A X_A.G_FE G___..CE '+
  'd__cA_FA B__AG_DB c__BG_EG A___..AC X.d.c.A. c.A.F..A X_AG_D.F E___..CD',
  '..C_..F_ ..C_..DE ..D_..A_ ..G_..CE F___..FD G___..DG E___..CE C___..FE');
 song('edit','打順を入れかえて',110,0,'swing','vibe','guitar',
  'C6 E7 Am7 D7   Dm7 G9 C6 G7   FM Fm6 Em7 A7   Dm7 G7 C6 G7',
  'c_E.G..A B_J.E..G A_C.E.GA H_D.A... d_F.A..B c_B.G..D E_GA_G.E D___..GB '+
  'A__F..Ac J__F..GJ G__E..GB t__A..EG F_Ac_A.F D_GB_A.G E__DC_EG D___..EG',
  '..C_..E_ ..E_..D_ ..E_..C_ ..H__A.. C____.FE D___..F_ B___G... G___..EA');
 song('office','記録室の小さな時計',92,3,'lilt','pluck','vibe',
  'C6 G/B Am7 Em7   F C/E Dm7 G7   Am7 Em7 Dm7 C   F C/E Dm7 G7',
  'G_E_c_ B_D_G_ A_E_c_ B___G_ A_F_c_ G_E_c_ F_ED_F G___.. '+
  'E__G_A B__G_E F__A_d c__B_G A_FE_F G_E_G_ F_ED_C D___..',
  'C_E_.. ..B_D_ C_E_.. ..G_E_ C_D_E_ ..B_E_ D___.. E___..');
 // Logic lessons have spacious rests for thinking and a lighter rhythm section.
 song('code','一塁までの小さな旅',96,-2,'walk','guitar','flute',
  'C9 G/B F6 C/E   Dm7 Am7 D7 G7   Am7 Em7 F C/E   Dm7 Em7 F6 G7',
  'C_D_E__G D___..CD F_G_A__c G___..EG D_E_F__A E___..CD H_G_A__d B___..GB '+
  'c___B_A_ G___E_G_ A___c_A_ G___..CE F_G_A__c B_A_G_E_ A_G_F_E_ D___..LN',
  '....C_G_ ..L_ND.. ....C_A_ ..E_G... E_G_E___ D_G_B___ C___F_E_ ..C_E_G_');
 song('puzzle','曲がり角のサイン',106,0,'keys','pluck','reed',
  'Am Am/G F E7   Am C/G Dm7 E7   F G7 Em7 Am7   F Dm7 Bm5 E7',
  'E.Ac_BA_ E.GB_AG_ F_A.F_EF E___..EJ E.Ac_BA_ G.Bd_cB_ A_F.d_cA B___..AB '+
  'c__A..GA B__G..EG G__B..GB c_A.E... F_A.c_A_ d_cA_F.D F_D_B_A_ J___..JB',
  'C_..E___ C_..E___ C___..C_ ..B_J_E_ F_E_D_C_ D___..ND E_D_C_D_ E___..EA');
 song('lab','数字の星空',92,-3,'keys','flute','vibe',
  'FM Em7 Am7 Am/G   FM Em7 Dm7 C   Dm7 G7 C9 Am7   Dm7 Em7 FM G9',
  'A___c___ B_G___EG A___E_CA G___..EG A___c_de d_B___GA F_E_D_FA G___..CE '+
  'F__A..FA G__B..GB c__e..de c___A_G_ A_F_d_A_ B_G_e_B_ c__dA_c_ B___..EG',
  'F_E_C_E_ G___D___ E___C___ C_E_C_D_ ..D_C_D_ ..D_N_D_ E_G_B_G_ E__G_E_C');
 // Rivals and the championship.
 song('league','十一の挑戦状',127,2,'parade','reed','horn',
  'C F/C C G7   C F C G   Am Em7 F C   Dm7 Em7 F/G G7',
  'E.E.G.c_ A_G.F..A G.G.c.e_ d_c.B..G E.E.G.c_ f_e.c..A e_d.ce_G d___..GB '+
  'A_c_e__A G_B_d__G F_A_c__A G___..CE F.F.A.d_ G.G.B.e_ d_c.A.c_ B___..DG',
  'C.C.E... C___..FA E.E.G... D___..GF C___G_A_ D___B_G_ C___A_F_ E___..DC');
 song('match','負けるもんか',139,-2,'drive','reed','horn',
  'Am G F E7   Am G F E7   Dm7 Am7 F G7   Dm7 Em7 F E7',
  'A__EA.AB d__BG.GB c__AF.FA B_J_E.JB A__EA.AB d__BG.AB c_dc_A.F E___..EJ '+
  'F.F.A_d_ c_A_E..G A.A.c_f_ d_B_G..B d__AF.FA e__BG.GB f_ec_A.F E___..JB',
  '..C_E_D_ ..D_G_D_ ..C_F_C_ E___..E_ D_D_F___ E___..CE F_F_A___ G___..DG');
 song('final','決勝！宿命の一球',152,0,'anthem','guitar','horn',
  'Am F G E7/G#   Am F Dm7 E7   F G Am C7   F/G G7 E7 Am',
  'e_e.d_c_ A___c_A_ B_B.A_G_ J___B_.E e_e.d_c_ A___c_A_ d_f.e_d_ B___..JB '+
  'A.c_f__e d_B_G.Bd e_c_A.ce g__X.G_X A_c_d_cA B_d_g_dB J_B_e_BJ A___..AB',
  'A_A.G_E_ C___F_E_ D_D.C_D_ E___..JB F___A_G_ G___D___ A___E_A_ X___..GE');
 song('study','地球儀を回して',115,0,'strum','flute','guitar',
  'F FM Gm7 C7   F Dm7 Gm7 C7   Bb F/C Gm7 Dm7   Bb F/C Gm7 C7',
  'A.c_A_GF E__F..AC G.X_G_FD E__G..CE A.c_A_GF d__c..AF G.X_d_XG c___..CA '+
  'X___d_cX A___c_AF G___X_AG F___..FA d_X_F.AX c_A_F.Ac X_G_D.FG E___..CG',
  'F_..C_D_ C___E_F_ D_..X_D_ C___E_G_ F__D..FG F__C..FA D___..DG D___..CD');
 song('quiz','ひらめきの四択',123,2,'skip','vibe','pluck',
  'C6 Dm7 Em7 Dm7   C6 Dm7 F/G G7   Am7 Em7 F6 C/E   Dm7 C/E F6 G9',
  'C.G.E.G_ D.A.F.A_ E.B.G.AB A_F_D... C.G.E.G_ D.A.F.A_ c.d.c.A_ B___..GA '+
  'c_GA_c.E B_GB_d.E A_FA_c.A G_EC_E_G F_A_d_A_ G_c_e_c_ d_cA_F.A G___..DE',
  'E___C___ F___D___ G___E___ ..FA..FD E_C___E_ G_E___G_ F_C___F_ ..G_..C_');

 // The result themes resolve early in case the player leaves after a few bars.
 song('win','銀のトロフィー',144,0,'parade','horn','guitar',
  'C F/G C C7   F C/E Dm7 G7   FM Em7 Dm7 C7   F C/G G7 C',
  'c.c.ge_c f_f.edc_ e___..Gc e__X..GE A.A.fc_A G.G.ec_G F_Ad_c.A B___..DG '+
  'c_A_c__f e_B_d__e d_A_c__d c_X_G..E F.A.c__f e.c.G..E G_B_d_B_ c___....',
  'E.G.c_G_ A_A.G_F_ G___..EG G___..EG A___..CA G___..EG F___..DF E___..CG');
 song('clear','やったぞ、一歩前へ',126,0,'strum','horn','vibe',
  'C G7 C Am7   Dm7 C/E FM G7   C6 C7 F Fm6   C/G G7 C6 G7',
  'G.c_e.Gc d_B_G.Bd c___..GE A___..CE F.A_d.FA G.c_e.Gc f_e_c.Af d___..GB '+
  'E__G..Ac X__G..CX A__F..FA J__F..CJ G.c_e.Gc d_B_G..B c___A_G_ B___..DG',
  'E___G_E_ D___D_G_ E_G_E___ C_E_C_E_ G___..GE E___..EG F___..CF F___..CF');
 song('retry','明日もこの場所で',101,-2,'walk','reed','guitar',
  'C/E F6 Dm7 G7   C/E F6 Dm7 G7   Am7 Em7 F C/E   Dm7 C/E Dm7 G7',
  'E___G_E_ F___A_G_ F__ED.FA G___..CD E___G_E_ F___A_c_ d__cA_FD G___..GB '+
  'c_A_E_GA B_G_E_GB c_A_F_Ac G_E_C___ A_F_D_FA G_E_C_EG F_G_A_F_ G___..CD',
  'C__D..C_ A__G..F_ D___.... ..G_F_D_ E___..CE D___..EG F___..CF ..CE..GE');
 song('records','夕焼けのスコアブック',90,0,'lilt','vibe','guitar',
  'C6 G/B Am7 C/G   FM C/E Dm7 G7   Em7 Am7 Dm7 FM   Dm7 Fm6 C G7',
  'G__E_G B___G_ A__E_F G___.. c__A_c e___c_ d__c_A B___.. '+
  'G_B__G A_c__A F_A__D E___F_ A__G_F J__G_F E___.. D__..D',
  'C___E_ D__G_D C___D_ E___.. E__G_E E__A_E D__F_D C___..');
 window.BallparkSongs = Object.freeze(titles);

 // One groove per small ensemble. Bass keys select root, fifth, octave or pickup.
 // Percussion and comping use eighth-note positions in the bar.
 const band={
  parade:{bass:'r..of.ro',chord:'..x...x.',kick:'x...x..x',snare:'..x...x.',swing:0},
  skip:  {bass:'r..of..p',chord:'.x...x.x',kick:'x..x....',snare:'..x...x.',swing:.12},
  walk:  {bass:'r...f...',chord:'..x...x.',kick:'x...x...',snare:'..x...x.',swing:.08},
  strum: {bass:'r..fo..f',chord:'x..x..x.',kick:'x..xx...',snare:'..x...x.',swing:0},
  swing: {bass:'r.f.o.p.',chord:'..x..x..',kick:'x..x....',snare:'..x...x.',swing:.27},
  drive: {bass:'r.rof.o.',chord:'x..x..x.',kick:'x..xx..x',snare:'..x...x.',swing:0},
  anthem:{bass:'r...f.o.',chord:'x...x...',kick:'x...x.x.',snare:'..x...x.',swing:0},
  keys:  {bass:'r...f..p',chord:'x.....x.',kick:'x...x...',snare:'..x...x.',swing:.05},
  lilt:  {bass:'r..f..',chord:'.x..x.',kick:'x.....',snare:'...x..',swing:0}
 };

 // Additive single-cycle wavetables and envelopes for each desk.
 // [attack, body level at note end, release, spectrum, gain trim]
 const instruments={
  horn:[.028,.78,.077,[.76,.42,.27,.18,.11,.058,.024],.93],
  flute:[.029,.84,.115,[.97,.15,.1,.043,.03],1],
  reed:[.018,.74,.064,[.89,.22,.28,.09,.08,.025],.98],
  strings:[.043,.88,.175,[.71,.33,.2,.14,.093,.069,.047,.033,.022],1.04],
  keys:[.005,.34,.086,[.85,.15,.22,.048,.074],1.06],
  guitar:[.008,.5,.092,[.79,.32,.13,.17,.11,.071,.02],1.11],
  vibe:[.005,.34,.147,[.95,.04,.058,.184,.025,.016],1.1],
  pluck:[.004,.23,.072,[.88,.32,.14,.058,.04],1.25],
  bass:[.011,.58,.054,[.88,.35,.16,.08,.04],1]
 };
 window.createBallparkMusic=function(ctx,destination=ctx.destination){
  const rate=24000,samples={},sin=x=>Math.sin(x*2*Math.PI);
  let current=null,volume=.75;
  function sample(name,len,fn){
   const data=ctx.createBuffer(1,Math.round(rate*len),rate),out=data.getChannelData(0);
   for(let i=0;i<out.length;i++)out[i]=fn(i/rate,i/out.length);
   samples[name]=data
  }
  for(const [name,params] of Object.entries(instruments)){
   sample(name,.01,(_,phase)=>params[3].reduce((v,amp,h)=>v+amp*sin(phase*(h+1)),0))
  }
  let seed=8721,prev=0;
  const noise=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648)-1;
  const metal=()=>{const x=noise(),hp=x-prev;prev=x;return hp*.56};
  sample('kick',.28,t=>sin(60*t+3.4*(1-Math.exp(-33*t)))*Math.exp(-19*t));
  sample('snare',.22,t=>(.42*sin(188*t)*Math.exp(-17*t)+.6*noise())*Math.exp(-19*t));
  sample('hat',.064,t=>metal()*Math.exp(-62*t));
  sample('ride',.33,t=>(.6*metal()+.12*sin(2740*t)+.08*sin(3567*t))*Math.exp(-15*t));
  sample('rim',.073,t=>(.4*noise()+.35*sin(760*t)+.26*sin(1356*t))*Math.exp(-65*t));
  const master=ctx.createGain();
  master.gain.value=volume;
  master.connect(destination);
  function channel(bus,position){
   if(!ctx.createStereoPanner||position===0)return bus.output;
   const pan=ctx.createStereoPanner();
   pan.pan.value=position;
   pan.connect(bus.output);
   bus.pans.push(pan);
   return pan
  }
  function unlink(bus){
   for(const p of bus.pans)p.disconnect();
   bus.output.disconnect()
  }
  function note(bus,part,name,t,n,len,amp){
   const src=ctx.createBufferSource(),gain=ctx.createGain(),p=gain.gain;
   src.buffer=samples[name];
   let end=t+src.buffer.duration;
   if(n!==null){
    const [attack,sustain,release,,trim]=instruments[name],hertz=4.4*2**((n+bus.score.shift-69)/12);
    src.loop=true;
    const r=src.playbackRate,sing=name==='horn'||name==='strings'||name==='flute'||name==='reed';
    r.setValueAtTime(hertz*(name==='horn'? .981:name==='reed'? .994:1),t);
    r.linearRampToValueAtTime(hertz,t+attack);
    if(sing&&len>.39){
     r.setValueAtTime(hertz,t+.16);
     for(let d=.21,j=0;d<len;d+=.05,j++)r.linearRampToValueAtTime(hertz*(1+Math.sin((j+1)*Math.PI/2)*.0036),t+d)
    }
    p.setValueAtTime(0,t);
    p.linearRampToValueAtTime(amp*trim,t+attack);
    p.exponentialRampToValueAtTime(amp*trim*sustain,t+len);
    p.linearRampToValueAtTime(0,t+len+release);
    end=t+len+release+.005
   }else p.value=amp;
   src.connect(gain);gain.connect(bus.parts[part]);
   bus.voices.add(src);
   src.onended=()=>{
    bus.voices.delete(src);
    src.disconnect();gain.disconnect();
    if(bus!==current&&!bus.voices.size)unlink(bus)
   };
   src.start(t);
   src.stop(end)
  }
  function step(bus){
   const {score:s,time:t,beat:k,interval:e}=bus;
   const {line,echo,changes,size,style,front,second}=s;
   const feel=band[style],i=k%size,bar=Math.floor(k/size)%16,repeat=Math.floor(k/size/16)%2;
   const bridge=bar>=8&&bar<12,turn=bar%4===3,lift=bar>=12,fill=bar===7||bar===15;
   const easy=['keys','walk','lilt'].includes(style),strong=['parade','anthem','drive'].includes(style);
   const off=i%2===1,vol=(easy?1.045:1)*(bridge? .92:lift?1.04:1);
   const [bass,...voicing]=chords[changes[bar]],next=chords[changes[(bar+1)%16]][0];
   const play=(part,sound,n,duration,amp,delay=0)=>note(bus,part,sound,t+delay*e,n,duration*e,amp*vol);
   const drum=(sound,amp,delay=0)=>play('kit',sound,null,0,amp,delay);
   // A-B-A: give the bridge to the second soloist, bring the full band
   // back on the hook. The second lap adds a moving inner line.
   const swap=bridge!==!!(repeat&&bar<4);
   const lead=swap?second:front,other=swap?front:second;
   function phrase(text,answer){
    const key=pitch[text[i]];
    if(!key)return;
    let span=1;
    while(text[i+span]==='_')span++;
    const length=span+(span%2?(off?-1:1)*feel.swing:0);
    const gap=span>1? .075:easy? .13:style==='swing'? .2:.18;
    const duration=length-gap;
    const accent=i===0?1.045:off? .89:1;
    if(answer){
     // Under a held note, leave space for the vocal line.
     const space=line[bar][i]==='.';
     play('answer',other,key,duration*.95,(space? .024:.014)*accent)
    }else{
     const peak=(strong? .058:.054)*accent;
     play('lead',lead,key,duration,peak);
     if((lift&&strong||repeat&&bar>=4&&bar<8)&&!off&&key>=67)
      play('answer',other,key-12,duration*.94,.014);
     if(span>1&&easy&&(i===0||turn))
      play('answer','vibe',key,.9,.009,.48)
    }
   }
   phrase(line[bar],false);
   if((bar<4||bridge)&&(!easy||repeat||bar%2||bridge))phrase(echo[bridge?bar-4:bar],true);
   const subdivision=feel.bass[i];
   const cadence=bus.scene==='win'&&bar===15;
   if(!cadence||i===0){
    if(subdivision!=='.'&&(!bridge||i%2===0||i===size-1)){
     const fifth=changes[bar].includes('/')?voicing[0]-bass<6?voicing[1]-bass:voicing[0]-bass:changes[bar]==='Bm5'?6:7;
     const degree={r:bass,f:bass+fifth,o:bass+12,p:next+(next>bass?-1:1)}[subdivision];
     const room=feel.bass.slice(i+1).match(/^\.*/)[0].length;
     play('bass','bass',degree,.78+room*(easy? .64:.8),easy? .047:.056)
    }
    if(feel.chord[i]==='x'){
     const sustain=style==='anthem'||style==='keys'||bridge&&easy;
     const comp=sustain?'strings':style==='strum'?'guitar':style==='skip'?'pluck':'keys';
     const level=(sustain? .011:.015)*Math.sqrt(3/voicing.length);
     voicing.forEach((v,j)=>play('harmony',comp,v,sustain?3.45:style==='strum'?1.22:.72,level,j*(style==='strum'? .039:.011)))
    }
    if(style==='keys'||style==='lilt'||repeat&&!bridge||lift&&style==='anthem'){
     const order=[0,1,2,1,0,2,1,2];
     if(off||style==='keys'&&i%4===0){
      const v=voicing[order[i]];
      play('flourish',style==='keys'?'vibe':'pluck',v+(i===5||i===7?12:0),1.04,.012)
     }
    }
    if(feel.kick[i]==='x'&&(!bridge||!off))drum('kick',easy? .043:.065);
    if(feel.snare[i]==='x')drum(easy||style==='skip'?'rim':'snare',easy? .026:strong? .042:.033);
    if(fill&&i===size-1){
     drum(easy?'rim':'snare',.021);
     if(!easy)drum('snare',.033,.4)
    }
    if(!easy||off)drum(style==='swing'&&!off||lift&&strong&&i===0?'ride':'hat',off? .014:.011);
   }
   bus.time+=e*(1+(off?-1:1)*feel.swing);
   bus.beat++
  }

  function tick(bus){
   if(current!==bus)return;
   if(ctx.state==='closed'){stop();return}
   const now=ctx.currentTime;
   if(bus.time<now)bus.time=now+.012;
   while(bus.time<now+.2)step(bus)
  }
  function retire(fade){
   const bus=current;
   if(!bus)return;
   current=null;
   clearInterval(bus.timer);
   const t=ctx.currentTime,p=bus.output.gain;
   if(ctx.state==='running'){
    // Recompute a partial attack so rapidly changing screens never pop.
    const level=bus.startLevel+(1-bus.startLevel)*Math.min(1,Math.max(0,(t-bus.started)/bus.attack));
    p.cancelScheduledValues?.(t);
    p.setValueAtTime(level,t);
    p.linearRampToValueAtTime(0,t+fade)
   }else bus.output.disconnect();
   for(const voice of bus.voices)voice.stop(t+fade+.005);
   if(!bus.voices.size)unlink(bus)
  }
  function stop(){retire(.043)}
  function setVolume(fraction){
   if(!Number.isFinite(fraction))return;
   volume=Math.min(1,Math.max(0,fraction));
   if(ctx.state!=='closed')master.gain.setTargetAtTime(volume,ctx.currentTime,.024)
  }
  function play(scene='home'){
   if(!sheets[scene])scene=scene==='bat'?'bat1':'home';
   if(current?.scene===scene||ctx.state==='closed')return;
   const cross=!!current;
   retire(.16);
   const output=ctx.createGain(),started=ctx.currentTime,score=sheets[scene];
   const bus=current={scene,score,output,started,time:started+.015,interval:30/score.tempo,beat:0,
    voices:new Set(),pans:[],startLevel:cross? .12:0,attack:cross? .14:.03};
   bus.parts={lead:channel(bus,.045),answer:channel(bus,-.29),flourish:channel(bus,-.46),
    harmony:channel(bus,.29),bass:output,kit:output};
   output.gain.setValueAtTime(bus.startLevel,started);
   output.gain.linearRampToValueAtTime(1,started+bus.attack);
   output.connect(master);
   tick(bus);
   bus.timer=setInterval(()=>tick(bus),50)
  }
  return {play,stop,setVolume}
 };
})();

