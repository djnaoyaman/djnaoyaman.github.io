/* キーボード球団学校。文字・ファイル・コピー・履歴はすべてこのステージ専用。 */
'use strict';
window.KeySchool=(()=>{
 const line=(start,goal,need,task,hint,pos=start.length,previous)=>({kind:0,start:[start],goal:[goal],need,task,hint,pos,previous});
 const table=(labels,start,goal,need,task,hint,at=0)=>({kind:1,labels:labels.split(' '),start,goal,need,task,hint,at});
 const files=(from,to,dest,need,task,hint,first='試合素材',second='配布用')=>({
  kind:2,start:[from?from.split(' '):[],to?to.split(' '):[]],goal:dest.split('|').map(s=>s?s.split(' '):[]),labels:[first,second],need,task,hint
 });
 const stages=[];
 const add=(name,desc,...parts)=>stages.push({name,desc,parts});
 // 9–16
 add('右どなりの余分な字','Delete で右の１文字を消す',
  line('HIXT','HIT','del','黄色い線の右にある X を消そう。','Delete は右、Backspace は左を消すよ。Delete がないときは、このゲームでは Shift ＋ Backspace。',2),
  line('BOXALL','BALL','del','同じ位置で２回消すと、どうなる？','O と X を、左の文字を残したまま消そう。',1));
 add('前にも後ろにも','２つの消し方を使い分ける',
  line('HIXYT','HIT','bs del','線の左右の X と Y を消そう。','Backspace で X を消したら、そのまま Delete で Y を消そう。',3));
 add('先頭打者','Home で行の最初へ',
  line('IGERS','TIGERS','home','先頭に大文字の T を入れよう。','Home か ↑ で一気に先頭へ。Shift を押しながら T を打とう。'));
 add('最後のひと押し','End で一番うしろへ',
  line('PLAY BALL','PLAY BALL!','end','一番うしろに ! をつけよう。','End か ↓ で末尾へ。Shift を押しながら 1 で ! が打てるよ。',0));
 add('応援席を広げろ','Space で言葉を区切る',
  line('GOFORIT','GO FOR IT','space','二つのすき間を入れて、読みやすくしよう。','← を２回、スペース。次は ← を４回、もう一度スペースを押そう。'));
 add('打順を交代','Shift ＋ ← で選んで書きかえる',
  line('BAT 13','BAT 5','range','13 だけを選んで、5 にかえよう。','Shift を押しながら ← を２回。青くなったら Shift をはなして 5 を打とう。'));
 add('チーム名の行頭を直せ','Shift ＋ 先頭移動でまとめて選ぶ',
  line('RED TEAM','TORA TEAM','headsel','カーソルから先頭までを選び、RED を TORA に。','Shift ＋ Home または Shift ＋ ↑ で先頭まで選べるよ。',3));
 add('新しいスローガン','末尾まで選んで一気に入れかえる',
  line('GO BLUE TEAM','GO TIGERS!','tailsel','GO と空白を残し、後半を入れかえよう。','Shift ＋ End または Shift ＋ ↓ で末尾まで選ぼう。TIGERS! は Shift を押したまま打てるよ。',3));
 // 17–24
 add('響け、虎の声','全選択・コピー・貼り付け',
  line('GO!','GO!GO!','all copy paste','GO! をコピーして、２回続けよう。','@A → @C。→ で選んだ文字の右へ出てから @V。選んだままだと上書きになるよ。'));
 add('バットを先頭へ','切り取りと貼り付けで移動',
  line('BALLBAT','BATBALL','cut paste','BAT を切り取り、BALL の前に移動しよう。','Shift ＋ ← を３回、@X。行の先頭へ移り、@V。'));
 add('２度のコール','貼り付けは何度でも使える',
  line('TORA!','TORA! TORA! TORA!','copy paste2','声を三つに増やそう。間に空白も忘れずに。','@A → @C のあと右矢印。そのあと「スペース、@V」を２回だよ。'));
 add('まぼろしの得点','元に戻す操作を試す',
  line('TORA 0','TORA 8','undo','さっき消してしまった得点を元に戻そう。','@Z で前の状態にもどせるよ。',6,'TORA 8'));
 add('判定をやり直せ','元に戻す・やり直すのちがい',
  line('OUT','SAFE','all undo redo','OUT を SAFE に書きかえて、前後を見比べよう。','@A で全部選び、SAFE と打とう。@Z で１文字もどしたあと、%redo でやり直そう。'));
 add('単語を飛びこせ','単語ごとにカーソルを動かす',
  line('GO OLD TORA','GO BIG TORA','word range','OLD だけを BIG にかえよう。','%word と ← を２回で OLD の先頭へ。Shift ＋ → を３回で選んでから BIG。'));
 add('同じ番号をそろえろ','一部分を別の場所にコピー',
  line('18 VS 00','18 VS 18','copy paste range','左の 18 をコピーし、右の 00 に重ねよう。','先頭で Shift ＋ → を２回、@C。末尾で Shift ＋ ← を２回押したら @V。'));
 add('短く強い声援','言葉を並べかえよう',
  line('TORA GO!','GO! TORA','cut paste space','最後の GO! を先頭に。空白は１つだけ残そう。','GO! を選んで @X。最後の空白を消し、先頭で @V のあとにスペースを入れよう。'));
 // 25–32
 add('記録係の初仕事','Tab で次のらんへ',
  table('一回 二回 三回',['1','',''],['1','2','3'],'tab','一回は記入済み。二回と三回に得点を入れよう。','Tab で右のらんへ。2、Tab、3 と続けよう。'));
 add('ひとつ前にもどる','Shift ＋ Tab で逆に移動',
  table('名前 打順 背番号',['KEN','8','32'],['KEN','4','32'],'backtab','背番号からひとつ前の打順へもどり、4 と打とう。','Shift ＋ Tab でもどると、中の文字が全部選ばれるよ。',2));
 add('守備位置を登録','次の行へも Tab で移動',
  table('投手 捕手 一塁 二塁 三塁 遊撃',['1','2','','','5','6'],['1','2','3','4','5','6'],'tab','空いている２か所を、見本どおりにうめよう。','Tab で一塁まで進み、3。次の Tab で２行目に移ったら 4。'));
 add('背番号を引きつぐ','らんをまたいでコピー',
  table('登録番号 出場番号 古い番号',['53','0','12'],['53','53','12'],'copy tab paste','登録番号を出場番号へ写そう。','@A → @C → Tab → @V。もとの番号も残るよ。'));
 add('守備交代の合図','別のらんへ切り取って移す',
  table('先発 ひかえ 交代後',['YU','KEN',''],['YU','','KEN'],'cut tab paste','ひかえの KEN を交代後のらんに移そう。','Tab で KEN を選んで @X。もう一度 Tab を押して @V。'));
 add('消さずにつけ足す','選択をはずして文字を追加',
  table('チーム 応援 合図',['TORA','GO','NOW'],['TORA','GO!','NOW!'],'tab end','GO と NOW の末尾に ! を足そう。','Tab で移動したら End または → で選択をはずそう。Shift ＋ 1 で ! を足すよ。'));
 add('２チームの合計','表を上下に進み合計を入力',
  table('虎・前半 虎・後半 虎・計 星・前半 星・後半 星・計',['3','4','','1','5',''],['3','4','7','1','5','6'],'down','上下の「計」に、それぞれの合計点を入れよう。','上の空らんに 7 を入れてから ↓。下の空らんに 6 を入れよう。',2));
 add('選手データを交換','空きらんを使って入れかえ',
  table('一番 二番 仮置き',['KEN','YU',''],['YU','KEN',''],'cut paste tab backtab','一番と二番の名前を交換。仮置きは最後に空にしよう。','KEN を切り取って仮置きへ。次は YU を一番へ。最後に仮置きの KEN を二番に移そう。'));
 // 33–40
 add('写真を配ろう','↑ ↓ で選んでファイルをコピー',
  files('集合.jpg 打席.jpg','','集合.jpg 打席.jpg|打席.jpg','copy paste','打席の写真を右にも置こう。元の写真は残してね。','↓ で打席を選び @C。→ で配布用に移り @V。'));
 add('記録をしまおう','ファイルを別の場所に移動',
  files('試合.txt 日程.txt','昔の試合.txt','日程.txt|昔の試合.txt 試合.txt','cut paste','試合.txt を右の記録室へ移そう。','黄色のファイルを @X で切り取り、→ のあと @V。','机の上','記録室'));
 add('まとめて遠征へ','Shift を使って連続で選択',
  files('地図.pdf 切符.pdf 名簿.pdf','','地図.pdf 切符.pdf 名簿.pdf|地図.pdf 切符.pdf','range copy paste','地図と切符をまとめてコピーしよう。','地図から Shift ＋ ↓ で２つを選ぶ。@C → 右のフォルダ → @V。','遠征資料','手元用'));
 add('とびとびの写真','Space で１つずつ選択',
  files('一回.jpg 二回.jpg 三回.jpg 四回.jpg','','一回.jpg 二回.jpg 三回.jpg 四回.jpg|一回.jpg 三回.jpg','mark copy paste','奇数の回の写真だけ２枚まとめて写そう。','スペースで一回を選び、↓ を２回。スペースで三回も選んでから @C → 右へ → @V。'));
 add('全員のカード','フォルダの中身をまとめて選択',
  files('ケン.png ユウ.png リク.png','','|ケン.png ユウ.png リク.png','all cut paste','カードを全部まとめて移し、左を空にしよう。','左で @A → @X。右に移って @V。','未登録','登録済み'));
 add('重なった速報','ゲームの中で不要なファイルを消す',
  files('速報.txt 予備.txt 最終.txt','記録.txt','速報.txt 最終.txt|記録.txt','del','いらなくなった予備だけを消そう。','↓ のあと Delete。Backspace でも消せるよ。まちがえたら @Z。','下書き','完成'));
 add('ミスからの復活','消した１枚を取りもどす',
  files('優勝.jpg','','優勝.jpg|優勝.jpg','del undo copy paste','写真を一度消して元に戻し、右にも写そう。','Delete で消して @Z で元通り！　そのあと左から右へコピーしよう。'));
 add('練習と試合','２つのフォルダを整理する',
  files('打撃.jpg 決勝.jpg','守備.jpg 開幕.jpg','打撃.jpg 守備.jpg|決勝.jpg 開幕.jpg','cut paste2','練習の写真を左、試合の写真を右にまとめよう。','決勝を右へ移し、守備を左へ移す。毎回 @X と @V を使おう。','練習','試合'));
 // 41–48. Finish a sequence of missions before scoring the stage.
 add('最終回の速報','消す位置と行の先頭を判断',
  line('AAWINN','WIN','home bs del','最初の AA と最後の N を１つ消そう。','末尾で Backspace。先頭に移り Delete を２回。'),
  line('HIT!OLD','BIG HIT!','home tailsel space','OLD を BIG にかえ、HIT! の前に置こう。','HIT! の直後で末尾まで選んで消そう。先頭へ移り BIG と空白を足そう。'));
 add('応援団をまとめろ','声援の編集と配布',
  line('GO TORA!','TORA! GO','cut paste','GO と TORA! を入れかえよう。','GO と空白を切り取り、末尾に空白を入れて貼り付け。最後の余分な空白を消そう。'),
  table('一塁側 三塁側 外野席',['TORA! GO','',''],['TORA! GO','TORA! GO','TORA! GO'],'tab copy paste2','３つの応援席に同じ声援を届けよう。','一塁側を全部コピー。Tab で移って貼る作業を２回だよ。'));
 add('選手交代の連絡','表を直して関連ファイルを移動',
  table('一番 二番 ひかえ',['KEN','RIN','YU'],['KEN','YU',''],'backtab cut paste','二番の選手をひかえの YU に交代。','ひかえの名前を切り取り、前のらんを選んで貼ろう。',2),
  files('REN.png YU.png','KEN.png','REN.png|KEN.png YU.png','cut paste','YU のカードを出場組に移そう。','YU を選び @X で切り取り、右で @V。','ひかえ','出場組'));
 add('スコアの点検','数字を修正し、結果を写す',
  table('虎・１ 虎・２ 虎・計 星・１ 星・２ 星・計',['2','4','0','2','1','0'],['2','4','6','2','1','3'],'tab down','１回と２回の得点を足して、合計を直そう。','Tab で虎の合計へ。6 と打ち、↓ で星の合計に移って 3。'),
  line('3 WIN 6','6 WIN 3','home end','勝ったチームの得点を先頭に直そう。','先頭と最後へ移動し、数字を１つずつ消して正しく打ち直そう。'));
 add('遠征の支度','受け取った書類の整理',
  files('地図.pdf 食事.pdf 切符.pdf 時刻.pdf','','地図.pdf 食事.pdf 切符.pdf 時刻.pdf|地図.pdf 切符.pdf 時刻.pdf','mark copy paste','食事の紙以外をまとめて写そう。','スペースで必要な３つだけを選んでコピーしよう。','資料室','かばん'),
  table('行きの便 帰りの便 予備',['A12','B34',''],['A12','B34','B34'],'backtab copy paste','帰りの便を予備にも写そう。','ひとつ前の B34 をコピーして、予備に貼ろう。',2));
 add('広報部の名人','見出しを作って校正',
  line('YESTERDAY','TODAY','all undo redo','見出しを TODAY に直し、元に戻す・やり直すで確認。','全部選んで TODAY と打って、@Z のあと %redo。'),
  line('TODAY WIN WIN','TODAY WIN!','word tailsel','重ねて書いた言葉を消して ! を入れよう。','%word と ←、さらに ← で空白の前へ。末尾までを選び、! に置きかえてね。'));
 add('優勝アルバム','写真の整理と予備の保存',
  files('練習.jpg 優勝.jpg 表彰.jpg','集合.jpg','練習.jpg|集合.jpg 優勝.jpg 表彰.jpg','range cut paste','優勝・表彰の２枚をまとめて右へ移そう。','優勝の上で Shift ＋ ↓。選んだ２枚を右へ移動しよう。','写真箱','優勝アルバム'),
  files('集合.jpg 優勝.jpg 表彰.jpg','旧版.jpg','集合.jpg 優勝.jpg 表彰.jpg|集合.jpg 優勝.jpg 表彰.jpg','all copy del paste','旧版を消してアルバム全体の予備を作ろう。','右の旧版を消す。左で全部選んでコピーし、右で貼ってね。','アルバム','予備'));
 add('球場を任せた！','編集・表・ファイルの最終試験',
  line('WELOME TORA','WELCOME TORA!','home end','WELCOME の C と、最後の ! を補おう。','先頭から３文字右へ。C を入れて末尾で ! を足そう。'),
  table('本部 内野席 外野席',['GO!','OLD','OLD'],['GO!','GO!','GO!'],'all copy paste2 tab','古いかけ声を、今の本部の声にそろえよう。','本部で全部コピーし、Tab と貼り付けを２セット。'),
  files('仮.txt 速報.txt 試合.jpg','予定.txt','|予定.txt 速報.txt 試合.jpg','del all cut paste','仮の文を消し、残りを全部まとめて右へ移そう。','仮.txt を消す。左に残った２つを全部選んで右へ移してみよう。','作業中','記録室'));
 const mac=()=>/mac/i.test(navigator.platform||navigator.userAgent||'');
 function mount(root,{level,fx=()=>{},finish}){
  const lesson=stages[level],M=mac(),mod=M?'⌘':'Ctrl',word=M?'Option':'Ctrl';
  const chord=s=>mod+' ＋ '+s;
  const move=(k,f)=>M?'⌘ ＋ '+k:f;
  const labels={del:'Delete',bs:'Backspace',home:move('←','Home'),end:move('→','End'),space:'Space',range:'Shift ＋ 矢印',headsel:'Shift ＋ '+move('←','Home'),tailsel:'Shift ＋ '+move('→','End'),copy:chord('C'),paste:chord('V'),cut:chord('X'),all:chord('A'),undo:chord('Z'),redo:M?'⌘ ＋ Shift ＋ Z':'Ctrl ＋ Y',word:word+' ＋ ← / →',tab:'Tab',backtab:'Shift ＋ Tab',down:'↓',mark:'Space'};
  const words={del:'右を消す',bs:'左を消す',home:'先頭',end:'末尾',space:'空白',range:'選ぶ',headsel:'先頭まで選ぶ',tailsel:'末尾まで選ぶ',all:'全部選ぶ',cut:'切り取り',copy:'コピー',paste:'貼り付け',undo:'元に戻す',redo:'やり直す',word:'単語移動',tab:'次へ',backtab:'前へ',down:'下へ',mark:'１つ選ぶ'};
  const explain=s=>s.replace(/@([ACVXZ])/g,(_,k)=>chord(k)).replaceAll('%word',word).replaceAll('%redo',labels.redo);
  let phase=0,dead=false,errors=0,hintCount=0,revealed=false;
  let part,file,form,need,did,undo,redo,clip,cutFrom,state,tip,bad;
  const clone=s=>JSON.parse(JSON.stringify(s));
  const data=()=>state.rows;
  const val=()=>data()[state.i];
  const fileNames=()=>state.picks.length?state.picks:val().slice(state.j,state.j+1);
  const lo=()=>Math.min(state.pos,state.anchor),hi=()=>Math.max(state.pos,state.anchor);
  const selection=()=>val().slice(lo(),hi());
  const mark=k=>{did[k]=(did[k]||0)+1};
  const has=k=>k==='paste2'?did.paste>=2:!!did[k];
  const sorted=a=>a.slice().sort().join('|');
  const equal=i=>file?sorted(data()[i])===sorted(part.goal[i]):data()[i]===part.goal[i];
  const matched=()=>part.goal.every((_,i)=>equal(i));
  const ready=()=>matched()&&need.every(has);
  const info=(s,miss=false)=>{tip=s;bad=miss;if(miss)fx('miss')};
  const init=()=>{
   part=lesson.parts[phase];form=part.kind===1;file=part.kind===2;need=part.need.split(' ');
   state={rows:clone(part.start),i:part.at||0,j:0,pos:part.pos||0,anchor:part.pos||0,picks:[],base:0};
   if(form)state.pos=val().length;
   did={};clip=file?[]:'';cutFrom=null;undo=[];redo=[];
   if(part.previous)undo.push({...clone(state),rows:[part.previous],pos:part.previous.length,anchor:part.previous.length});
   revealed=false;
   info(file?'↑ ↓ でファイルを選び、← → でフォルダを移動。練習用の画面だよ。':form?'Tab で次のらんへ。選んだ文字は打つと入れかわるよ。':'黄色い線がカーソル。英字は半角で、大文字は Shift を押しながら。');
   render();
  };
  function remember(){
   undo.push(clone(state));if(undo.length>100)undo.shift();
   redo=[];
  }
  function history(back){
   const source=back?undo:redo;
   if(!source.length)return info(back?'これ以上、元に戻せないよ。':'やり直せる操作はないよ。',true);
   (back?redo:undo).push(clone(state));state=source.pop();
   if(file){clip=[];cutFrom=null}
   mark(back?'undo':'redo');info(back?'一つ前に戻ったよ。':'戻した操作をやり直したよ。');
  }
  function change(s,a=lo(),b=hi()){
   const value=val().slice(0,a)+s+val().slice(b);
   if(value.length>(form?12:22)){info('長くなりすぎたよ。余分な文字を消そう。',true);return false}
   remember();data()[state.i]=value;state.anchor=state.pos=a+s.length;
   return true
  }
  function nav(to,shift,code){
   const before=state.pos,selected=!!selection();
   state.pos=Math.min(val().length,Math.max(0,to));
   if(!shift)state.anchor=state.pos;
   if(shift&&selection()){
    mark('range');if(code==='home'||code==='end')mark(code==='home'?'headsel':'tailsel')
   }
   if(code&&(selected||before!==state.pos))mark(code)
  }
  function hop(dir){
   const s=val();let p=state.pos;
   if(dir<0){
    while(p&&s[p-1]===' ')p--;
    while(p&&s[p-1]!==' ')p--;
   }else{
    while(p<s.length&&s[p]!==' ')p++;
    while(p<s.length&&s[p]===' ')p++;
   }
   return p
  }
  function edit(k,ctrl,shift,alt){
   const dir=k==='ArrowLeft'?-1:k==='ArrowRight'?1:0;
   if(dir&&((alt&&M)||(ctrl&&!M)))nav(hop(dir),shift,'word');
   else if(k==='Home'||(dir<0&&M&&ctrl)||(!form&&k==='ArrowUp'))nav(0,shift,'home');
   else if(k==='End'||(dir>0&&M&&ctrl)||(!form&&k==='ArrowDown'))nav(val().length,shift,'end');
   else if(dir){if(form&&dir===1&&!shift&&selection()&&hi()===val().length)mark('end');nav(!shift&&selection()?(dir<0?lo():hi()):state.pos+dir,shift)}
   else if(form&&['Tab','ArrowDown','ArrowUp'].includes(k)){
    const step=k==='Tab'?(shift?-1:1):k==='ArrowUp'?-3:3;
    const len=data().length;
    if(Math.abs(step)===3&&len===3)return info('ここは１行だよ。Tab を使おう。');
    state.i=(state.i+step+len)%len;state.anchor=0;state.pos=val().length;
    mark(k==='Tab'?(shift?'backtab':'tab'):k==='ArrowUp'?'up':'down');
    info(part.labels[state.i]+' のらん。'+(val()?'選んだ文字は、打つと置きかわるよ。':'ここに文字を打とう。'));
   }else if(ctrl&&k==='a'){
    if(val()){state.anchor=0;state.pos=val().length;mark('all');info('全部選んだよ。')}
    else info('ここには、まだ文字がないよ。');
   }else if(ctrl&&(k==='c'||k==='x')){
    if(!selection())return info('コピーや切り取りの前に文字を選ぼう。',true);
    clip=selection();
    if(k==='x'){change('');mark('cut');info('選んだ文字を切り取ったよ。')}
    else{mark('copy');info('コピーしたよ。今度は貼る場所を選ぼう。')}
   }else if(ctrl&&k==='v'){
    if(!clip)return info('空っぽだよ。先にコピーか切り取りをしよう。',true);
    if(change(clip)){mark('paste');info('貼り付けたよ。')}
   }else if(k==='Backspace'||k==='Delete'){
    const forward=k==='Delete'||shift;
    if(!selection()&&(forward?hi()===val().length:!lo()))return info('そちらには消す文字がないよ。',true);
    if(selection())change('');
    else change('',lo()-(forward?0:1),hi()+(forward?1:0));
    mark(forward?'del':'bs');
   }else if(!ctrl&&/^[a-zA-Z0-9 !]$/.test(k)){
    if(k===' ')mark('space');change(k)
   }else return false
   return true
  }
  function tidy(){
   state.j=Math.max(0,Math.min(state.j,val().length-1));
   state.base=state.j;state.picks=[];
  }
  function organize(k,ctrl,shift){
   if(k==='ArrowLeft'||k==='ArrowRight'||k==='Tab'){
    state.i=k==='Tab'?1-state.i:Number(k==='ArrowRight');state.j=0;tidy();
    info(part.labels[state.i]+' を開いたよ。');
   }else if(k==='ArrowUp'||k==='ArrowDown'||k==='Home'||k==='End'){
    if(!val().length)return info('空のフォルダだよ。左右キーで移動しよう。');
    let next=k==='Home'?0:k==='End'?val().length-1:state.j+(k==='ArrowUp'?-1:1);
    state.j=Math.max(0,Math.min(val().length-1,next));
    if(shift){
     state.picks=val().slice(Math.min(state.base,state.j),Math.max(state.base,state.j)+1);
     if(state.picks.length>1)mark('range');
    }else state.base=state.j;
   }else if(ctrl&&k==='a'){
    state.picks=val().slice();if(state.picks.length)mark('all');
   }else if(k===' '){
    const item=val()[state.j];
    if(!item)return info('ここにはまだファイルがないよ。');
    if(state.picks.includes(item))state.picks=state.picks.filter(x=>x!==item);
    else state.picks.push(item);
    if(state.picks.length>1)mark('mark');
    info('選んだ数は '+state.picks.length+' 個。もう一度スペースで選択をはずせるよ。');
   }else if(ctrl&&(k==='c'||k==='x')){
    if(!fileNames().length)return info('ファイルを選ぼう。',true);
    clip=fileNames().slice();cutFrom=k==='x'?state.i:null;
    if(k==='x'){mark('cut');info('切り取りの準備ができたよ。別のフォルダで貼り付けると移動するよ。')}
    else{mark('copy');info(clip.length+' 個コピーしたよ。もう一方に貼ろう。')}
   }else if(ctrl&&k==='v'){
    if(!clip.length)return info('先にコピーか切り取りをしよう。',true);
    if(cutFrom===state.i||clip.some(x=>val().includes(x)))return info('同じ名前があるよ。貼り付け先を確かめよう。',true);
    remember();val().push(...clip);
    if(cutFrom!==null){
     data()[cutFrom]=data()[cutFrom].filter(x=>!clip.includes(x));
     clip=[];cutFrom=null
    }
    mark('paste');tidy();info('貼り付けたよ。ファイルの順番は自由だよ。');
   }else if(k==='Delete'||k==='Backspace'){
    if(!fileNames().length)return info('フォルダが空だよ。');
    remember();const names=fileNames();data()[state.i]=val().filter(x=>!names.includes(x));
    if(cutFrom===state.i){clip=[];cutFrom=null}
    tidy();mark('del');info('練習用のファイルを消したよ。'+labels.undo+' で元に戻せるよ。');
   }else return false
   return true
  }
  const plain=s=>s.replaceAll(' ','&nbsp;')||'―';
  function textcell(i){
   const s=data()[i];
   if(state.i!==i)return plain(s);
   return plain(s.slice(0,lo())||'').replace('―','')+(state.pos===lo()?'<i></i>':'')+
    (selection()?'<mark>'+plain(selection())+'</mark>':'')+(state.pos!==lo()?'<i></i>':'')+
    s.slice(hi()).replaceAll(' ','&nbsp;');
  }
  function editor(){
   if(!form)return '<div class="ks-display"><small>電光掲示板</small><div class="ks-text">'+textcell(0)+'</div><div class="ks-want">見本　<b>'+plain(part.goal[0])+'</b></div></div>';
   return '<div class="ks-grid">'+data().map((row,i)=>'<div class="ks-cell'+(state.i===i?' ks-focus':'')+'"><small>'+part.labels[i]+(equal(i)?'　✓':'')+'</small><div class="ks-text">'+textcell(i)+'</div><div class="ks-want">見本　<b>'+plain(part.goal[i])+'</b></div></div>').join('')+'</div>';
  }
  function folders(){
   return '<div class="ks-folders">'+data().map((row,i)=>
    '<div class="ks-cell'+(state.i===i?' ks-focus':'')+'"><small><span></span>'+part.labels[i]+(equal(i)?'　✓':'')+'</small>'+
    row.map((name,j)=>{
     const choose=i===state.i&&state.picks.includes(name);
     return '<div class="ks-file'+(i===state.i&&state.j===j?' ks-here':'')+(choose?' ks-selected':'')+'">'+
     (choose?'✓ ':i===state.i&&state.j===j?'▶ ':'　')+name+(cutFrom===i&&clip.includes(name)?'　→':'')+'</div>'
    }).join('')+(row.length?'':'<div class="ks-empty">空のフォルダ</div>')+
    '<div class="ks-want">見本　<b>'+(part.goal[i].join('　')||'空')+'</b></div></div>').join('')+'</div>';
  }
  function render(){
   const ok=ready(),last=phase===lesson.parts.length-1;
   const goal=matched()&&!ok?'見本と同じ！ あとは「'+(need.filter(k=>!has(k)).map(k=>words[k==='paste2'?'paste':k]).join('・'))+'」を試そう。':ok?'見本どおり！ Enter で'+(last?'クリア！':'次の仕事へ。'):tip;
   const req=need.map(k=>{
    const t=k==='paste2'?'paste':k;
    const name=file&&t==='del'?'消す':words[t];
    const label=file&&t==='del'?'Delete / Backspace':form&&t==='end'?labels.end+' / →':labels[t];
    return '<span class="'+(has(k)?'ks-met':'')+'"><kbd>'+label+'</kbd> '+name+(k==='paste2'?' ×2':'')+(has(k)?' ✓':'')+'</span>'
   }).join('');
   const needClip=file||need.some(k=>/^(cut|copy|paste)/.test(k));
   const under=needClip?(file&&cutFrom!==null?'切り取り　':'コピー・切り取り　')+
    '<b>'+(file?clip.join('　')||'なし':clip?'「'+plain(clip)+'」':'なし')+'</b>':
    form?'移動は Tab、前へもどるときは Shift ＋ Tab。':'先頭は ↑、末尾は ↓ でもOK。Delete の代わりに Shift ＋ Backspace も使えるよ。';
   root.innerHTML='<div class="ks"><div class="ks-title"><b>'+(file?'資料室':form?'記録室':'放送席')+
    (lesson.parts.length>1?'　'+(phase+1)+' / '+lesson.parts.length:'')+'</b>'+part.task+'</div>'+
    '<div class="ks-panel">'+(file?folders():editor())+'<div class="ks-clip">'+under+'</div></div>'+
    '<div class="ks-tech"><strong>使う操作</strong>'+req+'</div>'+
    '<div class="ks-call'+(ok?' ks-ok':bad?' ks-bad':'')+'" role="status">'+goal+'</div>'+
    (revealed?'<div class="ks-hint">'+explain(part.hint)+(!M&&need.includes('copy')?'　別の方法　Ctrl ＋ Insert でコピー、Shift ＋ Insert で貼り付け。':'')+'</div>':'')+
    '<div class="ks-bar"><span><kbd>/</kbd> ヒント'+(revealed?'を閉じる':'')+'</span><span><kbd>Shift ＋ Enter</kbd> やり直す</span><span><kbd>Esc</kbd> もどる</span><span class="'+(ok?'ks-ready':'')+'"><kbd>Enter</kbd> できた！</span></div></div>';
  }
  function submit(){
   if(!ready()){
    errors++;info('見本と「使う操作」をチェック。困ったら / でヒントを見よう。',true);render();return
   }
   fx('hit');
   if(++phase<lesson.parts.length){init();return}
   dead=true;
   const score=Math.max(500,1000-errors*40-hintCount*20);
   finish({score,stars:score===1000?3:score>=820?2:1,title:'任務完了！',detail:lesson.desc+'　達成！　'+(level===39?'球場の仕事をぜんぶやりきったね！':lesson.parts.length+'つの仕事をやりとげたよ。')})
  }
  function key(e){
   if(dead)return false;
   const ctrl=e.ctrlKey||e.metaKey,shift=e.shiftKey,alt=e.altKey;
   let k=e.key;
   if(['Escape','Shift','Control','Alt','Meta'].includes(k))return false;
   if(k==='Tab'&&(!file&&!form||ctrl||alt))return false;
   if(alt&&(!M||!['ArrowLeft','ArrowRight'].includes(k)))return false;
   if(e.isComposing||k==='Process'||k==='Unidentified'){info('半角英数に切りかえてね。');render();return true}
   if(ctrl){
    if(k.length===1)k=k.toLowerCase();
    if(!['c','x','v','a','y','z'].includes(k)&&!(k.startsWith('Arrow')&&!file))return false
   }
   if(e.repeat&&!['Backspace','Delete','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))return true;
   if(k==='Enter'){if(shift){init();fx('click')}else submit();return true}
   if(k==='/'||k==='?'||k==='F2'||e.code==='Slash'){
    revealed=!revealed;
    if(revealed&&!did.hint){hintCount++;did.hint=1}
    fx('click');render();return true
   }
   info(file?'↑ ↓ で選び、← → で移動。ゲームの中だけで練習できるよ。':'見本に合わせて編集しよう。使えた操作には ✓ がつくよ。');
   if(ctrl&&(k==='z'||k==='y'))history(k==='z'&&!shift);
   else{
    let changed=file?organize(k,ctrl,shift):edit(k,ctrl,shift,alt);
    if(changed===false){
     if(k.length!==1)return false;
     info(file?'ファイルは矢印とショートカットで整理しよう。':'半角英数字で打ってみよう。');
    }
   }
   if(!bad)fx(ready()?'ok':'click');
   render();return true
  }
  init();
  return {key,destroy(){dead=true;undo=[];redo=[];clip=null}}
 }
 return {mount,levels:stages.map(({name,desc})=>({name,desc}))};
})();
