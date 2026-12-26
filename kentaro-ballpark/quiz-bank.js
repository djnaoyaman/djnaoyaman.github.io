'use strict';
window.QuizBank=(()=>{
 function shuffle(list,rand=Math.random){
  const a=list.slice();
  for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a;
 }
 const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const kata=s=>s.replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96));
 function build(){
  const groups={},byID=new Map(),names={};
  function add(group,label,id,kind,n,extra={}){
   const item={group,label,id,kind,n,...extra};
   (groups[group]??=[]).push(item);names[group]=label;byID.set(id,item);
  }
  KanjiQuiz.forEach(([word,,,grade],n)=>add('k'+grade,grade===5?'5年の漢字':'4年までの漢字','k'+n,'kanji',n));
  PrefQuiz.forEach((row,n)=>{
   add('shape','形から都道府県','p'+n,'shape',n);
   add('outline','名前から形','o'+n,'outline',n);
   add('city','県庁所在地','c'+n,'city',n)
  });
  FlagQuiz.forEach((row,n)=>{
   for(const [key,kind,label] of [['f','flag','国旗から国名'],['r','reverse','国名から国旗']]){
    const level=n<24?1:2;
    add(key+level,label,key+n,kind,n,{level})
   }
  });
  SubjectQuiz.forEach(([label],n)=>add(label,label,'s'+n,'school',n));
  const subjects=[...new Set(SubjectQuiz.map(x=>x[0]))],base=['k4','k5','shape','outline','city','f1','r1',...subjects],all=base.concat(['f2','r2']);
  const flag=(n,label)=>'<img class="qflag" alt="'+label+'" src="data:image/svg+xml;charset=utf-8,'+encodeURIComponent(FlagQuiz[n][2])+'">';
  const map=n=>'<span aria-hidden="true" class="qmap">'+PrefQuiz[n][3]+'</span>';
  function neighbors(target,pool,metric){
   return shuffle(pool.filter(id=>id!==target)).sort((a,b)=>metric(a)-metric(b)).slice(0,3)
  }
  function present(q,script='hiragana',direct=false){
   let title='',text='',art='',ans,other,why='',credit='',image=false,render=escape,read='',tag=q.label;
   const n=q.n,display=s=>script==='katakana'?kata(s):s,seq=a=>a.map((_,idx)=>idx);
   if(q.kind==='kanji'){
    const [word,kana,example]=KanjiQuiz[n];
    read=kana;title='色のついた言葉の読み方は？';
    text=escape(example).replace(escape(word),'<mark>'+escape(word)+'</mark>');
    ans=display(kana);why=word+'（'+ans+'）　'+example;
    const pool=[...new Set(KanjiQuiz.map(x=>display(x[1])))];
    const rank=s=>Math.abs(s.length-ans.length)+Number(s[0]!==ans[0]&&s.at(-1)!==ans.at(-1))+Math.random();
    const scores=new Map(pool.map(s=>[s,rank(s)]));
    other=neighbors(ans,pool,x=>scores.get(x));
   }else if(q.kind==='school'){
    const [topic,question,a,b,c,d,info]=SubjectQuiz[n];
    title=question;ans=a;other=[b,c,d];why=info;
   }else if(['shape','outline','city'].includes(q.kind)){
    const [pref,capital,region,svg,hint]=PrefQuiz[n];
    const loc=pref==='東京都'?'都庁':pref==='北海道'?'道庁':pref.endsWith('府')?'府庁':'県庁';
    const ids=seq(PrefQuiz),score=ids.map(i=>Math.random()+Number(region!==PrefQuiz[i][2])*.45);
    const distract=neighbors(n,ids,i=>score[i]);
    why=pref+'（'+region+'）　'+hint;
    if(q.kind==='city'){
     title=pref+'の'+loc+'があるのはどこ？';
     ans=capital;other=distract.map(i=>PrefQuiz[i][1]);why=pref+'の'+loc+'は'+capital+'にあるよ。'+hint;
    }else{
     credit=window.PrefCredit;
     if(q.kind==='shape'){
      title='この形は、どの都道府県？';art=map(n);ans=pref;other=distract.map(i=>PrefQuiz[i][0]);
     }else{
      title=pref+'の形はどれ？';image=true;ans=n;other=distract;render=map;
     }
    }
   }else{
    const [name,tip]=FlagQuiz[n],ids=seq(FlagQuiz).filter(i=>q.level===1?i<24:true);
    const distract=neighbors(n,ids,()=>0);
    credit='国旗の図案　flag-icons　｜　見比べやすいように比率を整えています';
    why=name+'　'+tip;
    if(q.kind==='flag'){
     title='この国旗は、どこの国？';art=flag(n,'問題の国旗');ans=name;other=distract.map(i=>FlagQuiz[i][0])
    }else{
     title=name+'の国旗はどれ？';image=true;ans=n;other=distract;render=i=>flag(i,'国旗');
    }
   }
   const opts=shuffle([ans,...other]),correct=opts.indexOf(ans);
   return {title:escape(title),text,art,why:escape(why),tag:escape(tag),credit:escape(credit||''),correct,labels:image?opts.map(x=>(q.kind==='outline'?PrefQuiz:FlagQuiz)[x][0]):[],opts:opts.map(x=>render(x)),image,read,typed:direct&&q.kind==='kanji',answer:image?(q.kind==='outline'?PrefQuiz[n][0]:FlagQuiz[n][0]):String(ans)}
  }
  const coreID=q=>['outline','shape','city'].includes(q.kind)?'P'+q.n:['flag','reverse'].includes(q.kind)?'F'+q.n:q.id;
  function draw(plan,number,record,review,rand=Math.random){
   const out=[],used=new Set(),pool=review?review.map(k=>byID.get(k)).filter(Boolean):null;
   for(let i=0;i<number;i++){
    const key=plan[i%plan.length],focus=pool||groups[key]||[];
    let available=focus.filter(q=>!used.has(coreID(q)));
    if(!available.length)available=focus.filter(q=>!out.includes(q));
    if(!available.length)break;
    let chosen=null,min=Infinity;
    for(const q of available){
     const score=(record.seen[q.id]||0)+rand();
     if(score<min){chosen=q;min=score}
    }
    used.add(coreID(chosen));out.push(chosen)
   }
   return out
  }
  return {groups,subjects,names,base,all,byID,draw,present}
 }
 return {build,escape,shuffle,kata}
})();
