'use strict';
// Stages keep the original zero-based record keys. A chapter is a view, not a saved stage ID.
window.Academy=(()=>{
 const topics={
  1:[
   ['守備と文字入力','ボールを追いかけたら、次は電光掲示板の文字を直そう。','矢印で位置を決める','外野の名手'],
   ['カーソルと文字','たくさん消さなくても、直したい文字に移動すれば大丈夫。','文字の前と後ろを見分ける','文字の名手'],
   ['切り取りとコピー','文字を選んでから、動かすのか、もう一つ作るのかを決めよう。','ほしい部分だけを使う','編集の名手'],
   ['表と入力らん','今いるマスを見つけよう。行と列をたどって記録をつけよう。','次のらんと前のらんに移る','スコア係'],
   ['ファイルの整理','練習用のファイルを使うよ。自分のパソコンの中身は変わらないよ。','選んで、行き先を決める','整理の達人'],
   ['試合の仕事','電光掲示板、記録、片付け。どのキーが便利か、自分で考えてみよう。','覚えた操作を組み合わせる','球場マスター']
  ],
  2:[
   ['走塁の作戦','まずは一塁へ！　小さな命令を並べて、走者をホームに帰そう。','動きを一つずつに分ける','走塁コーチ'],
   ['向きと順番','自分も選手と同じ向きに立ったつもりで、進む道を考えよう。','曲がることと進むことを分ける','道案内の名人'],
   ['くり返し','同じ動きがもう一度出てきたら、ひとまとめにできないか考えよう。','同じ並びをひとまとめにする','ループの名人'],
   ['条件で分ける','「もし○○なら、どうする？」場面が変わっても使える作戦にしよう。','場面によって動きを変える','作戦博士'],
   ['変数と得点','変数は、数を覚えておく名前つきの箱。今の数と、次の数に注目しよう。','数の変化を追いかける','記録の達人'],
   ['作戦の総仕上げ','何度も使う動きに名前をつけよう。別の場面でも使えたら大成功！','手順をまとめて使い回す','名監督']
  ]
 };
 const track=m=>m===1?[[Field,0],[KeySchool,8]]:[[Strategy,0],[CodeField,8],[CodeLab,32]];
 const lessons=m=>track(m).flatMap(([part])=>part.levels);
 function mount(m,root,opts){
  const [unit,base]=track(m).filter(([,j])=>j<=opts.level).at(-1);
  const app=unit.mount(root,{...opts,level:opts.level-base});
  if(m===1&&opts.level>=6){
   // The two Insert combinations share the same in-game clipboard as Ctrl+C/V.
   const handle=app.key.bind(app);
   app.key=e=>{
    if(e.key==='Insert'&&!e.altKey&&!e.metaKey&&!!e.ctrlKey!==!!e.shiftKey){
     return handle({key:e.ctrlKey?'c':'v',ctrlKey:true,repeat:e.repeat,isComposing:e.isComposing})
    }
    return handle(e)
   };
  }
  return app
 }
 function create(state,modes,stars){
  const best=(m,k)=>state.records[m+'-'+k];
  const done=(m,c)=>modes[m].items.reduce((n,_,j)=>n+Number((c==null||c===Math.floor(j/8))&&!!best(m,j)),0);
  const num=n=>String(n).padStart(2,'0');
  const range=c=>Array.from({length:8},(_,j)=>c*8+j);
  const missing=m=>modes[m].items.findIndex((_,j)=>!best(m,j));
  const preferred=m=>Math.max(0,Math.floor(missing(m)/8));
  function proposal(m,c){
   const row=range(c),next=row.find(j=>!best(m,j));
   return next??row.reduce((lowest,j)=>best(m,j).stars<best(m,lowest).stars?j:lowest);
  }
  function seal(m,c,got){
   return '<span aria-hidden="true" class="ac-seal '+(got?'earned':'')+'">'+(got?Art('star'):c+1)+'</span>'
  }
  function progress(m,c){
   return '<span class="ac-dots" aria-hidden="true">'+range(c).map(n=>'<i class="'+(best(m,n)?'filled':'')+'"></i>').join('')+'</span>'
  }
  function menu(m,c){
   const [name,intro]=topics[m][c],all=done(m),here=done(m,c),pick=proposal(m,c);
   const summary='<div class="top"><h1>'+Art(modes[m].icon)+modes[m].name+'<em>'+all+' / 48 クリア</em></h1>'+
    '<div class="ac-buttons"><button class="back ac-review" data-a="knock" '+(all<3?'disabled title="3ステージクリアで遊べるよ"':'')+'>おさらい３本ノック</button><button class="back" data-a="home">タイトルへ</button></div></div>';
   const nav=topics[m].map(([title,sub,skill,badge],j)=>{
    const count=done(m,j);
    return '<button class="ac-unit" aria-pressed="'+(j===c)+'" data-a="chapter" data-n="'+j+'">'+seal(m,j,count===8)+'<span class="ac-info"><b>'+title+'</b>'+progress(m,j)+'</span><small>'+count+'/8</small></button>'
   }).join('');
   const cards=range(c).map(j=>{
    const item=modes[m].items[j],earned=best(m,j)?.stars||0,active=j===pick&&here<8;
    return '<button class="level ac-lesson '+(active?'suggest':'')+'" data-a="start" data-n="'+j+'"><span class="ac-strip"><span class="level-num">'+num(j+1)+'</span>'+(active?'<span class="ac-next">次の挑戦</span>':stars(earned))+'</span><b>'+item.name+'</b><small>'+item.desc+'</small></button>'
   }).join('');
   return summary+'<div class="ac-board"><div class="ac-nav"><h2>６章のトレーニング</h2>'+nav+'</div>'+
     '<div class="ac-pane"><div class="ac-head"><span>第'+(c+1)+'章</span><h2>'+name+'</h2><strong>'+(here===8?'全クリア！':here+' / 8')+'</strong></div><p>'+intro+'</p>'+
     '<div class="levels">'+cards+'</div></div></div>'+
     '<div class="ac-bottom"><span><kbd>1</kbd> ～ <kbd>6</kbd> 章を選ぶ　 <kbd>←</kbd> <kbd>→</kbd> ステージを選ぶ</span>'+
     '<button class="btn gold ac-go" data-a="start" data-n="'+pick+'">'+(here===8?'復習する　':'挑戦する　')+num(pick+1)+'　<kbd>Enter</kbd></button></div>'+
     '<small class="ac-note">'+(all<3?'３ステージクリアで「おさらい３本ノック」が始められるよ。':'「おさらい３本ノック」はクリアした中から、星の少ないステージを優先して３つ選ぶよ。')+'</small>';
  }
  function draw(m){
   const list=modes[m].items.map((item,j)=>({j,rank:(best(m,j)?.stars||0)+Math.random()})).filter(x=>best(m,x.j));
   return list.sort((a,b)=>a.rank-b.rank).slice(0,3).map(x=>x.j)
  }
  function records(m,c){
   const tabs=topics[m].map(([name],j)=>'<button class="opt" aria-pressed="'+(j===c)+'" data-a="recchapter" data-n="'+j+'">'+(j+1)+'章</button>').join('');
   return '<div class="choices ac-rtabs">'+tabs+'</div><h3>'+topics[m][c][0]+'　'+done(m,c)+' / 8</h3>'+range(c).map(j=>{
    const r=best(m,j);
    return '<div class="record-line ac-record"><span>'+num(j+1)+'　'+modes[m].items[j].name+'</span><b>'+(r?r.score:'—')+'</b>'+stars(r?.stars||0)+'</div>'
   }).join('')+'<p class="note">星とスコアは、それぞれ一番よかった記録だよ。</p>'
  }
  function honors(){
   return [1,2].map(m=>'<div class="ac-honors ac-m'+m+'">'+topics[m].map(([name,,skill,badge],j)=>{
    const count=done(m,j);
    return '<div class="'+(count===8?'ac-medal':'')+'" title="'+name+'">'+seal(m,j,count===8)+'<span>'+badge+'</span><small>'+count+'/8</small></div>'
   }).join('')+'</div>').join('')
  }
  return {best,done,preferred,proposal,menu,draw,records,honors}
 }
 return {create,mount,lessons,topics}
})();
