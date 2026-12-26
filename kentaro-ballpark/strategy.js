/* 賢太郎のタイピング甲子園 / 走塁プログラム */
(() => {
  'use strict';
  // Each test lists the bases with a ball. On the second test only the field changes.
  const stages = [
    {name:'はじめの一歩',desc:'走る命令で一塁へ',from:0,to:1,tests:[[]],max:1,
     task:'数字の 1 を押して、Enter で実行しよう。',tip:'命令はコンピューターへのお願い。1 を押すと「走る」が作戦に入るよ。',
     learn:'「走る」の命令で一塁に着いた！',solution:'1'},
    {name:'二塁打をねらえ',desc:'命令を順番に並べる',from:0,to:2,tests:[[2]],max:2,
     task:'次の塁にボールがあれば、すべりこもう！',tip:'一塁にはボールがない。二塁にはボールがある。命令を上から順番に入れよう。',
     learn:'上から順番に実行して、二塁打！',solution:'12'},
    {name:'作戦を直せ',desc:'まちがった命令を直す',from:0,to:3,tests:[[1,3]],max:3,initial:'211',
     task:'まちがいが一つ。実行して、見つけて直そう。',tip:'三塁にはボールがあるよ。Backspace で最後の命令を消して、2 を押そう。',
     learn:'まちがいを直す「デバッグ」に成功！',solution:'212'},
    {name:'一気にホームへ',desc:'同じ命令を３回くり返す',from:1,to:4,tests:[[]],max:2,repeat:3,
     task:'一塁からあと３つ。命令は２つまで！',tip:'3 を押して「くり返す」を入れよう。その下の命令が３回くり返されるよ。',
     learn:'くり返しを使って、２行で３つ進んだ！',solution:'31'},
    {name:'ワンツー走塁',desc:'二つの命令をくり返す',from:0,to:4,tests:[[2,4]],max:3,repeat:2,
     task:'前半と後半で同じ動きができそうだ。',tip:'一塁・二塁と、三塁・ホームのボールの並びに注目。２つの命令をセットでくり返そう。',
     learn:'二つの命令をセットでくり返せた！',solution:'312'},
    {name:'もしボールが…',desc:'条件で動きを切りかえる',from:1,to:2,tests:[[2],[]],max:3,branch:true,
     task:'ボールあり・なしの両方で二塁に進もう。',tip:'4 を押して「もし」を入れよう。ボールがある時、ない時の順に動きを決めてね。',
     learn:'「もし」で二つの動きを使い分けた！',solution:'421'},
    {name:'四つのベース',desc:'くり返しと条件を組み合わせる',from:0,to:4,tests:[[1,3,4],[2,3]],max:4,repeat:4,branch:true,
     task:'ボールの場所を変えて２回。同じ作戦で走れ！',tip:'毎回、次の塁のボールを見て決めよう。「くり返す」の中に「もし」を置けるよ。',
     learn:'条件を４回調べて、２回とも生還！',solution:'3421'},
    {name:'逆転のホームイン',desc:'最初の一歩と残り３つを分ける',from:0,to:4,tests:[[2,4],[3]],max:5,repeat:3,branch:true,
     task:'一塁はいつも空いている。残り３つはどうする？',tip:'初めに「走る」を１回だけ入れよう。その下で残り３回の動きをまとめて考えよう。',
     learn:'最初の一歩とくり返しを分けて大逆転！',solution:'13421'}
  ];
  const baseName = ['ホーム','一塁','二塁','三塁','ホーム'];
  const pts = [[192,223],[305,138],[192,53],[79,138],[192,223]];
  const labels = [[192,248],[349,140],[136,28],[35,140],[192,248]];
  const dots = [[226,212],[304,164],[225,63],[80,164],[226,212]];
  const yes = 'すべる', no = '走る';
  const words = stage => ({'1':no,'2':yes,'3':stage.repeat+'回くり返す','4':'もしボールが…'});
  const p = (n,w=2)=>String(n).padStart(w,'0');
  const runner=TigerArt('run');
  const ball=BallArt;
  const ballIcon = '<svg aria-hidden="true" width="22" height="22" viewBox="-12 -12 24 24">'+ball+'</svg>';
  function field(st){
    let fills='';
    for(let i=-5;i<10;i++)fills+='<path d="M'+(i*76)+' 0h38l-174 269h-38Z" fill="#10985e"/>';
    for(let i=0;i<95;i++)fills+='<path d="M'+((i*233)%383)+' '+((i*227)%267)+'h3v2h-3Z" fill="#60cf6a" opacity=".44"/>';
    const border = 'M192 223 305 138 192 53 79 138Z';
    let arrows='',bases='';
    for(let i=st.from+1;i<=st.to;i++){
      const [x,y]=pts[i], [a,b]=pts[i-1];
      arrows+='<g data-path="'+i+'" transform="translate('+((a+x)/2)+' '+((b+y)/2)+') rotate('+(Math.atan2(y-b,x-a)*180/Math.PI)+')" fill="#ffe140" stroke="#6b391d" stroke-linejoin="round" stroke-width="2"><path d="M-10-7h6l6 7-6 7h-6l6-7Z M0-7h6l6 7-6 7H0l6-7Z"/></g>';
    }
    for(let i=1;i<=4;i++){
      const [x,y]=pts[i], [a,b]=labels[i], active = i===st.to;
      const txt = baseName[i], width = i===4?72:52;
      const left = a;
      bases+='<g transform="translate('+x+' '+y+')"><path d="'+(i===4?'M-10-7H10V4L0 12-10 4Z':'M-12 0 0-10 12 0 0 10Z')+'" stroke="#8a4d2d" stroke-width="2" fill="#fffcec"/></g>';
      bases+='<g transform="translate('+left+' '+b+')"><rect x="'+(-width/2)+'" y="-13" width="'+width+'" height="26" fill="'+(active?'#ffe145':'#064f45')+'" rx="3" stroke="'+(active?'#522e19':'none')+'" stroke-width="2"/><text y="5.5" fill="'+(active?'#112039':'white')+'" font-size="16" text-anchor="middle" font-weight="900">'+txt+'</text></g>';
    }
    return '<svg class="st-map" role="img" aria-label="野球場" viewBox="0 0 384 269" xmlns="http://www.w3.org/2000/svg"><rect width="384" height="269" fill="#0e8659"/>'+fills+
      '<path d="M0 79 192 223 384 79" fill="none" stroke="#e9ffe0" stroke-width="3"/>'+
      '<path d="'+border+'" stroke-linejoin="round" stroke="#0b7545" fill="#0b7545" stroke-width="37"/>'+
      '<path d="'+border+'" stroke-linejoin="round" stroke="#cf7842" fill="none" stroke-width="32"/>'+
      '<path d="'+border+'" stroke-linejoin="round" stroke="#efa45e" fill="none" stroke-width="27"/>'+
      '<path d="'+border+'" stroke="#ffe3b1" stroke-width="2" fill="none"/>'+
      '<ellipse cx="192" cy="139" rx="27" ry="17" fill="#c27639"/><ellipse cx="192" cy="136" rx="27" ry="17" fill="#efa45e"/><path d="M180 134h24v5h-24z" fill="#ffefd0"/>'+
      arrows+bases+'<g class="st-balls"></g><g class="st-player"><ellipse cx="0" cy="0" rx="17" ry="5" fill="#06142b" opacity=".4"/><g class="st-motion"><g transform="translate(-27 -49) scale(.27)" shape-rendering="geometricPrecision">'+runner+'</g></g></g></svg>';
  }
  // A repeat encloses the rest of the program. An if consumes exactly two movement commands.
  function compile(st,code,test){
    const seq=[];
    const loop=code.indexOf('3'),branch=code.indexOf('4');
    let pos=st.from;
    const balls=st.tests[test];
    const fail=(msg,n)=>({seq,msg,n});
    if(!code.length)return fail('先に命令を選んで入れよう。',-1);
    if(loop===code.length-1)return fail('くり返す命令を下に入れよう。',loop);
    if(branch>=0 && branch+2>=code.length)return fail('「ある時」と「ない時」の両方に命令を入れよう。',branch);
    const repeats=loop<0?1:st.repeat;
    for(let r=1;r<=repeats;r++){
      for(let i=r===1?0:loop+1;i<code.length;i++){
        if(i===loop)continue;
        if(pos===st.to)return fail('目標を通りすぎるよ。命令を短くしてみよう。',i);
        const guarded=balls.includes(pos+1);
        const pick=i===branch ? i+(guarded?1:2) : i;
        const slide=code[pick]==='2';
        const err=guarded!==slide;
        seq.push({pos:++pos,at:pick,branch:i===branch,slide,round:i>loop&&loop>=0?r:0,err});
        if(err)return fail(baseName[pos]+(guarded?'はボールあり！ 「すべる」に変えよう。':'はボールなし。「走る」で進もう。'),pick);
        if(i===branch)i+=2;
      }
    }
    if(pos<st.to)return fail('あと'+(st.to-pos)+'つ先が目標。命令を見直してみよう。',-1);
    return {seq};
  }
  function mount(root,{level=0,finish,fx=()=>{}}){
    const st=stages[level];
    const tags=words(st);
    const actions=['1',...(level===0?[]:['2']),...(st.repeat?['3']:[]),...(st.branch?['4']:[])];
    let code=st.initial||'', mode='edit',test=0,at=-1, timer=null,hints=0,submitted=false;
    const cap = st.from===0 && st.to===4?'ホームを１周':baseName[st.from]+'から'+baseName[st.to]+'へ';
    const cmdKey=i=>'<span class="st-add st-t'+i+'" data-st="'+i+'"><kbd>'+i+'</kbd><span>'+tags[i]+'</span></span>';
    root.innerHTML='<div class="st-wrap">'+
      '<section class="st-left"><div class="st-title"><b>'+cap+'</b><span class="st-test"></span></div><div class="st-task">'+st.task+'</div>'+
      '<div class="st-frame">'+field(st)+'</div>'+
      '<div class="st-rule">'+(level===0?'黄色のしるしが進む方向だよ。':'<span>'+ballIcon+'あり＝すべる</span><span>なし＝走る</span>')+'</div>'+
      '<div class="st-call" aria-live="polite"></div></section>'+
      '<section class="st-right"><div class="st-row"><strong>数字キーで命令を入れよう</strong><span class="st-guide" data-st="hint"></span></div>'+
      '<div class="st-palette">'+actions.map(cmdKey).join('')+'</div>'+
      '<div class="st-row st-head"><strong>作戦 <span class="st-count"></span></strong><div><span class="st-guide" data-st="undo"><kbd>Backspace</kbd>１つ消す</span><span class="st-guide" data-st="clear"><kbd>Delete</kbd>全消し</span></div></div>'+
      '<ol class="st-prog" aria-label="命令の順番"></ol><div class="st-play" data-st="play"></div></section></div>';
    const q=s=>root.querySelector(s);
    const board=q('.st-map'), prog=q('.st-prog'), msg=q('.st-call'), play=q('.st-play'), player=q('.st-player'), motion=q('.st-motion');
    const guide=key=>q('[data-st="'+key+'"]');
    const coord=i=>'translate('+pts[i][0]+'px,'+pts[i][1]+'px)';
    function setField(){
      const balls=st.tests[test];
      q('.st-test').textContent=st.tests.length>1?'テスト '+(test+1)+' / '+st.tests.length:'';
      q('.st-balls').innerHTML=balls.map(t=>'<g transform="translate('+dots[t].join(' ')+') scale(1.2)"><circle r="13" fill="#f34537" stroke="#fff" stroke-width="1.5"/>'+ball+'</g>').join('');
      board.setAttribute('aria-label',cap+'。ボールのある塁は'+(balls.length?balls.map(n=>baseName[n]).join('、'):'なし')+'。');
      player.classList.remove('st-move');
      player.style.transform=coord(st.from);
      motion.style.transform='none';
      for(const el of board.querySelectorAll('[data-path]'))el.setAttribute('fill','#ffe140');
    }
    function tell(text,type=''){
      msg.textContent=text;
      msg.dataset.kind=type;
    }
    function resetView(){
      at=-1;test=0;mode='edit';setField();
    }
    function allowed(id){
      const k=code.indexOf('4');
      if(mode!=='edit'||code.length>=st.max)return false;
      if(id==='3')return !code.includes('3') && code.length+2<=st.max && (k===-1||k+3<=code.length);
      if(id==='4')return k===-1 && code.length+3<=st.max;
      return true;
    }
    function render(){
      const loop=code.indexOf('3'),branch=code.indexOf('4');
      let html='';
      for(let i=0;i<st.max;i++){
        const id=code[i];
        const inside=loop>=0 && i>loop;
        const cond=branch>=0 && i>branch && i<=branch+2;
        const keyword=cond?(i===branch+1?'ある時':'ない時'):'';
        const ghost=(i===code.length || cond)?(cond?'動きを選ぼう':inside?'くり返す命令を入れよう':'ここに命令を入れよう'):'';
        html+='<li class="'+(inside?'st-in ':'')+(cond?'st-cond ':'')+(i===at?(mode==='run'?'st-now':'st-oops'):'')+'"><span class="st-num">'+p(i+1)+'</span>'+
          (keyword?'<span class="st-if">'+keyword+'</span>':'')+
          (id?'<span class="st-chip st-t'+id+'">'+(id==='3'?'この下を '+tags[id]:tags[id])+'</span>':'<span class="st-empty">'+ghost+'</span>')+'</li>';
      }
      prog.innerHTML=html;
      q('.st-count').textContent=code.length+' / '+st.max;
      for(const id of actions)guide(id).dataset.dim=String(!allowed(id));
      for(const k of ['undo','clear'])guide(k).dataset.dim=String(!code.length||mode!=='edit');
      guide('hint').dataset.dim=String(mode!=='edit');
      guide('hint').title=hints?'答えを見ると星１つでクリア':'ヒントを使うと星２つでクリア';
      guide('hint').innerHTML='<kbd>H</kbd>'+(hints>=1?'答えを見る':'ヒント');
      play.innerHTML='<kbd>Enter</kbd>'+(mode==='run'?'で止める':mode==='won'?'で結果を見る':'で実行する');
      play.dataset.mode=mode;
    }
    function delay(fn,ms){timer=setTimeout(()=>{if(mode==='run')fn();},ms);}
    function run(){
      const {seq,msg:problem,n}=compile(st,code,test);
      setField();
      let current=0;
      function step(){
        if(current===seq.length){
          if(problem){
            at=n;mode='edit';tell(problem,'miss');fx('miss');render();
          }else if(test+1<st.tests.length){
            tell('テスト１成功！ ボールの場所を変えてもう一度。','good');
            fx('hit');at=-1;render();
            delay(()=>{test++;run();},900);
          }else{
            mode='won';at=-1;fx('win');tell(st.learn,'good');render();
          }
          return;
        }
        const {at:index,pos,slide,branch,round,err}=seq[current++];
        at=index;
        const lines=[round?round+'回目':'',branch?(st.tests[test].includes(pos)?'ボールあり':'ボールなし'):'',baseName[pos]+'へ'+(slide?'すべりこむ':'走る')];
        tell(lines.filter(Boolean).join(' ｜ '));render();
        player.classList.add('st-move');
        player.style.transform=coord(pos);
        const dir=pos===2||pos===3?-1:1;
        motion.style.transform='scaleX('+dir+') rotate('+(slide?'-48':'12')+'deg)';
        fx('click');
        delay(()=>{
          motion.style.transform='scaleX('+dir+')';
          board.querySelector('[data-path="'+pos+'"]').setAttribute('fill',err?'#ff5e43':'#fff');
          if(!err)fx('ok');
          delay(step,240);
        },490);
      }
      if(seq.length)delay(step,240);
      else step();
    }
    function act(id){
      if(mode==='dead'||submitted)return;
      if(id==='play'){
        if(mode==='won'){
          submitted=true;
          const stars=3-hints;
          finish({stars,score:(level+1)*100+stars*100,detail:st.learn});
        }else if(mode==='run'){
          clearTimeout(timer);resetView();tell('スタートにもどったよ。命令を直して、もう一度！');render();
        }else{
          mode='run';test=0;at=-1;render();run();
        }
        return;
      }
      if(mode!=='edit')return;
      if(id==='hint'){
        hints=Math.min(2,hints+1);
        tell(hints===1?st.tip:'答えは '+Array.from(st.solution).join(' → ')+' の順だよ。Delete で全部消してから、数字を打とう。','hint');
        render();fx('click');return;
      }
      if(id==='undo'||id==='clear'){
        if(!code.length)return;
        code=id==='undo'?code.slice(0,-1):'';
      }else if(actions.includes(id)){
        if(!allowed(id)){
          tell('ここには入らないよ。Backspace で１つ消して、順番を見直そう。','miss');
          return;
        }
        code+=id;
      }else return;
      resetView();fx('click');
      const b=code.indexOf('4');
      if(b>=0 && code.length<b+3)tell('ボールが'+(code.length===b+1?'ある':'ない')+'時、どの動きにする？');
      else if(code.endsWith('3'))tell('ここから下は、ひとまとめで'+st.repeat+'回動くよ。');
      else if(code.length===st.max)tell('準備ＯＫ！ Enter で作戦を試そう。','good');
      else tell(code?'続きの命令を入れよう。':'数字キーで命令を入れよう。');
      render();
    }
    function key(e){
      if(mode==='dead'||e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return false;
      const id=({Enter:'play',Backspace:'undo',Delete:'clear',h:'hint',H:'hint'})[e.key]||e.key;
      if(!['play','undo','clear','hint',...actions].includes(id))return false;
      if(!e.repeat)act(id);
      return true;
    }
    setField();render();
    tell(level===2?'まずは Enter を押そう！ 止まった行を見てみよう。':st.branch?'「もし」で、次の塁のボールをチェックできるよ。':st.repeat?'「くり返す」は、その下に並べた命令をまとめて動かすよ。':'数字キーで命令を入れたら、Enter で実行！');
    return {key,destroy(){mode='dead';clearTimeout(timer);}};
  }
  window.Strategy={mount,levels:stages.map(({name,desc})=>({name,desc}))};
})();
