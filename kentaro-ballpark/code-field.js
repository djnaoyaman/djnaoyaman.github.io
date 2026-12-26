/* Ball collection course. Coordinates are 10 * row + column on a 7 by 5 field. */
(() => {
 'use strict';
 const field=(start,dir,goal,balls=[],cones=[],marks=[])=>({start,dir,goal,balls,cones,marks});
 const stages=[];
 function add(name,desc,task,hint,learn,solution,layout,extra={}){
  stages.push({name,desc,task,hint,learn,solution,tests:Array.isArray(layout)?layout:[layout],max:solution.length,...extra});
 }
 // 方向と順序
 add('はじめの球ひろい','１歩ずつ前へ進む','１を２回押し、Enter でホームまで走ろう。','１つの「進む」で、矢印の方へ１マス。','実行する順に命令を並べられた！','11',field(21,0,23,[22]));
 add('ライトに曲がれ','向きを右に90度変える','１歩進んでから右を向き、もう１歩。','右を向くのは３。向きだけが変わるよ。','向きを変える命令と、進む命令を使い分けた！','131',field(12,0,23,[13],[14]));
 add('レフトのライン','左に曲がって進む','球を取ったら、左を向いてホームへ。','右に進む選手が左を向くと、画面の上を向くよ。','選手の目線で、左を考えられた！','121',field(32,0,23,[33],[34]));
 add('後ろのホーム','２回曲がって反対へ','矢印と反対にあるホームへ。','同じ方に２回曲がると、180度回転するよ。','２回の方向転換で、真後ろを向けた！','22111',field(25,0,22,[24,23],[26]));
 add('コーチの書きまちがい','途中の命令を直す','作戦にまちがいが１つ。Space で１つずつ見よう。','３番を左向きに。←を２回、Backspace、２の順だよ。','途中から直して、バグを取りのぞいた！','11211',field(13,1,35,[33],[32]),{initial:'11311'});
 add('コーンを回りこめ','障害物をよけて進む','赤いコーンをよけて、白球を全部集めよう。','最初の球で上を向こう。上の道から右へ３マスだよ。','通れないマスを先に見つけて回りこめた！','121311131',field(21,0,25,[22,12,15],[23,33,24]));
 add('外野をジグザグ','曲がる場所を決める','進む向きが２回変わるよ。ボールが道しるべ。','上に２歩、右に３歩、上に１歩。曲がる向きは選手から見よう。','まとまりで考えて、長い道順を作れた！','11311121',field(41,3,14,[21,24],[12,13,32,34]));
 add('三塁線の白球','遠い球も全部集める','近道だと白球が残るよ。２個とも取ってからホームへ。','右の端の球まで３歩。右向きの命令を２か所に入れよう。','目的から逆算して、むだなく回れた！','111311311',field(12,0,33,[15,35],[23,24,22]));
 // 固定回数のくり返し
 add('４歩のダッシュ','くり返す範囲を囲む','４と５の間を４回実行。３つの命令でゴール！','４で開始、１で１歩、５でくり返しを閉じよう。','同じ命令を４回書かずに、３つで表せた！','415',field(21,0,25,[22,23,24]),{repeat:4});
 add('最後のひと曲がり','くり返しのあとで進む','上に３歩。右を向くのは最後の１回だけ。','「進む」を３回くり返したあと、右に向いて進もう。','くり返しの外に書くと１回だけ動くね！','41531',field(42,3,13,[32,12],[2,23]),{repeat:3});
 add('先頭を分けよう','くり返しの前に準備する','最初だけ右を向こう。残りは同じ動きだよ。','画面の左を向いているね。３で上を向いたら、進むを４回。','はじめに１回だけ行う準備を分けられた！','3415',field(43,2,3,[33,23,13],[42,44]),{repeat:4});
 add('角をまとめよう','進む・曲がるをひと組に','２歩と右向きをひと組にして、２回くり返そう。','最後に向きが変わっても、ホームにいれば成功だよ。','複数の命令をまとめて２回実行できた！','41135',field(11,0,33,[13,23],[21,22]),{repeat:2});
 add('逆回りのわな','くり返しの中を修理する','作戦を試し、３回分の曲がり方を１か所で直そう。','１歩進んだら左。５の直前を直してみよう。','１か所を直すだけで、３回の動きが変わった！','4125',field(32,0,22,[33,23],[43]),{repeat:3,initial:'4135'});
 add('階段ダッシュ','同じ向きにもどる工夫','右・下と進む階段を、３段おりよう。','右へ１歩、右を向いて１歩、左を向く。これでまた右向き。','向きをもどすと、同じ形をくり返せるね！','413125',field(1,0,34,[12,23,24],[11,21,32,3,14]),{repeat:3});
 add('２本のダッシュ','くり返しを２か所に置く','右に３歩、上に３歩。４と５を２組使おう。','くり返しとくり返しの間に、左を向く命令をはさもう。','２つのくり返しをつなげて使えた！','4152415',field(41,0,14,[43,44,24],[31,32,33]),{repeat:3,loops:2});
 add('ダイヤモンド一周','短い作戦で一周する','スタートがホーム。３個集めて同じ場所にもどろう。','正方形の１辺は２歩。曲がる命令も中に入れよう。','四つの辺に共通する動きを見つけた！','41135',field(12,0,12,[14,34,32],[23]),{repeat:4});
 // センサーと条件
 add('前を見て曲がれ','もし前が壁なら','６のすぐ後の動きは、前が壁のときだけ行うよ。','前が壁なら右を向こう。その後は、どちらのコースでも１歩。','壁の有無で進む方向を変えられた！','631',[field(22,0,32,[],[23]),field(22,0,23,[],[32])],{cond:'6'});
 add('星のサイン','足元の印を調べる','７の次は★の上だけ。まず１歩進んでから調べよう。','１歩進み、★なら左を向く。最後はいつでも進もう。','印のある場所で条件を調べられた！','1721',[field(22,0,13,[],[],[23]),field(22,0,24)],{cond:'7'});
 add('二つのサイン','ちがうときの命令も書く','１歩目のあと、★なら左、ちがえば右を向こう。','７・２・８・３で「★なら左、ちがえば右」。その前後に１歩ずつ。','条件に合わないときの動きまで決められた！','172831',[field(22,0,33,[],[24]),field(22,0,13,[],[24],[23])],{cond:'78'});
 add('空いた道を選べ','枝分かれした後をまとめる','壁なら左、ちがえば前進。その後の２歩は共通だよ。','６と８のすぐ後に、壁あり・なしの動きを１つずつ入れよう。','二つの道で共通の部分をまとめた！','628111',[field(22,0,2,[12],[23]),field(22,0,25,[23,24])],{cond:'68'});
 add('曲がり角が動く','１歩ごとに壁を調べる','曲がる場所がちがう３コース。同じ５命令で走ろう。','「前が壁なら右を向く、進む」の組を４回使おう。','くり返すたびに前の様子をチェックできた！','46315',[field(11,0,33,[13],[14]),field(11,0,42,[22],[13]),field(11,0,15,[14],[25])],{cond:'6',repeat:4});
 add('一度きりの左折','条件の置き場所を直す','★で左に曲がりたい。お手本はどこが変かな？','７と２を、４と５で囲んだ中へ移そう。順番は７・２・１だよ。','条件をくり返しの中に移して、全コース成功！','47215',[field(41,0,23,[33],[44],[43]),field(41,0,12,[22],[43],[42]),field(41,0,34,[43],[45],[44])],{cond:'7',repeat:4,initial:'72415'});
 add('連続サインを読め','毎回左右のどちらかへ','まず１歩。その後は★なら左、なければ右を向いて１歩。','１歩のあと、７・２・８・３・１を３回くり返そう。','くり返しの中で毎回、進む方向を選べた！','14728315',[field(32,0,34,[23,24],[],[33]),field(32,0,34,[],[],[43,44]),field(32,0,12,[22],[34],[33,23])],{cond:'78',repeat:3});
 add('決勝の球ひろい','２つの条件を組み合わせる','前が壁なら右、★の上なら左。その順に調べてから前進！','１歩の前に、６・３と７・２を並べよう。外わくも壁だよ。','壁と星の両方を見分け、三つのコースを制した！','4637215',[field(21,0,35,[23,34],[24],[33]),field(21,0,4,[12,3],[],[22]),field(21,0,13,[32,23],[22],[31,33])],{cond:'67',repeat:5});
 const arrows=['→','↓','←','↑'],front=[1,10,-1,-10],act={'1':'進む','2':'左を向く','3':'右を向く'};
 const canStep=(p,f)=>p>=0&&p<=46&&p%10<7&&!f.cones.includes(p);
 function trace(st,code,t){
  const f=st.tests[t],steps=[],seq=[];
  let p=f.start,d=f.dir,balls=f.balls.slice(),loop=-1,nLoop=0;
  const path=[p];
  const snap=(i,msg,err=false)=>({i,p,d,balls:balls.slice(),path:path.slice(),msg,err});
  const fail=(i,msg)=>[snap(i,msg,true)];
  if(!code)return fail(-1,'数字キーで命令を入れよう。');
  // Match loop delimiters first. Only simple, non-nested loops are introduced here.
  for(let i=0;i<code.length;i++){
   const k=code[i];
   if(k==='4'){
    if(loop>=0)return fail(i,'４が重なっているよ。先に５で閉じよう。');
    loop=i;
   }else if(k==='5'){
    if(loop<0)return fail(i,'５の前に、４でくり返しを始めよう。');
    if(i===loop+1)return fail(i,'４と５の間に、くり返す動きを入れよう。');
    for(let r=1;r<=st.repeat;r++)for(let j=loop+1;j<i;j++)seq.push([j,r]);
    loop=-1;nLoop++;
   }else if(loop<0)seq.push([i,0]);
   if(k==='6'||k==='7'){
    if(!act[code[i+1]])return fail(i,'条件の次は、１〜３から動きを１つ選ぼう。');
   }
   if(k==='8'&&(!'67'.includes(code[i-2])||!act[code[i+1]]))return fail(i,'「もし」→ 動き →「ちがえば」→ 動きの順にしよう。');
  }
  if(loop>=0)return fail(loop,'くり返しが終わる場所に５を入れよう。');
  if(st.repeat&&nLoop<(st.loops||1))return fail(-1,'今回は４と５で囲むくり返しを'+(st.loops||1)+'組使おう。');
  for(let pc=0;pc<seq.length;pc++){
   let [i,r]=seq[pc],k=code[i],label=r?r+'周目　':'';
   if(k==='6'||k==='7'){
    const wall=!canStep(p+front[d],f),mark=f.marks.includes(p);
    const yes=k==='6'?wall:mark;
    const two=code[i+2]==='8';
    const msg=k==='6'?(wall?'前は壁！':'前は空いている。'):(mark?'★の上！':'★はないよ。');
    steps.push(snap(i,label+msg+(yes?'次の動きへ。':two?'「ちがえば」へ。':'次の動きはとばすよ。')));
    pc+=two?3:1;
    if(!yes&&!two)continue;
    i+=yes?1:3;k=code[i];
   }
   let msg=act[k];
   if(k==='1'){
    if(!canStep(p+front[d],f)){
     const why=f.cones.includes(p+front[d])?'コーン':'外わく';
     steps.push(snap(i,label+why+'に当たった！ 進む前の向きを直そう。',true));
     return steps;
    }
    p+=front[d];path.push(p);
    if(balls.includes(p)){balls=balls.filter(b=>b!==p);msg='ボールをキャッチ！'}
   }else d=(d+(k==='2'?3:1))%4;
   steps.push(snap(i,label+msg+'　今の向き '+arrows[d]));
  }
  if(p!==f.goal||balls.length)steps.push(snap(-1,balls.length?'ボールがあと'+balls.length+'個！ 通るマスを見直そう。':'ホームにいないよ。最後の位置を確かめよう。',true));
  return steps;
 }
 const at=p=>'translate('+(p%10*60+30)+' '+(Math.floor(p/10)*60+30)+')';
 const cone='<g stroke="#72341a" stroke-width="2.5" stroke-linejoin="round"><path fill="#ff5a2a" d="M-19 13H-14L-3 -19H3L14 13H19V19H-19Z"/><path fill="white" stroke="none" d="M-7 -5H7L10 4H-10Z"/><path d="M-14 13h28"/></g>';
 const star='<path stroke="#8c5506" stroke-width="2.5" stroke-linejoin="round" fill="#ffe645" d="M0 -23 6 -7 23 -7 9 4 14 20 0 11 -14 20 -9 4 -23 -7 -6 -7Z"/>';
 const plate='<path fill="#fff" stroke="#a96822" stroke-width="4" d="M-21 -20H21V6L0 22 -21 6Z"/><text y="3" font-size="12" fill="#231b1c" text-anchor="middle" font-weight="900">ホーム</text>';
 function draw(f,v){
  const cells=[];
  for(let y=0;y<5;y++)for(let x=0;x<7;x++){
   const i=y*10+x;
   cells.push('<g transform="'+at(i)+'"><rect x="-29" y="-29" width="58" height="58" rx="5" fill="'+(v.path.includes(i)?'#177a89':(x+y)%2?'#10734f':'#14825d')+'"/>'+
    (f.cones.includes(i)?cone:i===f.goal?plate:v.balls.includes(i)?'<g transform="scale(1.65)">'+BallArt+'</g>':f.marks.includes(i)?star:'')+'</g>')
  }
  const coords=v.path.map(p=>[p%10*60+30,Math.floor(p/10)*60+30].join(',')).join(' ');
  const mark=f.marks.includes(v.p)?'<g transform="translate(-17 -16) scale(.53)">'+star+'</g>':'';
  return '<svg class="cf-field" viewBox="0 0 420 300" aria-label="球場。選手は左から'+(v.p%10+1)+'、上から'+(Math.floor(v.p/10)+1)+'マス目。向きは'+['右','下','左','上'][v.d]+'。" role="img">'+cells.join('')+
    (v.path.length>1?'<polyline points="'+coords+'" fill="none" stroke="#a5f8ff" opacity=".72" stroke-width="4" stroke-dasharray="5 6"/>':'')+
    '<g transform="'+at(v.p)+'"><circle r="28" fill="#00284e" opacity=".88"/><g transform="translate(-19 -21) scale(.195)">'+TigerArt('run')+'</g>'+
    '<g transform="rotate('+(v.d*90)+')"><path d="M13 -7H19V-14L32 0 19 14V7H13Z" stroke="#03132a" fill="#ffeb49" stroke-width="2"/></g>'+mark+'</g></svg>';
 }
 function mount(root,{level,fx,finish}){
  const st=stages[level],labels={...act,'4':st.repeat+'回くり返す','5':'ここまで','6':'前が壁なら','7':'★の上なら','8':'ちがえば'};
  const keys='123'+(st.repeat?'45':'')+(st.cond||''),n=st.tests.length;
  let code=st.initial||'',cursor=code.length,test=0,view,timer,events=null,auto=false,dead=false,clear=false,hints=0,miss=0;
  const multi=n>1;
  function reset(t=0){
   clearTimeout(timer);events=null;auto=false;test=t;
   const f=st.tests[test];
   view={p:f.start,d:f.dir,path:[f.start],i:-1,balls:f.balls,msg:''};
  }
  function render(){
   const f=st.tests[test],v=view;
   const palette=[...keys].map(k=>'<span class="cf-token cf-'+k+'"><kbd>'+k+'</kbd>'+labels[k]+'</span>').join('');
   const program=Array.from({length:st.max},(_,i)=>{
    const k=code[i];
    return '<span class="cf-token '+(v.i===i?'cf-now ':'')+(k?'cf-'+k:'cf-empty')+(!events&&cursor===i?' cf-before':'')+(!events&&cursor===st.max&&i===st.max-1?' cf-after':'')+'"><small>'+(i+1)+'</small>'+(labels[k]||'…')+'</span>'
   }).join('');
   const how=st.cond?'コーンと外わくは壁。条件の次の１つが動くよ。':st.repeat?'４と５で囲んだ動きを'+st.repeat+'回実行するよ。':'矢印が正面。向きを変えるだけでは進まないよ。';
   root.innerHTML='<div class="cf-layout"><section class="cf-left"><div class="cf-bar"><b>向き '+arrows[v.d]+'　残り '+v.balls.length+' 球</b>'+
    (multi?'<span><kbd>V</kbd> コース '+(test+1)+' / '+n+'</span>':'<span>球を全部取ってホームへ</span>')+'</div>'+
    draw(f,v)+'<div class="cf-note">'+(multi?'同じ作戦で全コースに挑戦。V で下見。':how)+'</div></section>'+
    '<section class="cf-right"><div class="cf-task">'+st.task+'</div><div class="cf-palette">'+palette+'</div>'+
    '<div class="cf-bar"><b>作戦　'+code.length+' / '+st.max+'</b><span><kbd>H</kbd> '+(hints===1?'答えを見る':'ヒント')+'</span></div>'+
    '<div class="cf-order" aria-label="数字キーで命令を左から順番に入力">'+program+'</div>'+
    '<div class="cf-edit"><kbd>←</kbd><kbd>→</kbd> 入れる位置　<kbd>Backspace</kbd> 消す　<kbd>C</kbd> 全消し</div>'+
    '<div class="cf-msg '+(v.err?'cf-bad':clear?'cf-good':'')+'" role="status">'+v.msg+'</div>'+
    '<div class="cf-controls"><span><kbd>Enter</kbd> '+(auto?'一時停止':events?'続きから':'実行')+'</span><span><kbd>Space</kbd> '+(auto?'一時停止':'１つずつ')+'</span></div></section></div>';
  }
  const wait=(fn,delay)=>{
   clearTimeout(timer);
   timer=setTimeout(()=>{
    if(dead)return;
    if(typeof document!=='undefined'&&(document.hidden||document.querySelector('dialog[open]')))return wait(fn,180);
    fn()
   },delay)
  };
  function complete(){
   clear=true;auto=false;events=null;view.i=-1;view.msg=(multi?'全コース成功！　':'作戦成功！　')+st.learn;fx('hit');render();
   const pen=Math.min(2,(miss>=3?1:0)+(hints>=2?1:0));
   wait(()=>{dead=true;finish({title:'作戦成功！',stars:3-pen,score:Math.max(200,1000-Math.min(8,miss)*55-Math.min(2,hints)*100-(code.length-1)*5),detail:st.learn})},700)
  }
  function tick(){
   if(!events||clear||dead)return;
   if(!events.length){
    if(test+1>=n)return complete();
    test++;const f=st.tests[test];
    events=trace(st,code,test);
    view={p:f.start,d:f.dir,path:[f.start],i:-1,balls:f.balls,msg:'成功！　次のコースも同じ作戦で試そう。'};
    fx('ok');render();
    if(auto)wait(tick,680);
    return
   }
   view=events.shift();
   if(view.err){
    auto=false;events=null;miss++;fx('miss');
    cursor=view.i>=0?Math.min(view.i+1,code.length):code.length;
    render();return
   }
   fx(view.msg.includes('キャッチ')?'ok':'click');render();
   if(auto||!events.length)wait(tick,events.length?390:540);
  }
  function run(full){
   clearTimeout(timer);
   if(auto){auto=false;view.msg='一時停止。Space で１つ進み、Enter で再開。';render();return}
   if(!events){reset();events=trace(st,code,test)}
   auto=full;tick()
  }
  function key(e){
   if(dead||e.altKey||e.metaKey||e.ctrlKey||e.isComposing)return false;
   const k=e.key.toLowerCase();
   if(!keys.includes(k)&&!['enter',' ','arrowleft','arrowright','backspace','delete','c','h',...(multi?['v']:[])].includes(k))return false;
   if(e.repeat||clear)return true;
   if(k==='enter'||k===' '){run(k==='enter');return true}
   const prior=test;
   reset(k==='v'?(prior+1)%n:prior);
   if(k==='v')view.msg='コースを下見中。実行は１番から始まるよ。';
   else if(k==='h'){
    hints++;
    view.msg=hints===1?st.hint:'お手本　'+[...st.solution].join(' ')+'　　C で消して、順に試そう。';
   }else{
    if(k==='arrowleft')cursor=Math.max(0,cursor-1);
    else if(k==='arrowright')cursor=Math.min(code.length,cursor+1);
    else if(k==='backspace'&&cursor>0){code=code.slice(0,cursor-1)+code.slice(cursor);cursor--}
    else if(k==='delete')code=code.slice(0,cursor)+code.slice(cursor+1);
    else if(k==='c'){code='';cursor=0}
    else if(keys.includes(k)){
     if(code.length===st.max)view.msg='作戦がいっぱい！　← → と Backspace で直せるよ。';
     else{code=code.slice(0,cursor)+k+code.slice(cursor);cursor++}
    }
    if(!view.msg)view.msg=code?'数字の順番　'+[...code].join(' ')+'　　Enter で試そう！':'数字キーで作戦を組み立てよう。';
   }
   fx('click');render();return true
  }
  reset();
  view.msg=st.initial?'まずは Enter で今の作戦を試してみよう。':multi?'コーンと外わくは壁。条件で次の１つの動きを選ぶよ。':'数字キーで左から順に命令を入れよう。';
  render();
  return {key,destroy(){dead=true;clearTimeout(timer);events=null}}
 }
 window.CodeField={levels:stages.map(({name,desc})=>({name,desc})),mount};
})();
