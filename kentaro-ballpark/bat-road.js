'use strict';
window.BatRoad=(()=>{
 const names=['はじめの一打','にごる音と「ん」','小さな文字と長い音','球場と学校のことば','声に出そう、二つの言葉','実況！ 夢の甲子園'];
 const titles=['打席デビュー','ことばの職人','小文字の名手','ものしり打者','声援のリーダー','甲子園の四番'];
 const notes=['黄色のキーを一つずつ。','にごる音と「ん」の前で、一度ゆっくり。','小さい文字をひとまとまりで読もう。','先に読んでから、リズムよく打とう。','ことばの切れ目で、次の音を考えよう。','実況アナウンサーの気分で読もう！'];
 const sizes=[3,5,5,7,7,9],lessons=[...BatStart,...BatFinish];
 const num=j=>String(j+1).padStart(2,'0'),unit=j=>Math.floor(j/8);
 const keys=c=>Array.from({length:8},(_,i)=>c*8+i);
 const shuffle=list=>{const arr=list.slice();for(let k=arr.length-1;k>0;k--){const i=Math.floor(Math.random()*(k+1));[arr[i],arr[k]]=[arr[k],arr[i]]}return arr};
 const mix=(s,kat)=>kat?s.replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96)):s;
 const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const button=(a,n,text,cls='back',off=false)=>'<button class="'+cls+'" data-a="'+a+'" data-n="'+n+'" '+(off?'disabled':'')+'>'+text+'</button>';
 const eventOrder=[[3,12,21,23,0,5,7,9,15,17,22,1,2,6,8,10,11,13,14,16,18,19,20,4],[1,13,22,0,5,7,10,11,12,14,17,18,19,20,3,4,8,9,21,23,2,15,16,6],[13,18,11,14,15,21,5,6,7,8,9,10,12,16,22,2,3,17,23,4,19,20,1,0],[7,3,8,11,13,19,20,23,0,4,12,15,16,18,21,2,5,6,10,17,22,1,9,14],[6,0,3,7,9,10,14,15,21,1,2,5,12,13,18,19,20,22,23,8,11,16,17,4],[19,0,5,6,12,14,17,18,21,2,8,9,11,16,22,1,3,4,7,10,13,15,20,23],[11,4,13,18,21,1,3,5,6,7,10,12,14,15,0,2,8,9,16,17,19,20,22,23],[9,16,17,0,1,2,6,8,11,13,18,19,20,21,3,4,5,7,10,12,14,15,22,23]];
 const label=(j,mode)=>'bat-'+j+'-'+mode;
 function create(state,stars,options){
  const road=state.batRoad??={open:0,drawn:{},recent:{},seen:{}};
  const record=(j,mode=state.mode)=>state.records[label(j,mode)];
  const passed=j=>record(j,'roma')||record(j,'kana');
  const done=c=>lessons.filter((_,j)=>(c==null||unit(j)===c)&&passed(j)).length;
  const weak=()=>Object.entries(state.weak);
  let priority=[];
  const can=j=>Number.isInteger(j)&&j>=0&&j<48&&j<=road.open;
  const frontier=()=>unit(road.open);
  const cursor=c=>{
   const chapter=c??frontier();
   if(chapter===frontier()&&!passed(road.open))return road.open;
   return keys(chapter).find(j=>!passed(j))??Math.min(road.open,chapter*8+7)
  };
  const count=j=>{
   if(state.batSize)return state.batSize;
   const left=24-(road.drawn[label(j,state.mode)]?.length||0);
   const regular=road.recent[state.mode]<80?3:sizes[unit(j)];
   return j>=40&&left?Math.min(left,regular):regular
  };
  // Pick the opening, action and finish of each story on the first pass.
  const story=[
   [0,6,22,1,4,7,9,13,18],[2,9,16,0,3,8,12,17,21],
   [3,20,23,2,5,7,13,16,19],[4,16,19,1,2,8,11,14,20],
   [2,22,23,4,7,10,12,17,21],[0,16,21,2,8,10,13,17,22],
   [7,11,22,0,5,9,16,17,21],[0,3,22,6,9,12,17,20,23]
  ];
  // Track the current bag until all 24 words have appeared. Never repeat within one round.
  function draw(j,len){
   const k=label(j,state.mode),pool=lessons[j].words;
   const seen=[...(road.drawn[k]||[])],picked=[];
   const cut=pool.length-seen.length;
   if(j>=40&&!road.seen[k]){
    for(const rank of story[j-40].slice(0,len)){
     const i=eventOrder[j-40].indexOf(rank);picked.push(i);seen.push(i)
    }
   }
   while(picked.length<len){
    if(seen.length===pool.length)seen.length=0;
    let ids=pool.map((_,i)=>i).filter(i=>!seen.includes(i)&&!picked.includes(i));
    if(j!==0||(road.seen[k]||0)+picked.length>=5)ids=shuffle(ids);
    const n=ids[0];picked.push(n);seen.push(n)
   }
   // Do not sort a newly drawn word ahead of the last unseen words on a bag boundary.
   const order=ids=>j===0?ids:ids.sort((a,b)=>j>=40?eventOrder[j-40][a]-eventOrder[j-40][b]:pool[a][1].length-pool[b][1].length);
   const route=[...order(picked.slice(0,cut)),...order(picked.slice(cut))];
   return {k,seen,words:route.map(n=>pool[n])}
  }
  function launch(j){
   if(j===53){
    const words=shuffle(weak()).sort(([a],[b])=>Number(priority.includes(b))-Number(priority.includes(a))).slice(0,9);
    return words.length?{kind:'review',title:'もう一度、特打ち',tag:'復習',words}:null
   }
   if(j>=54&&j<59){
    const c=j-54;
    if(c!==frontier())return null;
    const words=[1,3,5,6,7].map(n=>shuffle(lessons[c*8+n].words.slice(8))[0]);
    return {kind:'test',title:'腕だめし',tag:'第'+(c+1)+'章',c,words}
   }
   if(j>=48&&j<53){
    const item=Batting.courses[j-48],len=state.length;
    return {kind:'classic',title:item.name,tag:'自由練習',words:shuffle(item.words).slice(0,len)}
   }
   if(!can(j))return null;
   return {kind:'course',c:unit(j),title:lessons[j].name,tag:'第'+(unit(j)+1)+'章　'+num(j),...draw(j,count(j))}
  }
  function menu(j,free){
   const c=unit(j),unlocked=frontier(),item=lessons[j],n=weak().length;
   const head='<div class="top"><h1>'+Art('bat')+'タイピング<em>'+done()+' / 48 クリア</em></h1><div class="ac-buttons">'+
    (n&&!free?button('start',53,'特打ち '+n+'問','back br-weak'):'')+button('free',free?0:1,free?'コースにもどる':'自由練習')+button('home',0,'タイトルへ')+'</div></div>';
   const input='<div class="br-controls">'+options('type',[['roma','ローマ字'],['kana','JISかな']],state.mode)+options('script',[['hiragana','ひらがな'],['katakana','カタカナ']],state.script)+options('length',free?[[3,'3球'],[9,'9球']]:[[0,'おまかせ'],[3,'3球'],[9,'9球']],free?state.length:state.batSize||0)+'</div>';
   if(free)return head+'<h2>自由練習　<span>好きなテーマをえらぼう</span></h2><div class="levels">'+Batting.courses.map((x,k)=>button('start',48+k,'<span class="level-num">'+num(k)+'</span><span><b>'+x.name+'</b><small>'+x.desc+'</small></span>'+stars(state.records['0-'+k+'-'+state.mode]?.stars||0),'level')).join('')+button('start',53,Art('ball')+'<span><b>もう一度、特打ち</b><small>'+(n?n+'問を復習':'ミスしたことばが集まるよ')+'</small></span>','level',!n)+'</div>'+input+'<p class="note">これまでの５コース。９球の試合で記録を残そう。コースの進み具合には関係ないよ。</p>';
   const header='<div class="br-title">'+button('bpage',c-1,'‹ 前の章','back',!c)+'<h2>第'+(c+1)+'章　'+names[c]+' <span>'+done(c)+' / 8</span></h2>'+button('bpage',c+1,'次の章 ›','back',c>=unlocked)+'</div>';
   const row='<div class="br-track">'+keys(c).map(k=>{
    const r=record(k),sel=j===k;
    return '<button class="br-base '+(sel?'br-on ':'')+(passed(k)?'br-pass':'')+'" aria-label="コース'+num(k)+(can(k)?' '+lessons[k].name:' まだ開いていません')+'" aria-pressed="'+sel+'" data-a="bselect" data-n="'+k+'" '+(can(k)?'':'disabled')+'><b>'+num(k)+'</b><small>'+(r?stars(r.stars):passed(k)?'クリア':sel?'選択中':can(k)?'挑戦':'')+'</small></button>'
   }).join('')+'</div>';
   const kat=state.script==='katakana',r=record(j),sample=item.words.slice(0,j===0?3:c>=3?1:2).map(x=>mix(x[1],kat)).join('　');
   const best=r?'最高 '+r.accuracy+'%　挑戦したお題 '+road.seen[label(j,state.mode)]+' / 24 問':j===0?'速さは気にしなくて大丈夫。':notes[c];
   const banner='<div class="br-banner"><div class="br-copy"><div class="br-tag">コース '+num(j)+'　／　'+count(j)+' 球　'+(count(j)===9?'雷チームと勝負':'時間制限なし')+'</div>'+
    '<h2>'+item.name+'</h2><p>'+item.desc+'</p><div class="br-sample"><span>お題の例</span>'+sample+'</div>'+
    '<div class="br-start">'+button('start',j,'打席へ　<kbd>Enter</kbd>','btn gold')+'<span>'+best+'</span></div></div>'+Art(j%2?'contact':'ready')+'</div>';
   const foot='<div class="br-foot"><span><kbd>←</kbd> <kbd>→</kbd> コースを選ぶ　'+(c>=unlocked&&road.open<47?'最後まで打つと次が開くよ。':done(c)===8?'「'+titles[c]+'」獲得！':'１つずつ星を集めよう。')+'</span>'+
    (c===unlocked&&c<5?button('btest',c,'腕だめしで次の章へ','br-jump'):'<span>全６章・1,152問</span>')+'</div>';
   return head+header+row+banner+input+foot
  }
  function testInfo(c){
   return '<h3>第'+(c+1)+'章から５球勝負！</h3><p>正確さが90%以上なら、残りのコースと第'+(c+2)+'章の最初のコースが開くよ。速さは関係なし。</p><p>飛びこしたコースはあとから遊べるよ。失敗しても進んだ分はそのまま。</p><div class="actions">'+button('start',54+c,'５球に挑戦','btn gold')+button('close',0,'もどる','btn')+'</div>'
  }
  function records(c,mode){
   const tabs='<div class="choices ac-rtabs br-rtabs">'+[0,1,2,3,4,5,6].map(n=>'<button class="opt" aria-pressed="'+(c===n)+'" data-a="recchapter" data-n="'+n+'">'+(n===6?'自由':(n+1)+'章')+'</button>').join('')+'</div>';
   const arr=c===6?Batting.courses:lessons.slice(c*8,c*8+8);
   return tabs+'<h3>'+(c===6?'自由練習':names[c]+'　'+done(c)+' / 8')+'</h3>'+arr.map((x,k)=>{
    const j=c===6?k:c*8+k,rec=c===6?state.records['0-'+j+'-'+mode]:record(j,mode);
    return '<div class="record-line ac-record"><span>'+num(j)+'　'+(c===6||can(j)?x.name:'おたのしみ')+'</span><b>'+(rec?(c===6?rec.score+'点':rec.accuracy+'%')+'　'+rec.speed+'打/分':'—')+'</b>'+stars(rec?.stars||0)+'</div>'
   }).join('')+'<p class="note">'+(c===6?'自由練習の９球の試合だけを記録するよ。':'この打ち方で出会ったお題　'+keys(c).reduce((v,j)=>v+(road.seen[label(j,mode)]||0),0)+' / 192 問。')+' 星と数字はそれぞれ最高の記録だよ。</p>'
  }
  function honors(){
   return '<div class="ac-honors br-honors">'+titles.map((t,c)=>'<div class="'+(done(c)===8?'ac-medal':'')+'"><span class="ac-seal '+(done(c)===8?'earned':'')+'">'+(done(c)===8?Art('star'):c+1)+'</span><span>'+t+'</span><small>'+done(c)+'/8</small></div>').join('')+'</div>'
  }
  function settle(j,job,r){
   const {kind,c}=job,course=kind==='course',classic=kind==='classic',review=kind==='review',test=kind==='test';
   const first=course&&!passed(j),before=road.open,ok=test&&r.accuracy>=90;
   const practice=review||test||classic&&r.words.length===3;
   const id=course?job.k:'0-'+(j-48)+'-'+state.mode,prior=state.records[id];
   const missed=r.words.filter(w=>w[2]);
   priority=missed.map(w=>w[0]);
   if(!practice)state.records[id]={stars:Math.max(prior?.stars||0,r.stars),score:Math.max(prior?.score||0,r.score),speed:Math.max(prior?.speed||0,r.speed),accuracy:Math.max(prior?.accuracy||0,r.accuracy)};
   if(course){
    road.open=Math.min(47,Math.max(road.open,j+1));
    road.drawn[id]=job.seen;road.seen[id]=Math.min(24,(road.seen[id]||0)+r.words.length);
    road.recent[state.mode]=r.accuracy
   }
   if(ok)road.open=(c+1)*8;
   for(const [word,kana,miss] of r.words){if(!miss)delete state.weak[word];else state.weak[word]=kana}
   const medal=first&&done(c)===8,all=medal&&done()===48,more=course?j<47:classic&&j<52;
   const xp=practice?10:10+10*r.stars,bonus=practice?0:1+Number(r.stars===3)+(medal?3:0);
   state.plays++;state.xp+=xp;state.tickets+=bonus;
   const title=test?(ok?'腕だめし合格！':'５球打ち切った！'):all?'全48コース制覇！':medal?'第'+(c+1)+'章クリア！':r.title;
   const sign=ok?'第'+(c+2)+'章『'+names[c+1]+'』が開いたよ！':test?'合格は正確さ90％から。今の章で少しずつ練習しよう。':
    before<road.open?(j%8===7?'第'+(c+2)+'章『'+names[c+1]+'』':'コース '+num(j+1)+'『'+lessons[j+1].name+'』')+'が開いたよ！':
    course?'第'+(c+1)+'章　'+done(c)+' / 8 クリア　このコースで '+road.seen[id]+' / 24 問に挑戦':
    review?'特打ち　残り '+weak().length+'問':r.words.length===9?'自由練習　最高 '+state.records[id].score+' 点':'自由練習　３球';
   const coach=missed.length?'「'+escape(mix(missed[0][1],state.script==='katakana'))+'」をゆっくり、もう一度打ってみよう。':review?'よし、苦手なことばが減ったね！':r.words.length===9?'雷チームと９球勝負。'+r.runs+' 対 7':'全部ノーミス！ いいリズムだよ。';
   const repeat=review?weak().length>0:!ok,focus=course&&r.accuracy<80&&missed.length;
   const drill=button('start',53,'特打ちへ',focus?'btn gold':'btn');
   const go=ok?button('start',road.open,'次の章へ','btn gold'):more?button('start',j+1,course&&j%8===7?'次の章へ':'次のコース',focus?'btn':'btn gold'):'';
   const actions=(focus?drill:'')+go+(review||test&&!ok?button('start',cursor(),'コースに挑戦','btn gold'):'')+
    (repeat?button('start',j,review?'特打ちの続き':course?'別のお題で挑戦':'もう一度','btn'):'')+(missed.length&&!review&&!focus?drill:'')+button('levels',0,'一覧へ','btn')+button('home',0,'タイトルへ','btn');
   const content='<h2>'+job.title+'　'+(course?'クリア！':'終了')+'</h2><h1>'+title+'</h1>'+stars(r.stars)+
    '<p class="br-unlocked">'+sign+'</p>'+(medal?'<p class="ac-congrats">'+Art('cup')+'「'+titles[c]+'」獲得！ チケット３枚ボーナス</p>':'')+
    '<div class="stats"><span><b>'+r.runs+'点</b>得点</span><span><b>'+r.accuracy+'%</b>正確さ</span><span><b>'+r.speed+'</b>打／分</span><span><b>'+r.homer+'</b>本塁打</span></div><p>'+coach+'</p>'+
    '<div class="gain">＋'+xp+' XP '+(bonus?'　'+Art('ticket')+' ＋'+bonus+' 枚':'')+'</div><div class="actions">'+actions+'</div>';
   return {content,song:test&&!ok||focus?'retry':medal||ok||r.runs>7?'win':'clear',next:ok?road.open:course&&before<road.open?road.open:null}
  }
  return {can,frontier,cursor,count,launch,menu,records,done,honors,testInfo,settle}
 }
 return {create,lessons,names}
})();
