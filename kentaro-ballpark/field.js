/* PC key arcade. All selection, clipping and undo are local to the mock scoreboard. */
(function() {
  'use strict';
  const levels = [
    ['フライを取れ','左右キーで走ってスペースでつかむ'],
    ['内野の守り','上下左右に動いて一塁へ投げる'],
    ['ねらって送球','指示された塁を選んで送球'],
    ['ひと文字多い！','カーソル移動と Backspace'],
    ['応援メッセージ','Shift で大文字と記号を打つ'],
    ['背番号の変更','Shift と矢印キーで文字を選ぶ'],
    ['応援団のコール','文字のコピーと貼り付け'],
    ['逆転の大声援','元に戻す・全選択・コピーの総仕上げ']
  ].map(([name,desc])=>({name,desc}));
  const player = TigerArt('glove');
  const baseball = '<g transform="translate(8 8) scale(.72)">'+BallArt+'</g>';
  const bases = [[208,106],[128,44],[48,106]];
  const directions = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  const symbols = {ArrowLeft:'←',ArrowRight:'→',ArrowDown:'↓',ArrowUp:'↑',Space:'Space',Digit1:'1'};
  const baseNames = ['一塁','二塁','三塁'], throws=['ArrowRight','ArrowUp','ArrowLeft'];
  const routes = [[[6,2,0],[3,2,0],[5,2,0]],[[5,1,0],[2,3,0],[6,2,0]],[[2,1,1],[5,3,2],[7,1,0]]];
  const tasks = [
    [['HANNSHIN','HANSHIN'],['HITTT!','HIT!']],
    [['KENTAR','KENTARO!'],['GO','GO K!']],
    [['TORA 12','TORA 5'],['KENTARO 32','KENTARO 7']],
    [['GO!','GO!GO!GO!']],
    [['TO','TORA!TORA!']]
  ];
  const stars = n => n===0?3:n<=3?2:1;
  function outfield() {
    const crowd={};
    let pitch='', marks='';
    for(let y=0;y<6;y++)for(let x=0;x<53;x++){
      const i=(x*17+y*23+x*y*13+(x^y)*7)%11;
      const hue=['#fff','#fbe833','#e89e25','#77bbd9','#ffdc32','#132a4a','#fff','#fcdf3b','#2195cc','#234368','#f65439'][i];
      crowd[hue]=(crowd[hue]||'')+'M'+(5*x-2+y%2*2)+' '+(y*4+1)+'h3v3h-3Z';
    }
    const seats=Object.keys(crowd).map(h=>'<path fill="'+h+'" d="'+crowd[h]+'"/>').join('');
    for(let i=-3;i<10;i++)pitch+='<path fill="#4ec36c" d="M'+(i*40)+' 30h20l-90 154h-20Z"/>';
    for(let y=0;y<5;y++)for(let x=0;x<9;x++)marks+='<path d="M'+(31+x*24)+' '+(64+y*21)+'h2v2h-2Z" opacity=".55" fill="#fff"/>';
    return '<rect width="256" height="184" fill="#159e66"/>'+pitch+
      '<rect width="256" height="34" fill="#0c304a"/>'+seats+
      '<path fill="#188260" d="M0 25h256v11H0z"/><path stroke="#edca45" stroke-width="2" d="M0 25h256"/>'+
      '<path d="M0 2h256M0 16h256" stroke="#153556" opacity=".3"/>'+
      '<path d="M0 62L128 166L256 62M48 106L128 44L208 106" fill="none" stroke="#c1763f" stroke-width="19"/>'+
      '<path d="M0 62L128 166L256 62M48 106L128 44L208 106" fill="none" stroke="#dd995d" stroke-width="16"/>'+
      '<ellipse cx="128" cy="106" rx="19" ry="11" fill="#d78f4a"/><path fill="#fff3c6" d="M123 105h10v2h-10Z"/>'+
      '<path d="M0 70L128 170L256 70M48 106L128 44L208 106" fill="none" stroke="#ffffda" stroke-width="1.5"/>'+
      '<path fill="#fff" stroke="#745136" stroke-width="1" d="M120 162h16v6l-8 5-8-5Z"/>'+marks;
  }
  const field=outfield();
  function mount(root,{level,finish,fx}) {
    const L=level, isField=L<3, rounds = isField?routes[L]:tasks[L-3], total=rounds.length;
    const mod = /Mac/.test(navigator.platform||'')?'⌘':'Ctrl';
    const modText = mod==='⌘'?'Command':'Ctrl';
    let dead=false,busy=false,turn=0,miss=0,tip='',timer;
    let x=4,y=2,caught=false,throwing=false,base=-1;
    let start,goal,str,pos,anchor,clip='',hist=[],guide,selectedKeys;
    const name=(k)=>k==='Ctrl'?mod:(symbols[k]||k);
    const schedule=(fn,delay)=>{clearTimeout(timer);timer=setTimeout(()=>{if(!dead)fn()},delay)};
    function prepare(){
      if(!isField){
        [start,goal]=rounds[turn];
        str=start; pos=anchor=str.length;
        if(L===7)hist=['TORA!','TORA'];
        clip='';
      }
      base=-1; caught=throwing=busy=false; tip='';
      render();
    }
    function fail(message) {miss++;tip=message;fx('miss');render()}
    function win(){
      busy=true;tip='';fx('hit');render();
      schedule(()=>{
        if(++turn<total)prepare();
        else {
          dead=true;
          finish({stars:stars(miss),score:Math.max(500,1000-50*miss),
            detail:isField?(L===0?'フライを3球キャッチ！':'3球連続で守り切った！'):[
             '打ち間違いを2か所直した！','大文字と記号でエールを送った！','背番号を2人分、書きかえた！',
             'コピーした声援が3倍になった！','元に戻して応援を2倍にした！'
            ][L-3]});
        }
      },isField?740:650);
    }
    function fieldPrompt() {
      const [a,b,dest]=rounds[turn];
      const dx=a-x,dy=b-y;
      const seek=dx?(dx>0?'ArrowRight':'ArrowLeft'):(dy>0?'ArrowDown':'ArrowUp');
      if(busy)return [throwing?'アウト！':'ナイスキャッチ！','',[]];
      if(!caught&&(dx||dy))return ['ボールを追おう！','黄色い輪まで '+name(seek)+' にあと'+(Math.abs(dx)||Math.abs(dy))+'マス。',[seek]];
      if(!caught)return ['今だ、つかめ！','スペースキーを押してキャッチ。',['Space']];
      if(base!==dest)return [baseNames[dest]+'に投げよう！',name(throws[dest])+' で'+baseNames[dest]+'を選ぼう。',[throws[dest]]];
      return [baseNames[dest]+'へ送球！','Enter キーでボールを投げよう。',['Enter']];
    }
    function play(k){
      const [a,b,dest]=rounds[turn];
      if(!caught&&directions[k]) {
        const [dx,dy]=directions[k];
        if(!L&&dy)return fail('この回は左右だけで動こう。');
        if(x+dx<0||x+dx>8||y+dy<0||y+dy>4)return fail('そこは場外。反対に動こう！');
        x+=dx;y+=dy;fx('click');
      }else if(!caught&&k==='Space'){
        if(x!==a||y!==b)return fail('あと少し！ 輪の中に入ってからつかもう。');
        caught=true;
        if(!L)return win();
        if(L===1)base=dest;
        fx('ok');
      }else if(caught&&L===2&&throws.includes(k)) {
        base=throws.indexOf(k);fx('click');
      }else if(caught&&k==='Enter'){
        if(base!==dest)return fail('投げる先は'+baseNames[dest]+'だよ。');
        throwing=true;win();return;
      }else return fail(caught?'投げる塁をたしかめよう。':'まずはボールをつかもう。');
      render();
    }
    function ballpark() {
      const [a,b,dest]=rounds[turn], left=32+24*x, top=65+21*y, bx=32+24*a, by=65+21*b;
      const [tx,ty]=bases[dest];
      const plates=bases.map(([u,v],i)=>{
        const target=caught&&dest===i;
        return '<g transform="translate('+u+' '+v+')">'+
        (target?'<circle r="13" fill="#ffdf36" opacity=".7"/><circle r="12" fill="none" stroke="#fff" stroke-width="2"/>':'')+
        '<path d="M0 -7l9 7-9 7-9-7Z" fill="'+(base===i?'#31efff':'#fff')+'" stroke="#663c35"/>'+
        (caught?'<text font-size="9" text-anchor="middle" fill="#001837" y="3">'+(i+1)+'</text>':'')+'</g>';
      }).join('');
      const px=caught?left-9:bx,py=caught?top-2:by;
      return '<svg class="fld-park" viewBox="0 0 256 184" shape-rendering="crispEdges" role="img" aria-label="球場。'+guide[1]+'">'+field+plates+
       (!caught?'<ellipse cx="'+bx+'" cy="'+by+'" rx="12" ry="8" fill="#ffb400" stroke="#fff564" stroke-width="2"/>':'')+
       (caught&&!throwing?'<path d="M'+left+' '+top+'L'+tx+' '+ty+'" stroke="#fffb92" stroke-width="2.5" stroke-dasharray="4 3"/>':'')+
       '<g transform="translate('+left+' '+top+')"><ellipse cy="1" rx="13" ry="4" opacity=".32" fill="#001333"/>'+
       '<g transform="translate(-18 -33) scale(.18)" shape-rendering="geometricPrecision">'+player+'</g></g>'+
       '<g transform="translate('+(px-8)+' '+(py-14)+')">'+
         '<g class="'+(throwing?'fld-send':caught?'':'fld-bob')+'" style="--dx:'+(tx-px)+'px;--dy:'+(ty-py+6)+'px">'+baseball+'</g></g></svg>';
    }
    function selection() {return [Math.min(pos,anchor),Math.max(pos,anchor)]}
    function promptEditor() {
      const [lo,hi]=selection();
      const need=goal.at(-1),diff=goal.slice(str.length, str.length+1);
      if(busy)return ['球場にひびいた！','',[]];
      if(str===goal)return ['できた！','Enter キーで決定しよう。',['Enter']];
      if(L===3) {
        const target=turn?str.length-1:4;
        if(pos!==target){
          const k=pos>target?'ArrowLeft':'ArrowRight';
          return ['多い文字を消そう',name(k)+' で余分な「'+(turn?'T':'N')+'」のすぐ右へ。',[k]];
        }
        return ['ひと文字消そう','Backspace はカーソルの左を消すよ。',['Backspace']];
      }
      if(L===4){
        if(!goal.startsWith(str))return ['打ち直してみよう','Backspace で最後の文字を消そう。',['Backspace']];
        if(diff===' ')return ['すき間をあけよう','スペースキーで空白を入れよう。',['Space']];
        return [diff==='!'?'「!」を打とう':'大文字の「'+diff+'」を打とう','Shift を押しながら '+(diff==='!'?'1':diff)+' を押そう。',['Shift',diff==='!'?'Digit1':diff]];
      }
      if(L===5){
        if(lo===start.length-2&&hi===start.length)return ['数字を上書き！','Shift をはなして '+need+' を打とう。',[need]];
        if(hi!==str.length||lo<str.length-2)return ['右はしに戻ろう','Shift をはなして → を押そう。',['ArrowRight']];
        return ['背番号を選ぼう','Shift を押しながら ← をあと'+(lo-(str.length-2))+'回。',['Shift','ArrowLeft']];
      }
      if(hist.length)return ['文字が消えた！',modText+' と Z で元に戻そう。あと'+hist.length+'回。',['Ctrl','Z']];
      if(!clip&&str.slice(lo,hi)!==str){
        if(L===7)return ['全部選ぼう',modText+' を押しながら A を押そう。',['Ctrl','A']];
        if(hi!==str.length)return ['右はしに戻ろう','Shift をはなして → を押そう。',['ArrowRight']];
        return ['声援を選ぼう','Shift を押しながら ← をあと'+lo+'回。',['Shift','ArrowLeft']];
      }
      if(!clip)return ['声援をコピー！',modText+' を押しながら C を押そう。',['Ctrl','C']];
      if(lo!==hi||pos!==str.length)return ['右はしに移動','→ で選択をはずし、最後に移動しよう。',['ArrowRight']];
      return ['声援を貼り付けよう',modText+' と V で貼り付け。あと'+((goal.length-str.length)/clip.length)+'回。',['Ctrl','V']];
    }
    function edit(k,s,c) {
      const [lo,hi]=selection(), need=goal.at(-1);
      const clear=()=>{pos=anchor=str.length};
      if(str===goal){
        if(k==='Enter')return win();
        return fail('できているよ！ Enter で決定しよう。');
      }
      if(c&&k==='Z'&&hist.length){
        str=hist.pop();clear();
      }else if(hist.length)return fail('まず消えた文字を元に戻そう。');
      else if(k==='ArrowLeft'||k==='ArrowRight'){
        const sign=k==='ArrowLeft'?-1:1;
        if(L===4)return fail('最後の文字を直してみよう。');
        if(!s&&lo!==hi)pos=sign>0?hi:lo;
        else pos=Math.max(0,Math.min(str.length,pos+sign));
        if(!s||L===3)anchor=pos;
      }else if(L===3&&k==='Backspace'){
        if(!pos||str[pos-1] !==(turn?'T':'N')||(!turn&&pos>4))return fail('消すのは続いている「'+(turn?'T':'N')+'」だよ。');
        str=str.slice(0,pos-1)+str.slice(pos);
        anchor=--pos;
      }else if(L===4){
        if(k==='Backspace'){
          if(str.length===start.length)return fail('最初の文字は残しておこう。');
          str=str.slice(0,-1);
        }else if(['Space','Digit1','O','K'].includes(k)){
          if(!goal.startsWith(str))return fail('先に最後の文字を消そう。');
          str+=k==='Space'?' ':k==='Digit1'?(s?'!':'1'):s?k:k.toLowerCase();
          clear();
          if(!goal.startsWith(str))return fail('見本とちがうよ。最後の文字を直そう。');
        }else return fail('見本と同じように打ってみよう。');
        clear();
      }else if(L===5&&k===need&&!s){
        if(lo!==start.length-2||hi!==start.length)return fail('先に背番号を2文字選ぼう。');
        str=str.slice(0,lo)+k;clear();
      }else if(L>=6&&c&&k==='A'){
        anchor=str.length;pos=0;
      }else if(L>=6&&c&&k==='C'){
        if(lo!==0||hi!==str.length||clip)return fail('最初の声援を全部選んでからコピーしよう。');
        clip=str.slice(lo,hi);
      }else if(L>=6&&c&&k==='V'){
        if(!clip)return fail('まだコピーしていないよ。');
        if(lo!==hi||pos!==str.length)return fail('最後に移動してから貼り付けよう。');
        str+=clip;clear();
      }else return fail('光っているキーを試そう。');
      fx(str===goal?'ok':'click');render();
    }
    function signboard(){
      const [lo,hi]=selection();
      const show=s=>s.replaceAll(' ','&nbsp;');
      let line='';
      for(let i=0;i<=str.length;i++){
        if(pos===i)line+='<i class="fld-caret"></i>';
        if(i<str.length)line+='<span class="'+(i>=lo&&i<hi?'fld-mark':'')+'">'+show(str[i])+'</span>';
      }
      return '<div class="fld-stands"><div class="fld-board"><div class="fld-bvl">電光掲示板</div>'+
      '<div class="fld-led" aria-label="'+str+'">'+line+'</div>'+
      '<div class="fld-ref"><small>見本</small><b>'+show(goal)+'</b></div></div>'+
      (L>=6?'<div class="fld-clip">コピーした文字　<strong>'+(clip||'なし')+'</strong></div>':
        '<div class="fld-clip">'+['カーソルの左の文字が消えるよ。','Shift を押しながらだと大文字になるよ。','青くなった文字が選ばれているよ。'][L-3]+'</div>')+'</div>';
    }
    function keycap(k){
      const lit=selectedKeys.includes(k);
      const glyph=k==='Digit1'?'1  !':name(k);
      const aria={ArrowLeft:'左',ArrowRight:'右',ArrowUp:'上',ArrowDown:'下',Space:'スペース',Ctrl:modText,Digit1:'1'};
      return '<kbd class="fld-key'+(lit?' fld-lit':'')+(directions[k]?' fld-arrow':'')+'" data-fld="'+k+'" '+
         'aria-label="'+(aria[k]||glyph)+'">'+glyph+'</kbd>';
    }
    function keys() {
      const row=(...ks)=>'<div class="fld-row">'+ks.map(keycap).join('')+'</div>';
      if(isField)return (L?'<div class="fld-dpad">'+['ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].map(keycap).join('')+'</div>':row('ArrowLeft','ArrowRight'))+
         (L?row('Space','Enter'):row('Space'));
      if(L===3)return row('ArrowLeft','ArrowRight')+row('Backspace','Enter');
      if(L===4)return row('Shift','O','K','Digit1')+row('Space','Backspace','Enter');
      if(L===5)return row('Shift','ArrowLeft','ArrowRight')+row(goal.at(-1),'Enter');
      return (L===7?row('Ctrl','Z','A','C','V'):row('Ctrl','C','V'))+ (L===7?row('ArrowLeft','ArrowRight','Enter'):row('Shift','ArrowLeft','ArrowRight','Enter'));
    }
    function render(){
      guide=isField?fieldPrompt():promptEditor();
      selectedKeys=guide[2];
      const sub=L>=6?(mod==='⌘'?'⌘ は Command キー。':'')+'コピーはゲームの中だけだよ。':L===4?'日本語入力はオフにしよう。':'';
      const hint='キーボードで黄色のキーを押そう。';
      const count=Array.from({length:total},(_,i)=>'<i class="'+(i<turn||i===turn&&busy?'fld-pass':i===turn?'fld-now':'')+'"></i>').join('');
      root.innerHTML='<div class="fld-wrap"><div class="fld-stage"><div class="fld-bar"><span>'+(isField?'守備練習':'球場アナウンス')+'</span><span class="fld-pips">'+count+'</span><b>'+(turn+1)+' / '+total+'</b></div>'+
      (isField?ballpark():signboard())+'</div>'+
      '<div class="fld-panel"><div class="fld-live" role="status" aria-live="polite"><div class="fld-action">'+guide[0]+'</div><div class="fld-hint'+(tip?' fld-err':'')+'">'+(tip||guide[1]||'その調子！')+'</div></div>'+
      '<div class="fld-controls">'+keys()+'</div><div class="fld-note">'+hint+(sub?'<br>'+sub:'')+'</div></div></div>';
    }
    function key(e){
      if(dead||e.altKey||e.isComposing)return false;
      const ctrlKey=e.ctrlKey||e.metaKey;
      let k=e.key;
      if(k===' '||e.code==='Space')k='Space';
      else if(k==='1'||k==='!'||e.code==='Digit1')k='Digit1';
      else if(k?.length===1)k=k.toUpperCase();
      if(ctrlKey&&(L<6||!(L===6?['C','V']:['A','C','V','Z']).includes(k)||e.shiftKey))return false;
      if(!ctrlKey&&!['ArrowLeft','ArrowRight','Enter'].includes(k)&&
         !(L<3&&['ArrowUp','ArrowDown','Space'].includes(k))&&
         !((L===3||L===4)&&k==='Backspace')&&
         !(L===4&&['O','K','Space','Digit1'].includes(k))&&
         !(L===5&&/^[0-9]$/.test(k))&&
         !(L>=6&&['A','C','V','Z'].includes(k)))return false;
      if(!busy&&(!e.repeat||(!ctrlKey&&directions[k]))){
        tip='';
        if(isField)play(k);
        else edit(k,e.shiftKey,ctrlKey);
      }
      return true;
    }
    function destroy(){dead=true;clearTimeout(timer)}
    prepare();
    return {key,destroy};
  }
  window.Field={levels,mount};
})();
