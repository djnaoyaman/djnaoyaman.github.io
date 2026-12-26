'use strict';
window.Plate=(()=>{
 const jis=Batting.jis;
 const rows=[['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0','Minus','Equal','IntlYen'],['KeyQ','KeyW','KeyE','KeyR','KeyT','KeyY','KeyU','KeyI','KeyO','KeyP','BracketLeft','BracketRight'],['KeyA','KeyS','KeyD','KeyF','KeyG','KeyH','KeyJ','KeyK','KeyL','Semicolon','Quote','Backslash'],['Shift','KeyZ','KeyX','KeyC','KeyV','KeyB','KeyN','KeyM','Comma','Period','Slash','IntlRo']];
 const marks={Minus:'-',Equal:'^',IntlYen:'¥',BracketLeft:'@',BracketRight:'[',Semicolon:';',Quote:':',Backslash:']',Comma:',',Period:'.',Slash:'/',IntlRo:'＼'};
 const latin=c=>marks[c]||c.replace(/Key|Digit/,'');
 const choice=(arr,n)=>{
 const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)
 };
 const fingers={小指:'qaz1',薬指:'wsx2',中指:'edc3',人さし指:'rfvtgb45'};
 function finger(key){
 if(key==='-')return '右手の小指';
 for(const [f,keys] of Object.entries(fingers))if(keys.includes(key))return '左手の'+f;
 for(const [f,keys] of Object.entries({人さし指:'yhnujm67',中指:'ik,8',薬指:'ol.9',小指:'p;/0'}))if(keys.includes(key))return '右手の'+f;
 return '';
 }
 function mount(root,{mode,item,length,level,fx,finish,script,ordered=false,matchGame}){
 let timer,dead=false,wait=false,at=0,bases=[],runs=0,combo=0,homer=0,miss=0,bad=0,good=0,tmp=null,elapsed=0,wrong=false,cur,accuracy,perfect=0;
 const match=matchGame??(level!==5&&length===9);
 const reading=s=>script==='katakana'?s.replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96)):s;
 const kana=mode==='kana',words=ordered?item.words.slice(0,length):choice(item.words,length),summary=[];
 if(!ordered&&level===0&&words[0][1].length>2){
 const intro=choice(item.words.filter(x=>x[1].length===2&&!words.includes(x)),1)[0];
 if(intro)words[0]=intro;
 }
 const $=s=>root.querySelector(s);
 root.innerHTML=`<div class="bt">
 <div class="bt-scene"><div class="bt-score"><div><b id="btNow"></b><small> 球目</small></div><div class="bt-count"><span id="btBases"></span><span>${match?'虎':'得点'} <b id="btRuns"></b>${match?' <small>対</small> 7':''}</span></div></div><div class="bt-batter">${Art('ready')}${Art('contact')}</div><div class="bt-ball">${Art('ball')}</div><div class="bt-fly"></div><div class="bt-combo"></div></div>
 <div class="bt-line"><div class="bt-label"><strong id="btWord"></strong><span id="btRead"></span></div>
 <div class="bt-keys" role="status" aria-label="打った文字" aria-live="polite"></div></div>
 <div id="btHelp" role="status"></div>
 <div class="bt-keysboard" role="img" aria-label="キーボードの位置を示すお手本"></div>
 <div class="bt-foot">${kana?'JISかな　小さい文字は Shift を押しながら打とう':'手元の F と J に人さし指をおこう'}<span>日本語入力はオフ</span></div></div>`;
 function build(){
 const lines=kana?rows:[rows[0].slice(0,11),rows[1].slice(0,10),rows[2].slice(0,9),rows[3].slice(1,8)];
 $('.bt-keysboard').innerHTML=lines.map((r,j)=>`<div class="bt-row ${kana?'jp':'en'}">`+r.map(c=>`<kbd class="bt-key ${c==='KeyF'||c==='KeyJ'?'homekey':''}" data-bt="${c}" aria-label="${kana&&c!=='Shift'?jis[c][0]:latin(c)}">${kana&&c!=='Shift'?jis[c][0]:latin(c)}</kbd>`).join('')+'</div>').join('');
 }
 function board(){
 $('#btNow').textContent=Math.min(at+1,length)+' / '+length;
 $('#btRuns').textContent=runs;
 $('#btBases').innerHTML=[3,2,1].map(k=>`<i class="${bases.includes(k)?'on':''}"></i>`).join('');
 $('#btBases').setAttribute('aria-label',bases.length?bases.join('、')+'塁に走者':'走者なし');
 $('.bt-combo').innerHTML=`<span>ノーミス</span>${[0,1,2].map(j=>`<i class="${j<((wait&&combo>0&&combo%3===0)?3:combo%3)?'on':''}"></i>`).join('')}`;
 }
 function showHint(){
 if(cur.done)return;
 const next=cur.rest[0],loc=Object.keys(jis).find(c=>kana?jis[c].includes(next):latin(c).toLowerCase()===next),needs=kana&&jis[loc]?.[1]===next;
 for(const el of root.querySelectorAll('[data-bt]')){
 const c=el.dataset.bt;
 el.classList.toggle('target',c===loc||c==='Shift'&&needs);

 if(kana&&c!=='Shift'){el.textContent=(needs&&loc===c)?jis[c][1]||jis[c][0]:jis[c][0];el.setAttribute('aria-label',el.textContent)}
 }
 const key=(needs?'Shift ＋ ':'')+(kana?next:next.toUpperCase());
 const sub=!kana&&next==='n'&&cur.typed.endsWith('n')&&cur.rest==='n'?'Enter でもOK':kana?'キーの位置は '+latin(loc):finger(next);
 const message=wrong?'おしい！ 黄色のキーを打とう':sub;
 $('#btHelp').innerHTML=`<b>次は ${key}</b><span class="${wrong?'accent':''}">${message}</span>`;
 }
 function update(){
 const prog=cur.typed.length/(cur.typed.length+cur.rest.length);
 const target=$('.bt-keys'),goal=reading(words[at][1]),typed=reading(cur.japanese);
 target.style.setProperty('--slots',goal.length);
 const waitingForMark=kana&&/^[゛゜]/.test(cur.rest);
 const pos=typed.length-(waitingForMark?1:0);
 target.innerHTML=[...goal].map((_,idx)=>'<span class="'+(idx===pos?'here':idx<typed.length?'filled':'empty')+'">'+(typed[idx]||'')+'</span>').join('');
 target.setAttribute('aria-label','打った文字　'+(typed||'まだ入力していません'));
 const ball=$('.bt-ball');
 ball.style.left=(50-prog*10)+'%';ball.style.top=(54+prog*21)+'%';ball.style.transform='translate(-50%,-50%) scale('+(0.42+prog*.77)+') rotate('+Math.round(prog*360)+'deg)';
 showHint();
 }
 function prompt(){
 wait=false;wrong=false;bad=0;tmp=performance.now();
 const [name,read]=words[at];cur=Batting.start(read,mode);
 $('#btWord').textContent=name;
 if(ordered)$('.bt-label').classList.toggle('long',read.length>=10||name.length>=10);
 $('#btRead').textContent=name!==reading(read)?reading(read):'';
 $('.bt-fly').className='bt-fly';$('.bt-fly').textContent='';
 $('.bt-scene').classList.remove('power','hit');
 board();update();
 }
 function pause(){if(tmp!=null){elapsed+=performance.now()-tmp;tmp=null}}
 function resume(){if(!dead&&!wait&&tmp==null)tmp=performance.now()}
 function conclude(){
 const speed=Math.round(good*60000/Math.max(1000,elapsed));
 accuracy=Math.round(good/(miss+good)*100);
 finish({stars:miss===0?3:accuracy>=85?2:1,score:runs,runs,accuracy,speed,homer,words:summary,title:match?(runs>7?'逆転勝ち！':runs===7?'引き分け！':'あと'+(8-runs)+'点で逆転！'):miss===0?'全打席ノーミス！':perfect>0?'ナイスバッティング！':'全打席ヒット！',
 detail:(match?'虎 '+runs+' 対 7 雷　':'')+(miss===0?'全打席ノーミス！':length+'打席中 '+perfect+' 打席がノーミス。特打ちでもう一度！')})
 }
 function hit(){
 wait=true;pause();
 combo=bad===0?combo+1:0;if(!bad)perfect++;
 const distance=bad?1:combo%3?2:4;
 if(distance===4)homer++;
 bases.push(0);bases=bases.map(b=>b+distance);const scored=bases.filter(b=>b>=4).length;runs+=scored;bases=bases.filter(b=>b<4);
 summary.push([...words[at],bad]);board();
 const flash=$('.bt-fly');
 flash.textContent=(distance===4?'ホームラン！':distance===2?'二塁打！':'ヒット！')+(scored?' ＋'+scored+'点':'');
 flash.classList.add('active');$('.bt-scene').classList.add(distance===4?'power':'hit');
 $('#btHelp').textContent=distance===4?'必殺！ 黄金スイング！':distance===2?'ノーミス '+combo+' 打席連続！':'最後まで打てた！';
 fx(distance===4?'hr':'hit');at++;
 const next=()=>{
  if(dead)return;
  if(typeof document!=='undefined'&&(document.hidden||document.querySelector('dialog[open]'))){timer=setTimeout(next,130);return}
  if(at===length)conclude();else prompt()
 };
 timer=setTimeout(next,distance===4?1150:760)
 }
 function type(k){
 if(wait||dead||!k)return;


 if(cur.input(k)){good++;wrong=false;update();if(cur.done)hit();else fx('ok')}
 else{bad++;miss++;wrong=true;fx('miss');showHint();const el=$('.bt-keys');el.classList.remove('oops');void el.offsetWidth;el.classList.add('oops')}
 }
 function key(e){
 if(e.metaKey||e.ctrlKey||e.altKey||e.key==='Tab')return false;

 if(e.isComposing||e.key==='Process'||e.key==='Unidentified'){
 if(!wait)$('#btHelp').textContent='キーボードを半角英数に切り替えよう。';return true
 }
 const k=kana?jis[e.code]?.[e.shiftKey?1:0]:e.key==='Enter'&&cur.typed.endsWith('n')&&cur.rest==='n'?'Enter':/^[a-zA-Z'-]$/.test(e.key)?e.key.toLowerCase():null;
 if(k||(!kana&&/^[0-9]$/.test(e.key))){if(!e.repeat)type(k||e.key);return true}return false;
 }
 build();prompt();
 return {key,pause,resume,destroy(){dead=true;clearTimeout(timer);}}
 }
 return {mount}
})();
