/* Original ballpark arrangements. Each character is an eighth note, _ a tie and . a rest. */
(() => {
  'use strict';
  const scores = {
    home: [138, 'CGAEFCDGCYAGFEDG',
      'G.G.ce_d d_BG.DG. A.A.ce_g e__dB.G. Ac.f_e_d ecG_E.G. FA.d_f_e d_B_..DG ' +
      'G.G.ce_g e_dB#_eB Ace_a_ge d__BG.G. Ac.f_e_c B_GE.G.B A.d.fd_c B_G_..DE'],
    bat: [130, 'CAFGEADGCAFGEDGC',
      'E_G.c.GE A.ce_c.A F_A.cd_c B_G_..DG E.G.B.GE A_ce_.dc d_AF.Acd B__G..DE ' +
      'E_G.c.de e_.cA..G Ac.f.ecA B.d_g_d. e_B.G.EG F_Ad.f_d BG.Bd_cB c__G..GE'],
    field: [122, 'FCDAXFMCFADCFGCF',
      'A.c_A.GF E.G_E..G FAd_f.dA c__A.E.. X.d.f.dc A_F_A.GF G.X_d.cX G_E_..GA ' +
      'c.f_c.A. e_cA..GA d_f_d.cA G_E_G..E F.A_c.A. B.G.d.BG c_.eG.cE F__A..GF'],
    code: [104, 'ADGCFDYA AFGCEDYA',
      'A..cE_GA F..Ad_.c B.G.D..G E_G.c..G A..cF_.A D.F.A.F. E.#.B_#E A__..E.G ' +
      'c..eA_.G F.A_c..A B..dG.de c_G.E_.. G.B.E_G. A_F.D..F #.B.e.B# A__..E.G'],
    win: [142, 'CGFCADGC',
      'c..Gce_g d.BG.d.. A.Ac.f_e c__G.E.G A.ce_a_e f_d.A.FA G.Bd.g_d c___....']
  };
  const chords = {
    C:[36,55,60,64], G:[43,55,59,62], A:[45,57,60,64], E:[40,55,59,64],
    F:[41,57,60,65], D:[38,57,62,65], Y:[40,56,59,62], X:[46,58,62,65], M:[43,55,58,62]
  };
  const pitch = {C:60,D:62,E:64,F:65,G:67,'#':68,A:69,X:70,B:71,c:72,d:74,e:76,f:77,g:79,a:81};
  for(const score of Object.values(scores)){
    score[1]=score[1].replace(/ /g,'');
    score[2]=score[2].split(' ');
  }
  window.createBallparkMusic = function(ctx,destination=ctx.destination){
    const hz=24000, samples={};
    let current=null, volume=.75;
    // Single-cycle wave tables give the little band its own sound.
    function sample(name,seconds,fn){
      const buf=ctx.createBuffer(1,Math.round(hz*seconds),hz);
      const out=buf.getChannelData(0);
      for(let i=0;i<out.length;i++)out[i]=fn(i/hz,i/out.length);
      samples[name]=buf;
    }
    const sine=x=>Math.sin(2*Math.PI*x);
    for(const [name,parts] of Object.entries({
      horn:[.71,.39,.25,.19,.08,.075,.03],
      reed:[.78,.18,.32,.05,.1], mallet:[.92,.15,.06,.1], bass:[.88,.33,.13,.09],
      keys:[.8,.15,.22,.04,.08]
    }))sample(name,1/100,(_,phase)=>parts.reduce((v,p,i)=>v+p*sine((i+1)*phase),0));
    let seed=4027,last=0;
    const noise=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648)-1;
    sample('kick',.24,t=>sine(68*t+2.8*(1-Math.exp(-36*t)))*Math.exp(-20*t));
    sample('snare',.17,t=>(.47*sine(195*t)*Math.exp(-18*t)+.69*noise())*Math.exp(-21*t));
    sample('hat',.075,t=>{const v=noise(),diff=v-last;last=v;return .6*diff*Math.exp(-50*t)});
    function note(bus,name,t,n,duration,amp){
      const src=ctx.createBufferSource(),gain=ctx.createGain(),p=gain.gain;
      src.buffer=samples[name];
      if(n!==null){
        src.loop=true;
        const rate=4.4*2**((n-69)/12);
        src.playbackRate.setValueAtTime(rate*(name==='horn' ? .978:1),t);
        src.playbackRate.linearRampToValueAtTime(rate,t+.026);
        const attack=name==='horn' ? .02:.007;
        p.setValueAtTime(0,t);
        p.linearRampToValueAtTime(amp,t+attack);
        p.exponentialRampToValueAtTime(amp*(name==='mallet' ? .12:name==='bass' ? .47:.7),t+duration);
        p.linearRampToValueAtTime(0,t+duration+.034);
      }else p.value=amp;
      src.connect(gain);gain.connect(bus.output);
      bus.voices.add(src);
      src.onended=()=>{
        bus.voices.delete(src);src.disconnect();gain.disconnect();
        if(!bus.voices.size&&current!==bus)bus.output.disconnect();
      };
      src.start(t);
      src.stop(t+(n===null?src.buffer.duration:duration+.04));
    }
    function step(bus){
      const {scene,time:t,beat:k,interval:e}=bus;
      const [,changes,lines]=scores[scene];
      const i=k%8,bar=Math.floor(k/8)%lines.length,phrase=bar%4;
      const [root,...voicing]=chords[changes[bar]],melody=lines[bar];
      const soft=scene==='code',swing=scene==='field'||soft,cheer=scene==='home'||scene==='win';
      const lead=soft?'mallet':scene==='field'?'reed':'horn';
      const play=(name,n,d,amp,offset=0)=>note(bus,name,t+offset*e,n,e*d,amp);
      const drum=(name,amp,offset=0)=>play(name,null,0,amp,offset);
      const n=pitch[melody[i]];
      if(n){
        let len=1;
        while(melody[i+len]==='_')len++;
        const dur=len-(soft ? .13:cheer ? .24:.32);
        play(lead,n,dur,(soft ? .047:cheer ? .055:.043)*(i%2 ? .84:1));
        if(cheer&&i%2===0)play('reed',n-12,dur*.9,.018);
        if(soft||swing&&i%4===0)play('keys',n-12,dur*.66,.011,.26);
      }
      const fill=phrase===3;
      if(i===0||i===4||(!soft&&(i===3||i===6))||fill&&i===7){
        const bass=i===0?root:i===4?root+7:i===7?chords[changes[(bar+1)%changes.length]][0]-1:root+12;
        play('bass',bass,i%4===0?1.66:.65,soft ? .041:.054);
      }
      if(soft){
        if(i%2===1)play('keys',voicing[i===7?1:i>>1],1.35,.021);
      }else if(i===2||i===6||phrase===2&&i===3){
        for(const v of voicing)play('keys',v,i===3 ? .48:.81,.018);
      }
      if(i===0||i===4||!soft&&i===3&&phrase%2)drum('kick',soft ? .042:.065);
      if(i===2||i===6)drum('snare',soft ? .019:.038);
      if(fill&&!soft&&i===7){drum('snare',.023);drum('snare',.032,.46)}
      if(!soft||i%2)drum('hat',i%2 ? .018:.011);
      bus.time+=e*(swing?(i%2 ? .86:1.14):1);
      bus.beat++;
    }
    function tick(bus){
      if(bus!==current)return;
      if(ctx.state==='closed'){stop();return}
      const now=ctx.currentTime;
      // Recover from a background tab without playing the missed notes at once.
      if(bus.time<now)bus.time=now+.018;
      while(bus.time<now+.18)step(bus);
    }
    function stop(){
      const bus=current;
      if(!bus)return;
      current=null;
      clearInterval(bus.timer);
      const t=ctx.currentTime;
      if(ctx.state==='running')bus.output.gain.setTargetAtTime(0,t,.009);
      else bus.output.disconnect();
      for(const src of bus.voices)src.stop(t+.042);
      if(!bus.voices.size)bus.output.disconnect();
    }
    function setVolume(fraction){
      if(!Number.isFinite(fraction))return;
      volume=Math.max(0,Math.min(1,fraction));
      if(current)current.output.gain.setTargetAtTime(volume,ctx.currentTime,.02);
    }
    function play(scene='home'){
      if(!Object.prototype.hasOwnProperty.call(scores,scene))scene='home';
      if(current?.scene===scene||ctx.state==='closed')return;
      stop();
      const output=ctx.createGain();
      output.gain.value=volume;output.connect(destination);
      const bus=current={scene,output,beat:0,interval:30/scores[scene][0],time:ctx.currentTime+.012,voices:new Set()};
      tick(bus);bus.timer=setInterval(()=>tick(bus),55);
    }
    return {play,stop,setVolume};
  };
})();
