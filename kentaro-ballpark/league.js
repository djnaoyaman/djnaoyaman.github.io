'use strict';
window.QuizLeague=(()=>{
 const cards=[
 // Club, shorthand, colour, title, feature, scenario, opponent by inning, question rotation.
 ['巨人','巨','#ff8839','伝統の一戦','総合力','初めての一軍。相手は巨人だ。満員の甲子園で、賢太郎の名前がコールされた。','200010010','k4 shape 算数 f1 体育 理科 国語 city k5'],
 ['広島','広','#ff575d','赤いスタンド','漢字','真っ赤な外野席から、地鳴りのような応援がわく。とどいた手紙の漢字を読んで、声援を力に変えよう。','001010110','k4 k5 国語 k4 k5 k4 国語 k5 k5'],
 ['中日','中','#63acff','消えた１点','算数','電光掲示板の数字が一つ消えた。スコア係のメモと自分の計算だけがたよりだ。','001020010','算数 k4 算数 算数 体育 算数 算数 k5 算数'],
 ['ヤクルト','ヤ','#a7ef57','神宮の夕立','理科','西の空に黒い雲。ぽつり、ぽつりと雨が来た。雲の動きと風を読んで、打球を運ぼう。','000103000','理科 理科 k4 社会 理科 理科 算数 理科 理科'],
 ['DeNA','横','#4bdbff','港の旗しるし','国旗','横浜の港に、世界中から船が集まった。風になびく旗が、今日のサインだ。','211000010','f1 r1 f1 英語 r1 f1 英語 f1 r1'],
 ['日本ハム','北','#82dcf6','北の大遠征','日本地図','北海道へ向かう飛行機の窓に、見覚えのある海岸線。あれは何県だろう。地図帳を開いていざ勝負。','020000210','shape outline city shape outline 社会 shape outline city'],
 ['楽天','楽','#ff799f','田んぼの中の白球','社会','仙台へ向かう列車から、金色の田んぼが見えた。試合前のおにぎりは、どこから来たのかな。','101020100','社会 shape 社会 社会 city 社会 理科 社会 社会'],
 ['西武','西','#74a1ff','作戦は言葉の中に','国語','ベンチの監督から短い伝言が来た。一言で作戦が変わる。言葉の意味をよく考えて打とう。','000002030','国語 k5 国語 k4 国語 国語 k5 国語 k5'],
 ['ロッテ','千','#c0cfe9','海風を切って','体育・理科','海からの強い風。平凡なフライがぐんぐん流される。風と体の使い方、二つの知識が勝負を決める。','200110011','体育 理科 体育 理科 体育 理科 体育 理科 体育'],
 ['オリックス','オ','#e6c46d','関西の陣','地理・算数','大阪から応援に来た小さな男の子と約束した。「ホームランを打ったら、あの席まで飛ばすよ」','010210101','city 算数 shape outline 算数 city 算数 shape 算数'],
 ['ソフトバンク','福','#ffcd4e','福岡の大砲','英語・国旗','海をこえて来た仲間と組む最後の遠征。英語のサインと国旗をたよりに強打者たちに追いつこう。','201000210','英語 f1 英語 r1 英語 f1 英語 r1 英語'],
 ['巨人','巨','#ff9636','決勝・最後の一球','全教科','巨人と再び向き合う甲子園。今度は優勝をかけた巨人戦だ。十一の試合で集めた力を、今日の九回にぶつけよう。','101011102','k5 shape 算数 理科 国語 r1 社会 英語 体育']
 ].map(([name,mark,color,title,topic,story,s,keys],id)=>({id,name,mark,color,title,topic,story,runs:[...s].map(Number),total:[...s].reduce((a,b)=>a+Number(b),0),plan:keys.split(' ')}));
 function create({state,save,header,home,game,show,fx,song,popup,options,local}){
  const bank=QuizBank.build(),shuffle=QuizBank.shuffle,esc=QuizBank.escape;
  const rec=state.quiz={seen:{},miss:{},right:{},teams:{},season:[],cups:0,count:0,hits:0,size:5,direct:false,advanced:false,...(state.quiz||{})};
  const ends=['初めての白星。ヒーローインタビューで、賢太郎はスタンドに帽子をふった。','読み上げた手紙の最後には「お前のファンより」。広島の友達の字だ。','スコア係と答え合わせ。消えた１点は、賢太郎の足でかせいだものだった。','雨がやんだ。神宮の空に、打球のような大きなにじがかかった。','港を出る船が汽笛を鳴らした。賢太郎も黄色いタオルで返事をした。','帰りの飛行機。窓の下の海岸線を、今度は指でなぞれた。','おにぎりをもう一つ。田んぼを守る人たちに、今日の勝利をプレゼント。','「信じてた」。監督の伝言は、たったの四文字だった。','海風に押された白球が、最後はグラブの真ん中にすぽんと入った。','試合後、あの席にサインボールを届けた。今度は一緒に野球をしよう。','仲間と声をそろえて「Good game!」。グラウンドを一周してファンに手をふった。'];
  const battingWords=Batting.courses.flatMap(c=>c.words);
  const isHit=()=>current?.kind==='swing';
  let screen='',tab='',choice=0,match,deck,index,score,streak,current,answer,extra,bat,strikes,pitch,selected,plan,book,history,good,latest=[],finalized=false;
  const $=s=>game.querySelector(s);
  const btn=(id,label,cls='btn',v='',extra='')=>'<button class="'+cls+'" data-q="'+id+'" data-v="'+v+'" '+extra+'>'+label+'</button>';
  const back=(id,label)=>btn(id,label,'back');
  const badge=t=>'<span class="qbadge" aria-hidden="true" style="--club:'+t.color+'">'+t.mark+'</span>';
  const missed=()=>Object.keys(rec.miss).filter(k=>bank.byID.has(k));
  const done=()=>Object.keys(rec.right).filter(k=>bank.byID.has(k)).length;
  const ready=()=>rec.season.length===11;
  const next=()=>cards.find(t=>!rec.season.includes(t.id)).id;
  function frame(page,html,cls=''){
   screen=page;show(html,'quiz '+cls);
   game.focus({preventScroll:true});window.scrollTo(0,0)
  }
  const top=(title,act='home',label='タイトルへ')=>'<div class="top"><h1>'+title+'</h1>'+back(act,label)+'</div>';
  function lobby(which='league',pick=next()){
   tab=which;match=null;latest=[];song(which==='practice'?'study':'league');
   if(which==='practice')return practice();
   choice=pick===11&&!ready()?next():pick;
   const team=cards[choice];
   frame('league',top(Art('cup')+'球団対決　<em>第'+(rec.cups+1)+'シーズン</em>')+
    '<div class="qleague"><div class="qhero" style="--club:'+team.color+'">'+
    '<div class="qvs">'+Art('tiger')+'<b>阪神</b><i>VS</i>'+badge(team)+'<b>'+team.name+'</b></div>'+
    '<div class="qstory"><small>第'+(choice+1)+'話　｜　'+team.topic+'</small><h2>'+team.title+'</h2><p>'+team.story+'</p></div>'+
    config('mix',[[false,'全問４択'],[true,'打撃ミックス']],!!rec.mix)+
    '<div class="qgoal">'+(rec.mix?'3・6・9回は打撃':'9問勝負')+'　<span>'+team.total+'点をこえて勝利！</span></div>'+
    btn('begin','試合開始　<kbd>Enter</kbd>','btn gold',choice)+
    '</div><div class="qroster"><div class="qheading">対戦相手を選ぼう <b>'+rec.season.length+' / 11 勝利</b></div>'+
    '<div class="qclubs">'+cards.map((t,i)=>btn('choose',badge(t)+'<span>'+t.name+'<small>'+(rec.season.includes(i)?'勝利！':i===11&&!ready()?'11球団で解放':t.topic)+'</small></span>','qclub'+(choice===i?' active':'')+(rec.season.includes(i)?' won':''),i,(i===11&&!ready()?'disabled ':'')+'aria-pressed="'+(choice===i)+'"')).join('')+'</div>'+
    '<div class="qlegend">矢印キーで相手を選ぶ　｜　11球団に勝つと巨人との決勝へ</div></div></div>'+
    '<div class="qguide">'+Art('ball')+'正解で1点。3問連続正解ごとに2点！　同点なら延長1問。'+btn('practice','学習クイズへ','back')+'</div>'+
    '<p class="qfoot">物語と試合結果はゲームオリジナルです。実際の球団とは関係ありません。</p>','league-box')
  }
  const flags=()=>rec.advanced?['f2','r2']:['f1','r1'];
  const config=(key,items,val)=>'<div class="choices">'+items.map(([v,label])=>btn('set',label,'opt',key+'|'+v,'aria-pressed="'+(v===val)+'"')).join('')+'</div>';
  const centers=()=>[
   ['漢字の読み','漢',['k5','k4']],['日本地図','形',['shape','outline','city']],['世界の国旗','国',flags()],['教科別４択','４',bank.subjects]
  ];
  function course(k){
   const pool=bank.groups[k],count=pool.filter(q=>rec.right[q.id]).length,total=pool.length;
   return btn('drill','<b>'+bank.names[k]+'</b><span>'+count+' / '+total+' 問</span><i><i style="width:'+100*count/total+'%"></i></i>','qcourse',k)
  }
  function practice(){
   const w=missed().length;
   frame('practice',top(Art('bat')+'学習クイズ <em>正解した問題　'+done()+' / '+bank.byID.size+'</em>')+
    '<div class="qsmart">'+btn('drill','おまかせ４択','btn gold','mix')+btn('drill','まちがい直し　'+w+'問','btn','review',w?'':'disabled')+
    '<div>１セット '+config('size',[[5,'5問'],[10,'10問'],[20,'20問']],rec.size)+'</div></div>'+
    '<div class="qcat">'+centers().map(([name,pic,keys],j)=>'<section><h2><i>'+pic+'</i>'+name+'</h2><div class="qgrid">'+keys.map(course).join('')+'</div>'+
     (j===0?config('direct',[[false,'４択'],[true,'読みを打つ']],rec.direct):
      j===2?config('advanced',[[false,'きほん 24か国'],[true,'発展 48か国']],rec.advanced):'')+
    '</section>').join('')+'</div>'+
    '<div class="qguide">'+(rec.direct?'漢字の読み　'+config('mode',[['roma','ローマ字'],['kana','JISかな']],state.mode)+config('script',[['hiragana','ひらがな'],['katakana','カタカナ']],state.script):'数字の 1 ～ 4 で答えよう。まだ見ていない問題から出るよ。')+btn('league','球団対決へ','back')+'</div>'+
    '<p class="qfoot">正解した問題は一度だけ数えるよ。まちがい直しは、正解するとリストから消えるよ。</p>','practice-box')
  }
  function start(track,custom){
   book=track;match=typeof track==='number'?cards[track]:null;
   const review=custom||(track==='review'?missed():null);
   plan=match?[...match.plan]:review?[]:track==='mix'?shuffle(bank.base):[track];
   if(match){
    if(rec.teams[track])plan=[plan[0],...shuffle(plan.slice(1,-1)),plan.at(-1)];
    plan.push('k5')
   }
   deck=bank.draw(plan,match?10:rec.size,rec,review);
   if(match&&rec.mix){
    const words=shuffle(battingWords).sort((a,b)=>(rec.words?.[a[0]]||0)-(rec.words?.[b[0]]||0)).slice(0,3).sort((a,b)=>a[1].length-b[1].length);
    [2,5,8].forEach((i,j)=>deck[i]={kind:'swing',word:words[j][0],read:words[j][1]});
   }
   if(!deck.length)return lobby('practice');
   index=score=streak=good=0;extra=false;history=[];latest=[];finalized=false;
   pitchQuestion();
   window.ballparkRound?.('game_start',match?'league':'quiz');
  }
  const limit=()=>match?(extra?10:9):deck.length;
  const opp=()=>match?match.runs.slice(0,Math.min(index+1,9)).reduce((a,b)=>a+b,0)+(index===9&&history[9]===0?1:0):0;
  function scoreboard(){
   if(!match)return '<div class="qprogress"><b>'+(index+1)+' / '+deck.length+' 問</b><span>'+deck.map((q,i)=>'<i class="'+(history[i]>0?'yes':history[i]===0?'no':i===index?'now':'')+'"></i>').join('')+'</span><b>正解 '+good+' 問</b></div>';
   const cells=(title,value,total)=>'<div><b>'+title+'</b>'+Array.from({length:limit()},(_,j)=>'<span class="'+(j===index?'now':'')+'">'+(value[j]??'')+'</span>').join('')+'<b>'+total+'</b></div>';
   return '<div class="qsc" style="--inn:'+limit()+';--club:'+match.color+'">'+cells('回',Array.from({length:limit()},(_,i)=>i+1),'計')+
    cells(match.name,[...match.runs.slice(0,index+1),...(extra?[history[9]===0?1:0]:[])],opp())+cells('阪神',history,score)+'</div>'
  }
  function commentary(){
   if(!match)return streak?streak+'問連続正解！':'あせらず、よく見て答えよう。';
   if(extra)return '延長戦！　正解ならサヨナラ勝ち。';
   if(index===8)return '９回裏！　'+(score===opp()?'正解でサヨナラだ！':score>opp()?'最後も気持ちよく決めよう！':'最後まであきらめるな！');
   const diff=opp()-score;
   return (index+1)+'回裏　'+(match.runs[index]?match.name+'が'+match.runs[index]+'点！　':'')+(streak%3===2?'次の正解は２点ホームラン！':diff>0?diff+'点差を追いかけろ！':diff===0?'同点だ。次の１点を取りにいこう！':(-diff)+'点リード。もう１本！')
  }
  function pitchQuestion(){
   current=deck[index];
   song(match?(match.id===11||extra?'final':isHit()?'bat5':'match'):book==='review'?'review':'quiz');
   pitch=isHit()?{title:'タイピングで打て！',text:'',art:'',tag:'打撃',correct:0,typed:true,read:current.read,answer:state.script==='katakana'?QuizBank.kata(current.read):current.read,why:'',credit:''}:bank.present(current,state.script,!match&&book!=='mix'&&rec.direct);
   answer=null;selected=-1;strikes=0;
   bat=pitch.typed?Batting.start(pitch.read,state.mode):null;
   renderQA()
  }
  const last=()=>index===limit()-1;
  function batterBox(done){
   const detail=done?'<div class="qtyped">'+pitch.answer+'</div>':'<div class="qinput"><strong aria-live="polite"><i></i></strong><small id="qnotice"></small></div>';
   return '<div class="qbat '+(answer?'qhit':'')+'"><div class="qground">'+Art(answer?'contact':'ready')+Art('ball')+'</div><div class="qword"><b>'+esc(current.word)+'</b>　'+pitch.answer+detail+'</div></div>'
  }
  function textInput(){
   const label=state.mode==='kana'?'JISかな':'ローマ字';
   return '<div class="qinput"><strong aria-live="polite"><i></i></strong><small id="qnotice">'+label+'で読みを打とう。日本語入力はオフにしてね。</small><div>'+btn('hint','ヒント　<kbd>F2</kbd>','back')+btn('skip','答えを見る','back')+'</div></div>'
  }
  function renderQA(){
   const done=answer!==null;
   const h=match?'阪神 vs '+match.name:book==='mix'?'おまかせ４択':book==='review'?'まちがい直し':'学習クイズ';
   let buttons='';
   if(isHit())buttons=batterBox(done);
   else if(bat)buttons=done?'<div class="qtyped">'+esc(pitch.answer)+'</div>':textInput();
   else buttons='<div class="qanswers '+(pitch.image?'pictures':'')+'">'+pitch.opts.map((val,j)=>
    btn('answer','<kbd>'+(j+1)+'</kbd><span>'+val+'</span>'+(done&&pitch.image?'<b class="qlabel">'+esc(pitch.labels[j])+'</b>':'')+(done?(j===pitch.correct?'<em>○</em>':selected===j?'<em>×</em>':''):''),'qa'+(done?(j===pitch.correct?' right':selected===j?' incorrect':' faded'):''),j,done?'disabled':'')).join('')+'</div>';
   const resultText=answer?(match?history[index]===2?'２点ホームラン！':'ヒット！ ＋１点':'正解！'):bat&&!isHit()?'もう一度、特打ち！':match?'アウト！':'おしい！';
   const nextLabel=last()?(match&&!extra&&score===opp()?'延長戦へ':'結果を見る'):match?'次の回へ':'次の問題';
   const foot=done?'<div class="qfeedback '+(answer?'ok':'ng')+'" role="status"><div><b>'+resultText+'</b><span>'+pitch.why+'</span></div>'+btn('next',nextLabel+' <kbd>Enter</kbd>','btn gold')+'</div>':
   '<div class="qtip">'+(isHit()?'ミス３回で三振。手元のキーボードで打とう。日本語入力はオフ。':bat?'わからない時は、ヒントを使って練習しよう。': '<kbd>1</kbd> 〜 <kbd>4</kbd> 数字キーで答える　／　矢印で選んで <kbd>Enter</kbd> でもOK')+'</div>';
   frame('play',top('<em>'+pitch.tag+'</em>'+h,'leave','もどる')+scoreboard()+
    '<div class="qcall">'+(done?(match?'阪神 '+score+' 対 '+opp()+' '+match.name+'　｜　':'')+(streak?streak+'問連続正解！':'次の挑戦に生かそう！'):commentary())+'</div>'+
    '<div class="qplay '+(pitch.art?'hasart':'')+'">'+(pitch.art?'<div class="qpicture">'+pitch.art+'</div>':'')+
    '<div class="qprompt"><h2>'+pitch.title+'</h2>'+(pitch.text?'<p>'+pitch.text+'</p>':'')+buttons+'</div></div>'+
    foot+(pitch.credit?'<div class="qfoot">'+pitch.credit+'</div>':''),'quiz-play');
   if(isHit()&&!done)hint()
  }
  function resolve(j){
   if(screen!=='play'||answer!==null)return;
   selected=j;
   answer=j===pitch.correct;
   const id=current.id;
   rec.count++;
   if(answer){good++;streak++;rec.hits++}else streak=0;
   if(isHit()){
    rec.words??={};rec.words[current.word]=rec.count;
    pitch.why=current.word+'（'+pitch.answer+'）'+(answer?'　快音を残して、白球が外野へ！':'　「タイピング」の特打ちで練習できるよ。');
    if(!answer)state.weak[current.word]=current.read;
    else if(!strikes)delete state.weak[current.word]
   }else{
    rec.seen[id]=rec.count;
    if(answer){rec.right[id]=1;delete rec.miss[id]}
    else{rec.miss[id]=1;latest.push(id)}
   }
   const runs=answer?(match&&streak%3===0?2:1):0;
   history.push(runs);score+=runs;
   fx(!answer?'miss':runs===2?'hr':'hit');
   save();renderQA()
  }
  function advance(){
   if(screen!=='play'||answer===null)return;
   if(last()){
    if(match&&!extra&&score===opp())extra=true;
    else return finish()
   }
   index++;pitchQuestion()
  }
  function finish(){
   if(finalized)return;finalized=true;
   window.ballparkRound?.('game_complete',match?'league':'quiz');
   const win=match&&score>opp(),champ=win&&match.id===11,perfect=good===limit();
   const xp=10+good*2+(win?10:0)+(champ?40:0),tickets=(win?1:0)+(perfect?1:0)+(champ?5:0);
   state.xp+=xp;state.tickets+=tickets;state.plays++;
   if(match){
    let team=rec.teams[match.id]??={wins:0,played:0,best:0};
    team.played++;team.best=Math.max(team.best,score);
    if(win){team.wins++;if(champ){rec.cups++;rec.season=[]}else if(!rec.season.includes(match.id))rec.season.push(match.id)}
   }
   save();header();song(match?(win?'win':'retry'):perfect?'win':'clear');fx(win||perfect?'win':'click');
   let headline=match?(champ?'日本一！':win?'阪神の勝利！':'次は勝とう！'):perfect?'全問正解！':'練習終了';
   let status=match?(champ?'甲子園に優勝旗が帰ってきた。主役はもちろん、賢太郎だ！　通算 '+rec.cups+' 回目の優勝！':win?ready()?'11球団を制した！　次はいよいよ巨人との決勝だ。':'今シーズン '+rec.season.length+' 球団に勝利！ 次は'+cards[next()].name+'戦だ。':'３問続けて正解すると２点入るよ。まちがい直しも使ってみよう。'):('正解した問題　'+done()+' / '+bank.byID.size+' 問');
   const steps=match?(win?btn('league',champ?'新シーズンへ':ready()?'決勝へ':'次の対戦へ','btn gold'):btn('again','再挑戦','btn gold')):(book!=='review'||missed().length?btn('again','続けて挑戦','btn gold'):'');
   frame('result','<div class="qresult">'+(champ?Art('cup'):Art('tiger'))+'<h1>'+headline+'</h1>'+
    (match?'<h2>阪神　'+score+' − '+opp()+'　'+match.name+'</h2>'+scoreboard():'')+
    '<h3>'+limit()+'問中 '+good+'問正解　<span>＋'+xp+' XP'+(tickets?'　チケット ＋'+tickets+'枚':'')+'</span></h3>'+
    (win&&!champ?'<p class="qepilogue">'+ends[match.id]+'</p>':'')+'<p>'+status+'</p><div class="actions">'+steps+(latest.length?btn('retry','今のミスを復習　'+latest.length+'問'):'')+(match?btn('clubs','対戦一覧'):'')+btn('practice','学習クイズ')+btn('home','タイトルへ')+
    '</div></div>','quiz-end')
  }
  function leave(){
   if(screen==='play')popup('ここで中断する？','<p>答えた問題の記録は残るよ。次は１問目からスタート。</p><div class="actions"><button class="btn gold" data-a="close">続ける</button><button class="btn" data-a="quizreturn">一覧にもどる</button></div>');
   else if(screen==='result')lobby(tab);
   else home()
  }
  function click(a,v){
   if(a==='home')return home();
   if(a==='leave')return leave();
   if(a==='league'||a==='practice')return lobby(a);
   if(a==='clubs')return lobby('league',choice);
   if(a==='choose')return lobby('league',Number(v));
   if(a==='begin')return start(Number(v));
   if(a==='drill')return start(v);
   if(a==='answer')return resolve(Number(v));
   if(a==='skip')return resolve(-1);
   if(a==='hint')return hint();
   if(a==='next')return advance();
   if(a==='retry'){tab='practice';return start('review',latest)}
   if(a==='again')return start(book);
   if(a==='set'){
    const [k,x]=v.split('|');
    if(k==='mix'){rec.mix=x==='true';save();lobby('league',choice);return}
    if(k==='mode'||k==='script')state[k]=x;
    else if(k==='size')rec.size=Number(x);
    else if(k==='advanced'||k==='direct')rec[k]=x==='true';
    save();practice();
    const target=Array.from(game.querySelectorAll('[data-q="set"]')).find(b=>b.dataset.v===v);
    target?.focus({preventScroll:true})
   }
  }
  function hint(){
   if(!bat||answer!==null)return;
   const c=bat.rest[0],kana=state.mode==='kana',pos=Object.keys(Batting.jis).find(k=>Batting.jis[k].includes(c));
   const shift=kana&&Batting.jis[pos]?.[1]===c?'Shift ＋ ':'';
   const key=shift+c.toUpperCase()+(kana&&pos&&/^(Key|Digit)/.test(pos)?' （'+pos.replace(/Key|Digit/,'')+'）':'');
   $('#qnotice').textContent=(isHit()?'ストライク '+strikes+' / 3　':'')+'次のキーは '+key+' だよ。';
   game.focus({preventScroll:true})
  }
  function type(e){
   if(e.key==='F2'){hint();return true}
   if(e.isComposing||e.key==='Process'){
    $('#qnotice').textContent='キーボードを半角英数に切り替えてね。';return true
   }
   const kana=state.mode==='kana';
   const k=kana?Batting.jis[e.code]?.[e.shiftKey?1:0]:e.key==='Enter'&&bat.typed.endsWith('n')&&bat.rest==='n'?'Enter':/^[a-zA-Z'-]$/.test(e.key)?e.key.toLowerCase():null;
   if(!k)return false;
   if(bat.input(k)){
    if(bat.done){resolve(pitch.correct);return true}
    const jp=state.script==='katakana'?QuizBank.kata(bat.japanese):bat.japanese;
    $('.qinput strong').innerHTML=esc(jp)+'<i></i>';
    $('#qnotice').textContent=bat.pending?'入力中　'+bat.pending.toUpperCase():'その調子！';if(isHit()){hint();$('#qnotice').classList.remove('qstrike')}fx('ok')
   }else if(isHit()){
    if(++strikes===3)resolve(-1);
    else{fx('miss');hint();$('#qnotice').classList.add('qstrike');}
   }else{fx('miss');$('#qnotice').textContent='おしい！　もう一度打とう。F2 でヒント。'}
   return true
  }
  function key(e){
   if(e.altKey||e.ctrlKey||e.metaKey)return false;
   const k=e.key,focus=e.target.closest?.('button'),action=focus?.dataset.q;
   if(k==='Escape'){if(!e.repeat)leave();return true}
   if(k==='Tab')return false;
   if(e.repeat)return k.length===1||k==='Enter';
   const arrow=k.startsWith('Arrow'),delta=['ArrowLeft','ArrowUp'].includes(k)?-1:1;
   if(focus&&!action&&(arrow||k==='Enter'||k===' '))return false;
   if(screen==='play'&&answer===null&&bat&&type(e))return true;
   if(screen==='play'&&answer===null&&!bat&&/^[1234]$/.test(k)){resolve(Number(k)-1);return true}
   if(screen==='league'&&k==='Enter'&&!focus){start(choice);return true}
   if(screen==='league'&&arrow&&action!=='set'){
    const n=ready()?12:11;
    lobby('league',(choice+n+delta*(['ArrowUp','ArrowDown'].includes(k)?3:1))%n);fx('ok');return true
   }
   if(arrow||k==='Enter'){
    if(k==='Enter'&&focus)return false;
    const list=[...game.querySelectorAll(screen==='play'&&answer===null&&!bat?'.qa':screen==='result'?'.actions button':'[data-q]:not([disabled]):not([data-q="home"]):not([data-q="leave"])')];
    if(!list.length)return false;
    if(k==='Enter'){
     if(screen==='play'&&answer===null)return true;
     list[0].click();return true
    }
    const idx=list.indexOf(focus),step=(screen==='play'&&['ArrowUp','ArrowDown'].includes(k)&&!pitch.image)?2:1;
    list[idx<0?(delta===1?0:list.length-1):(idx+delta*step+list.length*2)%list.length].focus();return true
   }
   return false
  }
  function summary(){
   return '<div class="record-line">'+Art('cup')+'<span>球団対決　優勝 '+rec.cups+' 回</span><b>今季 '+rec.season.length+' / 11</b></div><div class="record-line">'+Art('ball')+'<span>学習クイズ　復習 '+missed().length+' 問</span><b>正解 '+done()+' / '+bank.byID.size+' 問</b></div>'
  }
  function record(){
   return summary()+cards.map(t=>{const stat=rec.teams[t.id];return '<div class="record-line">'+badge(t)+'<span>'+t.name+(t.id===11?'（決勝）':'')+'</span><b>'+(stat?stat.played+'戦 '+stat.wins+'勝　最高 '+stat.best+'点':'未対戦')+'</b></div>'}).join('')
  }
  return {key,click,lobby,returnTo:()=>lobby(tab,choice),summary,record}
 }
 return {create,cards}
})();
