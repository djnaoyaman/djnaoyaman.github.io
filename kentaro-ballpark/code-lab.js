/* A tiny, bounded scoreboard language. Point and memo values start over for each test. */
(() => {
  'use strict';
  const ops = {
    inc:['点 に 1 を足す', a=>[a+1]],
    two:['点 に 2 を足す', a=>[a+2]],
    dec:['点 から 1 を引く', a=>[a-1]],
    zero:['点 を 0 にする', ()=>[0]],
    twice:['点 を 2 倍にする', a=>[a*2]],
    save:['メモ に 点 を写す', a=>[a,a]],
    add:['点 に メモ を足す', (a,b)=>[a+b]],
    take:['点 から メモ を引く', (a,b)=>[a-b]],
    clear:['メモ を 0 にする', a=>[a,0]],
    use:['メモ を 1 減らす', (a,b)=>[a,b-1]],
    call:['作戦を呼ぶ',1],
    repeat:['作戦を 3 回呼ぶ',3],
    behind:['点 ＜ メモ なら作戦',1,(a,b)=>a<b],
    left:['メモ ＞ 0 なら作戦',1,(a,b)=>b>0],
    chase:['点 ＜ メモ なら作戦 ×3',3,(a,b)=>a<b],
    sweep:['メモ ＞ 0 なら作戦 ×3',3,(a,b)=>b>0]
  };
  // Each test contains [initial score, target score] or [score, memo, target score, target memo].
  // Codes are examples for the optional second hint. Acceptance depends on executing every test.
  const stages=[
    ['得点の箱','変数に数を入れる',
     '「点」は数を覚えておく箱。こういう箱を変数というよ。ヒットで今の点を1点増やそう。',
     'inc zero', '1', [[2,3],[5,6]],
     '1 キーで「点に1を足す」を入れて、Enter を押そう。',
     '変数に入った数を、命令で変えられた！'],
    ['新しい試合','代入してから足す',
     '前の試合の点が残っている！ 0 にもどして、1点を入れよう。今の命令は順番が逆だ。',
     'inc zero', '21', [[7,1],[4,1]],
     '1行目で Shift と ↓ をいっしょに押すと、命令が入れかわるよ。',
     '最初に0を入れて、前の試合の点を消せた。',{initial:'12'}],
    ['取り消しの１点','計算の順番を考える',
     '応援ポイントを2倍にした後、集計ミスの1点を引こう。初めの点がちがっても動くかな？',
     'dec inc twice','31', [[2,3],[4,7],[5,9]],
     '2点なら 2 × 2 で4点。最後に1を引いて3点だよ。',
     '元の点が変わっても「2倍してから1を引く」が使えた！'],
    ['先に足そう','途中の値を調べて直す',
     '1点を足してから2倍にしたい。今の作戦を Space で1行ずつ動かして、直してみよう。',
     'dec inc twice','23', [[2,6],[0,2],[3,8]],
     '「先に2倍」と「後で2倍」では結果が変わるよ。上下の行を入れかえよう。',
     '1行ずつ動かして途中の数を見ると、まちがいを探しやすいね。',{initial:'32'}],
    ['追加点を送れ','二つの変数を使う',
     '「メモ」も数を覚える箱だよ。メモの分だけ点を増やしてから、メモを0にしよう。',
     'clear add inc','21', [[2,3,5,0],[4,2,6,0]],
     '先にメモを消すと、何点足せばいいか分からなくなるよ。',
     '二つの変数を使って、たまった点をまとめて送れた。'],
    ['記録を残そう','元の数を別の箱に写す',
     '今の点をメモに写してから、点に1を足そう。初めに入っていたメモは書きかえていいよ。',
     'inc add save','31', [[3,0,4,3],[2,9,3,2]],
     '「写す」と元の点はそのまま。点を増やすより前に記録を残そう。',
     '前の点をメモに残したまま、今の点を変えられた！'],
    ['リードは何点？','二つの変数で引き算',
     'メモは相手の点。点から相手の点を引き、リードの大きさをメモにも写そう。',
     'save take add clear','21', [[8,3,5,5],[6,4,2,2],[7,7,0,0]],
     '引き算した結果は「点」に入るよ。次の行でその数を使おう。',
     '計算した結果を次の命令で使い、点差を記録できた。'],
    ['３倍の応援団','変数でかけ算を作る',
     '最初の点をメモに残そう。その点の3倍に、応援のおまけを1点加えて完成だ！',
     'inc twice save add','3241', [[2,0,7,2],[4,1,13,4],[0,3,1,0]],
     '3倍は「2倍 ＋ 元の点」。元の点をメモに写してから、2倍にしよう。',
     '命令を組み合わせて、3倍する計算を作れた！'],
    ['作戦を呼ぼう','命令のまとまりを再利用',
     '「作戦」は命令をまとめたもの。呼ぶたびに上から順に動くよ。下の作戦を2回呼ぼう。',
     'inc call twice','22', [[0,6],[2,14]],
     '作戦の中身は「1を足す → 2倍」。作戦を2回呼べば、合わせて4行分の仕事になるよ。',
     '同じ命令を何度も書かずに、作戦にまとめて使えた。',{fixed:['inc','twice'],need:'call'}],
    ['作戦を作ろう','自分で手順をまとめる',
     '「2倍 → 1を足す」をひとつの作戦にしよう。試合ではその作戦を2回呼び出すよ。',
     'inc twice call','2133', [[1,7],[3,15],[0,3]],
     '上の2行が作戦の中身。試合が始まると下の「実行」から動くよ。',
     '自分で作った手順を呼び出せた。こうしたまとまりを関数ともいうよ。',{body:2,need:'call'}],
    ['３打席の集計','作戦をくり返す',
     '1打席ごとに点を2増やし、メモの残り打席を1減らすよ。3打席分をまとめて動かそう。',
     'use two repeat inc','213', [[0,3,6,0],[4,5,10,2]],
     '上に「2点を足す」と「メモを1減らす」。実行には3回呼ぶ命令を入れよう。',
     '二つの変数を、同じくり返しの中で動かせた！',{body:2,need:'repeat'}],
    ['同点に追いつけ','条件に合うときだけ動く',
     'メモは相手の点。「点 ＜ メモ」は負けているという意味。負けている時だけ1点足そう。',
     'call behind two inc','42', [[2,3,3,3],[4,4,4,4],[5,1,5,1]],
     '1点を足す作戦を作り、実行で条件をつけよう。同点のときは動かさないよ。',
     '負けている時だけ実行する条件分けができた。',{body:1,need:'behind'}],
    ['最後の走者','条件つきの処理を直す',
     'メモは走者の数。走者がいれば、点を1増やして走者を1減らそう。今のコードでは走者が0人でも動いてしまう。',
     'inc use left call','123', [[1,1,2,0],[0,0,0,0],[2,3,3,2]],
     '「メモ ＞ 0」は走者がいるという意味。最後の行だけを変えよう。',
     '0人のテストで、条件のつけ忘れを発見した！',{initial:'124',body:2,need:'left'}],
    ['ぴたりで止まれ','くり返すたびに条件を調べる',
     '相手の点はメモ。最大3回、まだ負けていたら1点ずつ足してね。毎回、条件を調べ直すよ。',
     'inc repeat chase two','13', [[2,3,3,3],[1,4,4,4],[4,2,4,2]],
     '「なら作戦 ×3」は条件を調べるところから3回。追いついた後は足さないよ。',
     'くり返すたびに条件を確かめ、必要な時だけ動かせた。',{body:1,need:'chase'}],
    ['サヨナラの一打','くり返しの後にもう一手',
     '相手の点はメモ。最大3回で同点まで1点ずつ追いついて、最後に1点だけ勝ちこそう。',
     'two chase inc repeat','323', [[1,4,5,4],[2,2,3,2],[0,1,2,1]],
     '同点までの作戦が終わったら、実行の次の行に「1を足す」を入れよう。',
     '最後の1点をくり返しの外に置いて、サヨナラ勝ち！',{body:1,need:'chase'}],
    ['日本一のプログラム','変数・条件・くり返しの総仕上げ',
     'メモは残りチケット。1枚を2点にかえる作戦を作り、最大3回、残りがあれば使おう。さらに全員に1点！',
     'use inc two repeat sweep','3152', [[1,3,8,0],[4,0,5,0],[2,1,5,0]],
     '作戦の中で2点を足し、メモを1減らす。実行で残りを毎回調べ、最後の1点は別の行に！',
     '関数、変数、条件、くり返しを組み合わせて3つのテストを通過。賢太郎、優勝だ！',{body:2,need:'sweep'}]
  ].map(([name,desc,task,keys,example,tests,hint,learn,extra])=>({
    name,desc,task,keys:keys.split(' '),example,hint,learn,body:0,initial:'',...extra,
    tests:tests.map(t=>t.length===2?[t[0],null,t[1],null]:t)
  }));
  const isCall=op=>typeof ops[op][1]==='number';
  const decode=(st,code)=>code.map(k=>st.keys[+k-1]);
  function validate(st,lines){
    for(let i=0;i<lines.length;i++){
      if(!lines[i])return [i,(i+1)+'行目が空だよ。数字キーで命令を入れよう。'];
      if(i<st.body&&isCall(lines[i]))return [i,'作戦の中には計算を入れよう。呼び出すのは「実行」の行だよ。'];
    }
    if(st.need&&!lines.includes(st.need))return [st.body,'今回の目標は「'+ops[st.need][0]+'」を使うことだよ。'];
    return null;
  }
  function simulate(st,lines){
    // Build an execution trace first, so step and continuous play show the same transitions.
    const actions=[],proc=st.fixed||lines.slice(0,st.body);
    for(let test=0;test<st.tests.length;test++){
      const [a,b,goal,target]=st.tests[test];
      let score=a,memo=b;
      function push(line,text,kind='step'){actions.push({line,text,test,score,memo,kind})}
      function change(op,line,part){
        const [label,calc]=ops[op], [x,y=memo]=calc(score,memo);
        const detail=label.startsWith('メモ')?'メモ　'+memo+' → '+y:'点　'+score+' → '+x;
        score=x;memo=y;
        push(line,part+label+'　｜　'+detail);
      }
      push(-1,'テスト '+(test+1)+'　初めの数をセット。','start');
      for(let i=st.body;i<lines.length;i++){
        const op=lines[i];
        if(!isCall(op)){change(op,i,'');continue}
        const [label,count,cond]=ops[op];
        for(let t=0;t<count;t++){
          const part=count>1?(t+1)+'回目　':'';
          const ok=!cond||cond(score,memo);
          const compare=cond?(op==='chase'||op==='behind'?score+' ＜ '+memo:memo+' ＞ 0')+'　':'';
          push(i,part+compare+(ok?'作戦を呼ぶ！':'条件に合わないのでとばすよ。'));
          if(ok)proc.forEach((p,n)=>change(p,st.fixed?-2:n,part));
        }
      }
      const ok=score===goal&&memo===target;
      const diff=score!==goal?'点が '+score+'。目標は '+goal:'メモが '+memo+'。目標は '+target;
      push(-1,ok?'テスト '+(test+1)+' 合格！　目標どおりの数になった。':diff+' だよ。命令を直してみよう。',ok?'pass':'fail');
      if(!ok)break;
    }
    return actions;
  }
  function mount(root,{level,fx,finish}){
    const st=stages[level],size=st.example.length,dual=st.tests[0][1]!==null;
    const preset=()=>Array.from({length:size},(_,i)=>st.initial[i]||'');
    let code=preset(),cursor=0,hints=0,misses=0,dead=false,mode='edit',timer=null,step=0,trace=[];
    let msg=st.initial?'Enter で試すか、↑ ↓ で直す行を選ぼう。':'数字キーで黄色い行に命令を入れよう。',tone='';
    let current=null;
    const data=(a,b)=>dual?a+' ／ '+b:String(a);
    const kbd=k=>'<kbd>'+k+'</kbd>';
    function draw(){
      if(dead)return;
      const lines=decode(st,code),test=current?.test??0;
      const [a,b,goal,target]=st.tests[test],active=current?.line??-1;
      const boxes=[['点',current?.score??a,goal],['メモ',current?.memo??b,target]].slice(0,dual?2:1);
      const meter=boxes.map(([label,val,want])=>'<div class="cl-box"><b>'+label+'</b><strong>'+val+'</strong><span>目標 <b>'+want+'</b></span></div>').join('');
      const rows=st.tests.map(([x,y,g,m],i)=>{
        const passed=current&&(test>i||test===i&&current.kind==='pass'),failed=current&&test===i&&current.kind==='fail';
        return '<div class="cl-row '+(passed?'cl-pass':failed?'cl-fail':i===test?'cl-now':'')+'"><b>'+ (passed?'○ ':failed?'× ':i===test?'▶ ':'')+'テスト '+(i+1)+'</b><span>'+data(x,y)+'</span><span>→</span><span>'+data(g,m)+'</span></div>';
      }).join('');
      const chips=st.keys.map((op,i)=>'<span class="cl-chip '+(isCall(op)?'cl-fn':ops[op][0].startsWith('メモ')?'cl-memo':'')+'">'+kbd(i+1)+ops[op][0]+'</span>').join('');
      const program=lines.map((op,i)=>{
        const label=op?ops[op][0]:'数字を押して命令を入れる';
        const status=active===i?'cl-lit':mode==='edit'&&i===cursor?'cl-edit':'';
        const group=st.body||st.fixed?(i<st.body?'作戦':'実行'):'命令';
        return '<div class="cl-line '+status+' '+(op?'':'cl-blank')+'"><b>'+group+' '+(i+1)+'</b><span>'+(op?kbd(code[i]):'')+label+'</span></div>'
      }).join('');
      const fixed=st.fixed?'<div class="cl-fixed '+(active===-2?'cl-lit':'')+'">作戦　'+st.fixed.map(o=>ops[o][0]).join(' → ')+'</div>':'';
      const run=mode==='auto'?'自動実行中':mode==='step'?'１行ずつ実行中':mode==='win'?'全テスト合格！':'命令を作ろう';
      const keys=mode==='edit'?kbd('↑ ↓')+' 行を選ぶ　'+kbd('Shift')+' ＋ '+kbd('↑ ↓')+' 行を入れかえ<br>'+kbd('Backspace')+' １行消す　'+kbd('Delete')+' 全消し　'+kbd('R')+' 最初から':
        '実行を止めて直すときは '+kbd('R')+' を押そう。';
      root.innerHTML='<div class="cl-lab">'+
        '<section class="cl-left"><div class="cl-heading"><b>電光掲示板</b><span>テスト '+(test+1)+' / '+st.tests.length+'</span></div>'+
        '<p class="cl-task">'+st.task+'</p><div class="cl-led">'+meter+'</div>'+
        '<div class="cl-tests"><div class="cl-row cl-label"><span>'+(dual?'点 ／ メモ':'点')+'</span><span>初め</span><span></span><span>目標</span></div>'+rows+'</div>'+
        '<div role="status" class="cl-msg cl-'+tone+'">'+msg+'</div></section>'+
        '<section class="cl-right"><div class="cl-heading"><b>'+run+'</b><span>'+kbd('H')+' ヒント</span></div>'+
        '<div class="cl-chips">'+chips+'</div>'+fixed+'<div class="cl-prog">'+program+'</div>'+
        '<div class="cl-editkeys">'+keys+'</div>'+
        '<div class="cl-run">'+kbd('Enter')+(mode==='step'?'続ける':'実行')+'　'+kbd('Space')+(mode==='auto'?'一時停止':'１行ずつ')+'</div></section></div>';
    }
    function cancel(){
      clearTimeout(timer);timer=null;mode='edit';step=0;trace=[];current=null;
    }
    function advance(){
      if(dead||mode==='edit'||mode==='win')return;
      const action=trace[step++];
      current=action;msg=action.text;tone='';
      if(action.kind==='fail'){
        misses++;mode='edit';tone='bad';fx('miss');
      }else if(action.kind==='pass'){
        tone='good';fx('hit');
        if(step===trace.length){
          mode='win';draw();
          const stars=hints>=2||misses>3?1:hints||misses>1?2:3;
          timer=setTimeout(()=>{
            if(dead)return;
            dead=true;finish({score:Math.max(250,1000-50*misses-100*hints),stars,detail:st.learn,title:'全テスト合格！'});
          },760);
          return;
        }
      }else if(action.kind==='step')fx('click');
      draw();
      if(mode==='auto')timer=setTimeout(advance,action.kind==='pass'?650:action.kind==='start'?260:400);
    }
    function run(auto){
      clearTimeout(timer);timer=null;
      if(mode==='auto'){
        if(!auto){mode='step';draw()}
        else timer=setTimeout(advance,60);
        return;
      }
      if(mode==='edit'){
        cancel();
        const lines=decode(st,code),error=validate(st,lines);
        if(error){[cursor,msg]=error;tone='bad';fx('miss');draw();return}
        trace=simulate(st,lines);
      }
      mode=auto?'auto':'step';advance();
    }
    function key(e){
      if(dead||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return false;
      const k=e.key==='Spacebar'?' ':e.key;
      const digit=/^[1-9]$/.test(k),dir=k==='ArrowUp'?-1:k==='ArrowDown'?1:0;
      if(!digit&&!dir&&!['Enter',' ','Backspace','Delete','r','R','h','H'].includes(k))return false;
      if(e.repeat||mode==='win')return true;
      if(k==='r'||k==='R'){
        const stop=mode!=='edit';
        cancel();cursor=0;if(!stop)code=preset();
        tone='';msg=stop?'実行を止めたよ。命令を直そう。':'最初の命令にもどしたよ。';
        draw();return true;
      }
      if(k==='Enter'||k===' '){run(k==='Enter');return true}
      if(mode!=='edit')return true;
      current=null;tone='';
      if(k==='h'||k==='H'){
        hints=Math.min(2,hints+1);tone='hint';
        msg=hints===1?st.hint+'　もう一度 H で例。':'命令の例　'+st.example.split('').join(' → ')+'　上から順に入れてみよう。';
      }else if(dir){
        const dest=Math.min(size-1,Math.max(0,cursor+dir));
        if(e.shiftKey)[code[cursor],code[dest]]=[code[dest],code[cursor]];
        cursor=dest;msg='黄色い行は数字キーで書きかえられるよ。';fx('click');
      }else if(k==='Delete'||k==='Backspace'){
        if(k==='Delete'){code.fill('');cursor=0}
        else{if(cursor&&!code[cursor])cursor--;code[cursor]=''}
        msg='命令を消したよ。数字で入れ直そう。';fx('click');
      }else{
        const op=st.keys[+k-1];
        if(!op||cursor<st.body&&isCall(op)){
          tone='bad';msg=op?'「作戦」には計算を入れよう。呼び出しは下の「実行」に入れるよ。':'上にある命令の番号を押そう。';
          fx('miss');
        }else{
          code[cursor]=k;
          if(cursor<size-1)cursor++;
          else if(code.includes(''))cursor=code.indexOf('');
          msg=code.includes('')?'空いた行にも命令を入れよう。':'Enter で全テストに挑戦。Space で１行ずつ確認できるよ。';fx('ok');
        }
      }
      draw();return true;
    }
    draw();return {key,destroy(){dead=true;cancel()}};
  }
  window.CodeLab={levels:stages.map(({name,desc})=>({name,desc})),mount};
})();
