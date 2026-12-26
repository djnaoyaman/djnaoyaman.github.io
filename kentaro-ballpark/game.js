'use strict';
(()=>{
const $=sel=>document.querySelector(sel), game=$('#game'), modal=$('#modal'), hud=$('#hud');
const cover='<img src="title.png" alt="賢太郎のタイピング甲子園" draggable="false">';
// A narrow window or a touch screen alone does not make a PC a phone.
function handheld({userAgent='',userAgentData,platform='',maxTouchPoints=0}){
 const os=userAgentData?.platform||platform;
 if(userAgentData?.mobile || /android|ipados|^ios$|iphone|ipod|ipad|harmonyos|windows phone/i.test(os))return true;
 if(/android|iphone|ipad|ipod|mobile|tablet|kindle|silk\/|webos|iemobile|opera mini|harmonyos|playbook|blackberry|bb10|smart-tv|smarttv|tizen|nintendo|playstation|xbox/i.test(userAgent))return true;
 if(maxTouchPoints>1&&/mac/i.test(os+' '+userAgent)&&!/windows|cros/i.test(userAgent))return true;
 // Some Android browsers requesting a desktop site report Linux x86_64.
 if(maxTouchPoints>1&&/linux/i.test(os)&&!/cros|windows/i.test(userAgent)&&matchMedia('(pointer: coarse) and (hover: none)').matches&&!matchMedia('(any-pointer: fine)').matches)return true;
 return false;
}
if(handheld(navigator)){
 hud.hidden=true;
 game.innerHTML=`<section class="pc-notice"><article><h1>${cover}</h1><div class="pc-message">${Art('pc')}<h2>パソコン専用のゲームです</h2><p>けんたろう、出番だ！<br>パソコンで開いて、キーボードで<br>ホームランを打とう！</p></div></article></section>`;
 return;
}
const modes=[
 {icon:'bat',name:'タイピング',sub:'打撃でホームラン！',color:'',items:Batting.courses},
 {icon:'glove',name:'キー操作',sub:'守備と編集・全48面',color:'blue',items:Academy.lessons(1)},
 {icon:'pc',name:'プログラミング',sub:'作戦を組もう・全48面',color:'red',items:Academy.lessons(2)}
];
const prizes=[['cap','ルーキーの帽子',0],['ball','初ヒットの球',1],['glove','鉄壁のグラブ',3],['bat','黄金バット',5],['tiger','虎の四番打者',8],['cup','優勝カップ',12]];
const key='kentaro.baseball.v1';
const state={xp:0,tickets:0,plays:0,items:[0],avatar:0,audio:true,mode:'roma',length:9,records:{},weak:{},music:true,musicVolume:75,soundRevision:2,script:'hiragana'};
let local=true;
try{
 const saved=JSON.parse(localStorage.getItem(key)||'{}');
 Object.assign(state,saved);
 if(saved.soundRevision!==2)state.music=saved.audio!==false;
 state.soundRevision=2;
}catch{local=false}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{local=false}}
let section='home',i=0,level=0,engine=null,toastId,recordTab=0,recordMode=state.mode;
function toast(s){clearTimeout(toastId);$('#toast').textContent=s;toastId=setTimeout(()=>$('#toast').textContent='',2300)}
const songs={home:'プレイボール！',bat:'虎の打席',field:'まかせろ、守備陣！',code:'作戦タイム',win:'スタンドの大歓声'};
let ctx,bgm,meter,samples,meterTimer,currentSong='',muted=false;
let quizSong='home',quiz;
const scene=()=>section==='quiz'?quizSong:section==='result'?'win':section==='play'?['bat','field','code'][i]:'home';
function announce(){
 const label=$('#bgm-label'),meterText=$('#song-title');
 const status=!state.music?'BGM オフ':currentSong?'BGM　'+songs[currentSong]:'最初のキー操作で音楽スタート';
 if(label&&label.textContent!==status)label.textContent=status;
 if(meterText)meterText.textContent=currentSong?'再生中　'+songs[currentSong]:'BGM は停止中';
}
function paintMeter(){
 const view=$('#sound-meter');
 if(!view)return;
 let peak=0;
 if(meter&&currentSong&&ctx.state==='running'){
   meter.getByteTimeDomainData(samples);
   for(const v of samples)peak=Math.max(peak,Math.abs(v-128))
 }
 const level=Math.min(100,Math.round(100*Math.sqrt(peak/22)));
 view.style.setProperty('--music-level',level+'%');
 view.classList.toggle('audible',peak>0);
}
function syncSound(){
 const song=state.music&&!document.hidden&&!muted&&bgm&&ctx.state==='running'?scene():'';
 if(song!==currentSong){
   currentSong=song;
   if(song){
     bgm.setVolume(state.musicVolume/100);bgm.play(song);
     if(!meterTimer)meterTimer=setInterval(paintMeter,105)
   }else{
     bgm?.stop();clearInterval(meterTimer);meterTimer=null;paintMeter()
   }
 }
 announce()
}
function unlock(){
 if((!state.audio&&!state.music)||document.hidden)return;
 try{
   if(!ctx){
     ctx=new (window.AudioContext||window.webkitAudioContext)();
     meter=ctx.createAnalyser();meter.fftSize=1024;meter.connect(ctx.destination);
     samples=new Uint8Array(meter.fftSize);
     bgm=window.createBallparkMusic(ctx,meter);
     ctx.onstatechange=syncSound;
   }
   if(ctx.state!=='running'){
     ctx.resume().then(syncSound).catch(()=>toast('もう一度キーを押すと音が出るよ'));
   }else if(!currentSong&&state.music)syncSound()
 }catch{ toast('音を出すにはブラウザのサウンド設定を確認してね') }
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ctx)unlock();syncSound()});
window.addEventListener('pagehide',()=>{muted=true;syncSound()});
window.addEventListener('pageshow',()=>{muted=false;if(ctx)unlock();syncSound()});
function tone(n,d,t,g=.035,type='square'){
 if(!state.audio||!ctx||document.hidden)return;
 const osc=ctx.createOscillator(),env=ctx.createGain(),when=ctx.currentTime+t;
 osc.type=type;osc.frequency.value=440*2**((n-69)/12);osc.connect(env);env.connect(ctx.destination);
 env.gain.setValueAtTime(.0001,when);env.gain.exponentialRampToValueAtTime(g,when+.005);env.gain.exponentialRampToValueAtTime(.0001,when+d);osc.start(when);osc.stop(when+d+.01)
}
function fx(kind){
 if(!state.audio)return;
 const notes={ok:[79],miss:[48,44],hit:[55,67,74,79],click:[72,76],win:[60,64,67,72,0,67,72,76],hr:[60,67,72,76,79,84]}[kind]||[67];
 notes.forEach((n,j)=>{if(n)tone(n,kind==='ok'?.08:.19,j*(kind==='win'?.1:.061),kind==='ok'?.021:.032,kind==='miss'?'triangle':'square')})
}
document.addEventListener('pointerdown',unlock);document.addEventListener('keydown',unlock);
const fmt=n=>String(n).padStart(2,'0');
function header(){
 hud.innerHTML=`<div class="hud-in"><button class="identity" data-a="profile" aria-label="けんたろうの選手データ">${Art(prizes[state.avatar][0])}<strong>けんたろう</strong><span class="level-pair"><b class="lv">Lv. ${1+Math.floor(state.xp/100)}</b><span class="track" title="${state.xp%100} / 100 XP"><i style="width:${state.xp%100}%"></i></span></span></button>
 <nav class="navs" aria-label="メニュー"><button class="hud-btn ticket" data-a="prizes" aria-label="チケット ${state.tickets}枚　景品と交換">${Art('ticket')}${state.tickets}</button>
 <button class="hud-btn" data-a="record" aria-label="記録帳">${Art('cup')}<span>記録帳</span></button>
 <button class="hud-btn sound-open" data-a="sound" aria-label="音の設定" title="音楽と効果音の設定">${Art(state.audio||state.music?'speaker':'silent')}<span class="sound-name">BGM</span><i id="sound-meter" aria-hidden="true"></i></button>
 <button class="hud-btn only" data-a="help" aria-label="遊び方" title="遊び方">${Art('help')}</button></nav></div>`
}
function cleanup(){
 if(engine){engine.destroy();engine=null}
 if(modal.open)modal.close();
 window.scrollTo(0,0);game.focus({preventScroll:true});
}
const stars=n=>`<span class="stars" aria-label="星${n}個">${[0,1,2].map(j=>'<span class="'+(j<n?'':'off')+'">'+Art('star')+'</span>').join('')}</span>`;
const school=Academy.create(state,modes,stars);
let chapter=0,recChapter=0,knock=null;
function quizInfo(){
 quiz??=QuizLeague.create({state,save,header,home,game,show,fx,popup,song(t){quizSong=t;syncSound()}});
 return quiz
}
function openQuiz(which){
 cleanup();section='quiz';quizInfo().lobby(which)
}
function home(){
 cleanup();section='home';knock=null;
 game.innerHTML=`<div class="home"><h1 class="art">${cover}${[[12,25],[36,42],[43,71],[69,11],[83,75],[6,63],[61,43],[55,81]].map(([x,y],j)=>`<i class="spark" style="left:${x}%;top:${y}%;--delay:${j*.47}s"></i>`).join('')}</h1>
 <section class="deck"><h2>モードをえらぼう！</h2><div class="options">${modes.map((m,j)=>`<button class="mode ${m.color}" data-a="mode" data-n="${j}">${Art(m.icon)}<span class="mode-copy"><b>${m.name}</b><small>${m.sub}</small></span></button>`).join('')}
 <button class="mode plum" data-a="league">${Art('tiger')}<span class="mode-copy"><b>球団対決</b><small>阪神で日本一へ！</small></span></button>
 <button class="mode mint" data-a="practice">${Art('cup')}<span class="mode-copy"><b>学習クイズ</b><small>漢字・地図・国旗</small></span></button>
 </div>
 <div class="keytip"><span>PC専用</span><kbd>←</kbd><kbd>→</kbd>えらぶ <kbd>Enter</kbd>決定<small id="bgm-label"></small></div></section></div>`
 syncSound()
}
function show(content,cls=''){
 game.innerHTML=`<div class="stage"><section class="box ${cls}">${content}</section></div>`
}
function headline(name,back,target,tag=''){
 return `<div class="top"><h1>${Art(modes[i].icon)}${tag?'<em>'+tag+'</em>':''}${name}</h1><button class="back" data-a="${target}">${back}</button></div>`
}
function options(name,entries,value){
 return '<div class="choices">'+entries.map(([k,label])=>`<button class="opt" data-a="${name}" data-v="${k}" aria-pressed="${k===value}">${label}</button>`).join('')+'</div>'
}
const recordKey=(m,l,kind=state.mode)=>m+'-'+l+(m===0?'-'+kind:'');
function levels(idx,unit){
 cleanup();section='levels';i=idx;syncSound();let m=modes[i];knock=null;
 if(i>0){
  chapter=unit??school.preferred(i);
  show(school.menu(i,chapter),'ac-map ac-m'+i);
  return
 }
 const n=Object.keys(state.weak).length;
 const top=`<div class="duo setup"><div>打ち方${options('type',[['roma','ローマ字'],['kana','JISかな']],state.mode)}</div><div>表示する文字${options('script',[['hiragana','ひらがな'],['katakana','カタカナ']],state.script)}</div><div>球数${options('length',[[3,'練習 3球'],[9,'試合 9球']],state.length)}</div></div>`;
 const note=(state.length===3?'練習は時間を気にせず3球。記録帳に残るのは9球の試合だよ。':'相手の雷チームは7点。9球で逆転しよう！ ミスなしなら二塁打。3球連続でミスなしならホームラン！')+(state.mode==='kana'?'　日本語入力はオフ。JIS配列のかなの位置を使うよ。':'　日本語入力はオフにしよう。');
 show(headline(m.name,'タイトルへ','home')+top+'<div class="levels">'+m.items.map((x,j)=>`<button class="level" data-a="start" data-n="${j}"><span class="level-num">${fmt(j+1)}</span><span><b>${x.name}</b><small>${x.desc}</small></span>${stars(state.records[recordKey(i,j)]?.stars||0)}</button>`).join('')+`<button class="level" data-a="start" data-n="5" ${n?'':'disabled'}>${Art('ball')}<span><b>もう一度、特打ち</b><small>${n?'ミスした '+n+' 語を復習':'ミスしたことばがここに集まるよ'}</small></span></button>`+'</div><p class="note">'+note+'</p>');
}
function knockOff(){
 const route=school.draw(i);
 if(route.length!==3)return;
 knock={route,at:0,best:[]};
 start(route[0])
}
function start(j){
 cleanup();section='play';level=j;syncSound();
 if(i>0)chapter=Math.floor(j/8);
 const review=i===0&&level===5;
 if(review&&!Object.keys(state.weak).length)return levels(0);
 const item=review?{name:'もう一度、特打ち',words:Object.entries(state.weak)}:modes[i].items[level];
 const tag=i===0?(review?'復習':state.length===3?'練習':'試合'):(knock?'３本ノック '+(knock.at+1)+'/3　':'第'+(chapter+1)+'章　')+fmt(j+1);
 show(headline(item.name,'もどる','leave',tag)+'<div id="arena"></div>',i?'play ac-game ac-m'+i:'play');
 const opts={level:j,mode:state.mode,script:state.script,item,length:review?Math.min(9,item.words.length):state.length,fx,finish};
 engine=i?Academy.mount(i,$('#arena'),opts):Plate.mount($('#arena'),opts);
}
function finish(r){
 const review=i===0&&level===5,practice=i===0&&(state.length===3||review);
 const name=review?'特打ち':modes[i].items[level].name;
 const id=recordKey(i,level),old=state.records[id],better=!practice&&(!old||r.score>old.score);
 if(!practice)state.records[id]={stars:Math.max(old?.stars||0,r.stars),score:Math.max(old?.score||0,r.score),speed:Math.max(old?.speed||0,r.speed||0)};
 if(i===0)for(const [word,kana,miss] of r.words){if(!miss)delete state.weak[word];else state.weak[word]=kana}
 const newChapter=i>0&&!old&&school.done(i,chapter)===8;
 const complete=newChapter&&school.done(i)===48;
 const drill=!!knock&&i>0;
 if(drill)knock.best[knock.at]=Math.max(knock.best[knock.at]||0,r.stars);
 const xp=practice?10:10+10*r.stars,bonus=practice?0:1+Number(r.stars===3)+(newChapter?3:0);
 const badge=newChapter?Academy.topics[i][chapter][3]:'';
 const coach=i===0?'':drill?'<p class="ac-congrats">'+(knock.at===2?'３本ノック完走！　星 '+knock.best.reduce((a,b)=>a+b,0)+' / 9':'おさらい　'+(knock.at+1)+' / 3 本目クリア！')+'</p>':newChapter?
  '<p class="ac-congrats">'+Art('cup')+'「'+badge+'」の称号を獲得！　チケット３枚ボーナス</p>':
  '<p class="ac-focus">第'+(chapter+1)+'章　'+Academy.topics[i][chapter][0]+'　'+school.done(i,chapter)+' / 8 クリア</p>';
 
 const up=state.xp%100+xp>=100;
 state.xp+=xp;state.tickets+=bonus;state.plays++;save();
 cleanup();section='result';header();syncSound();fx('win');
 const more=drill?knock.at<2:level+1<modes[i].items.length;
 const label=drill?'次の１本':i===0?'次のコース':level%8===7?'第'+(chapter+2)+'章へ':'次のステージ';
 const stats=i===0?`<span><b>${r.runs}点</b>得点</span><span><b>${r.accuracy}%</b>正確さ</span><span><b>${r.speed}</b>打／分</span><span><b>${r.homer}</b>本塁打</span>`:`<span><b>${r.score}</b>スコア</span><span><b>${state.records[id].score}</b>自己ベスト</span>`;
 show(`<h2>${name}　${better&&old?'自己ベスト更新！':practice?'練習終了':i===0?'試合終了':'クリア！'}</h2><h1>${i===0?r.title:complete?'全48ステージ制覇！':newChapter?'第'+(chapter+1)+'章クリア！':r.stars===3?'パーフェクト！':'ナイスプレー！'}</h1>${stars(r.stars)}<p>${r.detail}</p>${coach}<div class="stats">${stats}</div>
 <div class="gain">${up?'レベルアップ！　':''}＋${xp} XP ${bonus?'　'+Art('ticket')+' ＋'+bonus+' 枚':''}</div>
 <div class="actions">${more?`<button class="btn gold" data-a="${drill?'knext':'start'}" data-n="${level+1}">${label}</button>`:''}
 ${drill&&!more?'<button class="btn gold" data-a="knock">新しい３本</button>':''}
 ${!review||Object.keys(state.weak).length?`<button class="btn ${more||drill?'':'gold'}" data-a="start" data-n="${level}">もう一度</button>`:''}
 <button class="btn" data-a="levels">一覧へ</button><button class="btn" data-a="home">タイトルへ</button></div>
 ${i===0&&Object.keys(state.weak).length&&!review?'<button class="btn" data-a="start" data-n="5">ミスしたことばを練習</button>':''}
 <p class="note">${!local?'この端末では記録が保存できません。':practice?'練習では経験値がたまるよ。試合に出てチケットを手に入れよう！':'チケットを集めると、画面上のアイコンを着せ替えられるよ。'}</p>`,'result');
}
function popup(title,html){
 modal.innerHTML=`<div class="box"><h2 class="dlg-head" id="dialog-title">${title}<button class="hud-btn only" aria-label="とじる" data-a="close">×</button></h2>${html}</div>`;
 if(!modal.open)modal.showModal()
}
function prizesView(){
 popup('チケット交換所',`<p>持っているチケットは <b class="accent">${state.tickets}枚</b>。クリアで1枚、星3つなら2枚もらえるよ。</p><div class="bag">${prizes.map(([pic,name,cost],idx)=>{
 const have=state.items.includes(idx);
 return `<button class="prize ${state.avatar===idx?'selected':have?'':'lock'}" data-a="equip" data-n="${idx}" ${!have&&state.tickets<cost?'disabled':''}>${Art(pic)}${name}<small>${state.avatar===idx?'使っているよ':have?'アイコンにする':cost+'枚で交換'}</small></button>`
 }).join('')}</div>`)
}
function profile(){
 popup('けんたろうの選手データ',`<h3>レベル ${Math.floor(state.xp/100)+1}　次まであと ${100-state.xp%100} XP</h3><p>合計 ${state.xp} XP　遊んだ回数 ${state.plays} 回</p>${modes.map((m,j)=>{
 const count=m.items.filter((_,k)=>state.records[recordKey(j,k,'roma')]||state.records[recordKey(j,k,'kana')]).length;
 return `<div class="record-line">${Art(m.icon)}<span>${m.name}</span><b>${count} / ${m.items.length} クリア</b></div>`
 }).join('')}${quizInfo().summary()}<h3>章をクリアして集める称号</h3>${school.honors()}<p class="note">学習クイズでも経験値がたまるよ。100 XPごとにレベルアップ！</p><button class="row-btn" data-a="prizes">アイコンを着せ替える</button>`)
}
function records(){
 const m=modes[recordTab];
 const tabs=options('tab',[[0,'打撃'],[1,'キー操作'],[2,'作戦'],[3,'球団対決']],recordTab);
 if(recordTab===1||recordTab===2)return popup('記録帳',tabs+school.records(recordTab,recChapter));
 if(recordTab===3)return popup('記録帳',tabs+quizInfo().record());
 popup('記録帳',tabs+(recordTab===0?'<br>'+options('rtype',[['roma','ローマ字'],['kana','JISかな']],recordMode):'')+m.items.map((x,j)=>{
 const best=state.records[recordKey(recordTab,j,recordMode)];
 return `<div class="record-line"><span>${x.name}</span><span>${best?'<b>'+best.score+'</b>'+(recordTab===0?'点 <small>'+best.speed+'打/分</small>':''):'—'}</span>${stars(best?.stars||0)}</div>`
 }).join('')+`<p class="note">${recordTab===0?'9球の試合の最高得点、最高の速さ、星の最高数を別々に記録。速さは正しく打ったキーの数を1分あたりに直したものだよ。':'最高スコアと星の最高数を記録。'}${local?'このブラウザだけに保存されるよ。':'このブラウザでは保存できません。'}</p>`)
}
function settings(){
 const enabled=[[true,'オン'],[false,'オフ']];
 popup('音の設定','<p id="song-title" class="turq"></p><h3>応援曲（BGM）</h3>'+options('music',enabled,state.music)+
 '<label class="volume-line" for="music-volume">音楽の大きさ <output id="sound-amount">'+state.musicVolume+'%</output></label>'+
 '<input type="range" id="music-volume" min="5" max="100" step="5" value="'+state.musicVolume+'">'+
 '<h3>効果音</h3>'+options('audio',enabled,state.audio)+'<p class="note">打撃、守備、作戦で曲が変わるよ。音楽と効果音は別々に選べます。Esc でゲームにもどろう。</p>');
 announce();
}
modal.addEventListener('input',e=>{
 if(e.target.id!=='music-volume')return;
 state.musicVolume=Number(e.target.value);
 $('#sound-amount').textContent=state.musicVolume+'%';
 bgm?.setVolume(state.musicVolume/100);
 save()
});
function help(){
 let memo='';
 if(i>0&&['play','levels','result'].includes(section)){
  const [title,,skill]=Academy.topics[i][chapter];
  const hint=i===1?(chapter===0?'黄色く光るキーを確かめて、手元のキーボードで操作してみよう。':'「使う操作」にチェックをつけて見本と同じにしたら Enter。困ったら / でヒントを見よう。Shift ＋ Enter で今の仕事を最初からやり直せるよ。'):
   (chapter===0?'数字で命令を入れて Enter。困ったら H でヒントを見よう。':
   '数字で命令を入れたら Enter で実行。Space で１つずつ動かそう。H でヒント、もう一度 H でお手本が見られるよ。'+
   (chapter<4?'← → で入れる位置を選び、Backspace で１つ消すよ。C で全部消せるよ。'+(chapter===3?'V で別のコースも見てみよう。':''):'↑ ↓ で行を選び、Shift ＋ ↑ ↓ で命令を入れかえよう。実行中に R を押すと止めて直せるよ。'));
  memo='<h3>第'+(chapter+1)+'章　'+title+'</h3><p><b>めあて　'+skill+'</b><br>'+hint+'</p>';
 }
 popup('遊び方',`${memo}<p>パソコン専用だよ。画面のキーはお手本。手元のキーボードを使ってね。</p>
 <h3>球団対決で日本一をめざそう</h3><p>阪神の選手になって、11球団とクイズで対決。相手を矢印で選び、Enter で試合開始。「打撃ミックス」では3・6・9回がタイピングの打席に変わるよ。打ち方はタイピングと共通。3回ミスすると三振。1回に1問、正解で1点、3問連続正解ごとに2点。9回で同点なら、延長の1問で正解したら勝ち、まちがえたら負け。11球団すべてに勝つと巨人との決勝だよ。</p>
 <h3>学習クイズで特訓</h3><p>数字の 1 〜 4 で答え、Enter で次へ。漢字は「読みを打つ」も選べるよ。地図は北が上で、縮尺は一つずつちがうよ。国旗は最初の24か国と発展の48か国。まちがえた問題は「まちがい直し」で練習しよう。</p>
 <h3>タイピングで打とう</h3><p>「打ち方」と「表示する文字」を選ぼう。どちらの打ち方でも、ひらがなかカタカナで表示されるよ。黄色のキーが次に押す場所だよ。1語で1打席。正しく打てば二塁打、ミスしても最後まで打つとヒット。ミスなしで3打席続けるたびにホームラン！ 9球で8点以上取ると、雷チームに勝てるよ。</p>
 <p>日本語入力はオフにしてね。「し」は shi でも si でもOK。最後の「ん」は nn または n のあと Enter。JISかなでは「が」は「か」「゛」の2回、小さい文字は Shift を押しながら打つよ。</p>
 <h3>キー操作で球場を動かそう</h3><p>はじめは矢印で走り、スペースでキャッチ。文字の修正、コピーや切り取り、表への入力、ファイル整理へ進むよ。すべてゲーム内の練習用で、PCのファイルやコピーした内容は変わらないよ。Windows で Insert キーがあれば、Ctrl ＋ Insert でコピー、Shift ＋ Insert で貼り付けもできるよ。</p>
 <h3>プログラミングで作戦を組もう</h3><p>数字キーで命令を並べて Enter で実行。第１章は次の塁にボールがあれば「すべる」、なければ「走る」。そのあとは道順を考えたり、得点を計算するプログラムを作ったりするよ。</p><h3>６章の歩き方</h3><p>１〜６の数字で章を選ぼう。矢印でステージを選び、Enter で決定。そのまま Enter ならおすすめから。８面クリアで称号とボーナスを入手！３面以上クリアしたら、一覧で R を押して「おさらい３本ノック」にも挑戦できるよ。</p>
 <h3>記録とチケット</h3><p>3球の練習と特打ちでは経験値がもらえるよ。試合やステージをクリアすると、チケットを集めてアイコンと交換できるよ。</p>
 <p class="note">Esc でもどる。メニューは矢印キーで選び、Enter で決定。設定を選ぶときは Tab で移動。記録はこのブラウザだけに保存されます。阪神を応援する個人制作の非公式ゲームです。</p><p class="note">地図　国土地理院「地球地図日本」を加工（一部の島を省略）<br>国旗　flag-icons © Panayiotis Lipiridis（MIT）<br>出題範囲の参考　文部科学省「小学校学習指導要領」</p>
 ${location.protocol==='https:'||location.protocol==='http:'?'<button class="row-btn" data-a="offline">オフライン版をPCに保存</button>':''}<button class="row-btn" data-a="close">とじる</button>`)
}
async function offline(button){
 button.disabled=true;button.textContent='準備中…';
 try{
 const get=async url=>{let r=await fetch(url);if(!r.ok)throw Error('read');return r};
 const image=async url=>{const b=await (await get(url)).blob();return new Promise((resolve,reject)=>{const f=new FileReader();f.onload=()=>resolve(f.result);f.onerror=reject;f.readAsDataURL(b)})};
 const [src,title,park]=await Promise.all([get('index.html').then(x=>x.text()),image('title.png'),image('stadium.png')]);
 const doc=new DOMParser().parseFromString(src,'text/html');
 doc.querySelector('link[rel=preload]').remove();
 await Promise.all([...doc.querySelectorAll('link[rel=stylesheet],script[src]')].map(async el=>{
 let isCSS=el.tagName==='LINK',text=await (await get(el.getAttribute(isCSS?'href':'src'))).text();
 let repl=doc.createElement(isCSS?'style':'script');repl.textContent=isCSS?text.replaceAll('stadium.png',park):text.replace('src="title.png"','src="'+title+'"');el.replaceWith(repl)
 }));
 const url=URL.createObjectURL(new Blob(['<!doctype html>',doc.documentElement.outerHTML],{type:'text/html;charset=utf-8'}));
 let a=document.createElement('a');a.href=url;a.download='kentaro-baseball.html';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);button.textContent='もう一度保存する'
 }catch{button.textContent='通信を確認して、もう一度保存'}finally{button.disabled=false}
}
function close(){modal.close();if(section==='play')game.focus({preventScroll:true})}
function leave(){
 if(section==='play')popup('練習を中断する？','<p>この挑戦の途中経過は残らないよ。</p><div class="actions"><button class="btn gold" data-a="close">続ける</button><button class="btn" data-a="levels">一覧にもどる</button></div>');
 else if(section==='result')levels(i,chapter);else if(section==='levels')home()
}
document.addEventListener('click',e=>{
 const quizButton=e.target.closest('[data-q]');
 if(quizButton&&section==='quiz'&&!modal.open){if(!quizButton.disabled)quiz.click(quizButton.dataset.q,quizButton.dataset.v);return}
 const el=e.target.closest('[data-a]');if(!el||el.disabled)return;
 const {a,v}=el.dataset,n=Number(el.dataset.n);
 if(e.detail)el.blur();
 if(!['audio','music'].includes(a))fx('click');
 switch(a){
 case 'league':case 'practice':openQuiz(a);break;
 case 'quizreturn':close();quiz.returnTo();break;
 case 'mode':levels(n);break;
 case 'knock':knockOff();break;
 case 'knext':if(knock&&knock.at<2)start(knock.route[++knock.at]);break;
 case 'chapter':levels(i,n);break;
 case 'recchapter':recChapter=n;records();break;
 case 'levels':levels(i,chapter);break;
 case 'leave':leave();break;
 case 'home':home();break;
 case 'start':start(n);break;
 case 'script':state.script=v;save();levels(0);break;
 case 'type':state.mode=v;save();levels(0);break;
 case 'length':state.length=Number(v);save();levels(0);break;
 case 'close':close();break;
 case 'profile':profile();break;
 case 'prizes':prizesView();break;
 case 'equip':
 if(!state.items.includes(n)){if(state.tickets<prizes[n][2])return;state.tickets-=prizes[n][2];state.items.push(n);fx('win')}
 state.avatar=n;save();header();prizesView();break;
 case 'help':help();break;
 case 'sound':settings();break;
 case 'audio':case 'music':
 state[a]=v==='true';unlock();syncSound();if(a==='audio')fx('click');save();header();settings();
 modal.querySelector('[data-a="'+a+'"][aria-pressed="true"]').focus({preventScroll:true});break;
 case 'record':recordTab=section==='quiz'?3:section==='home'?0:i;recordMode=state.mode;recChapter=section==='home'||i===0?0:chapter;records();break;
 case 'tab':recordTab=Number(v);recChapter=recordTab===i&&section!=='home'?chapter:0;records();break;
 case 'rtype':recordMode=v;records();break;
 case 'offline':offline(el);break;
 }
});
modal.addEventListener('click',e=>{if(e.target===modal)close()});
document.addEventListener('keydown',e=>{
 if(modal.open)return;
 if(section==='quiz'){if(quiz.key(e))e.preventDefault();return}
 if(section==='home'&&e.key===' '&&!e.target.closest?.('button')){e.preventDefault();return}
 if(e.key==='Escape'){e.preventDefault();if(!e.repeat)leave();return}
 const isButton=e.target.closest?.('button[data-a]');
 if(section==='play'){
 if(isButton){
   if(['Enter',' ','Tab'].includes(e.key))return;
   game.focus({preventScroll:true});
 }
 if(engine?.key(e))e.preventDefault();return
 }
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(i>0&&section==='levels'){
   const pages=['PageUp','PageDown'];
   const number=/^[1-6]$/.test(e.key);
   if(number||pages.includes(e.key)){
    e.preventDefault();if(!e.repeat){levels(i,number?Number(e.key)-1:(chapter+(e.key==='PageDown'?1:5))%6);fx('click')}return
   }
   if(!isButton&&e.key==='Enter'){e.preventDefault();if(!e.repeat)start(school.proposal(i,chapter));return}
   if(isButton?.matches('.ac-unit')&&['ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault();const n=+isButton.dataset.n;
    game.querySelectorAll('.ac-unit')[(n+(e.key==='ArrowUp'?5:1))%6].focus();return
   }
   if(e.key.toLowerCase()==='r'&&school.done(i)>=3){e.preventDefault();if(!e.repeat)knockOff();return}
 }
 const list=[...game.querySelectorAll(section==='home'?'.mode':section==='levels'?'.level:not(:disabled)':'.actions .btn')];
 const idx=list.indexOf(document.activeElement);
 if(e.key==='Enter'){
 if(e.repeat){e.preventDefault();return}
 if(!isButton&&list.length){e.preventDefault();list[0].click()}
 }else if(e.key.startsWith('Arrow')&&list.length){
 e.preventDefault();
 if(isButton?.classList.contains('opt')){
   const group=[...isButton.parentElement.querySelectorAll('.opt')];
   group[(group.indexOf(isButton)+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+group.length)%group.length].focus();return
 }
 let d=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1;
 if(idx>=0&&section==='levels'&&!matchMedia('(max-width:760px)').matches&&['ArrowUp','ArrowDown'].includes(e.key))d*=2;
 list[idx<0?(d>0?0:list.length-1):(idx+d+list.length)%list.length].focus();fx('ok')
 }
});
header();home();if(!local)toast('このブラウザでは記録が保存できません。')
})();
