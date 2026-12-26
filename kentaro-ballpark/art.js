'use strict';
/* Original ballpark tiger. All poses share one 200 × 200 coordinate system. */
function TigerArt(pose='bat'){
 const k='#090f26',n='#13295e',b='#355ab0',l='#9dc5ff',a='#ff9d11',d='#e7540c',y='#ffdf1c',w='#fff',s='#c4d0e9';
 const p=(c,q,t=0,edge=k)=>'<path d="'+q+'" fill="'+c+'" stroke="'+(t?edge:'none')+'" stroke-width="'+t+'"/>',
  g=(u,art)=>'<g transform="'+u+'">'+art+'</g>',
  pen=(q,t=3,c=k)=>p('none',q,t,c),
  e=(c,x,z,rx,ry=rx,t=0)=>'<ellipse cx="'+x+'" cy="'+z+'" rx="'+rx+'" ry="'+ry+'" stroke="'+(t?k:'none')+'" stroke-width="'+t+'" fill="'+c+'"/>',
  wrap=art=>'<g stroke-linejoin="round" stroke-linecap="round" shape-rendering="geometricPrecision">'+art+'</g>';
 const ear=p(a,'M4 25C-4 5 15-6 29 6Q40 15 31 36L19 45Q9 38 4 25Z',5)
  +p(d,'M7 26Q13 32 29 14L31 31L21 42Z')+p('#ffe7c8','M10 26Q9 7 24 13Q32 21 21 36Z',2)
  +pen('M9 13Q13 6 19 7',3,'#ffdc6a');
 const face=p(a,'M36 71Q87 42 160 72L166 103L180 119L172 118L186 135L175 134L179 147L164 148Q152 174 126 180Q93 192 49 171L34 172L38 165L17 161L24 154L9 146L18 141L7 130L19 129Z',6)
  +p(d,'M34 73L157 67L164 101Q138 79 36 113ZM25 131Q46 161 69 169L28 158Z')
  +p(w,'M23 126Q41 140 78 135Q91 127 113 127Q134 122 151 130L168 121L181 133L171 131L175 144L163 145Q148 170 123 178Q92 189 50 168L38 170L42 163L23 159L29 153L14 145L22 141L13 132L22 132Z')
  +p(s,'M14 145L33 149L28 156L50 158L47 164L56 163Q101 185 153 157Q112 200 50 168L38 170L42 163L23 159L29 153Z')
  +p(k,'M83 77L96 94L91 76ZM102 76L114 100L120 72ZM129 72L128 92L144 70ZM34 117Q53 114 75 131Q53 122 40 132ZM29 135Q51 133 63 141L43 144ZM155 120L165 106L171 117ZM157 129L170 123L178 131Z')
  +p(w,'M68 102Q60 136 95 130Q108 128 106 118Z',3.5)
  +p(w,'M129 116Q130 129 143 126Q157 124 151 97Z',3.5)
  +e(k,93,119,8,12)+e(k,139,115,6.7,11)+e(b,94,126,4,2.5)+e(b,140,122,3,2)
  +e(w,91,115,3,4)+e(w,137,112,2.8,3.5)
  +p(k,'M61 100L68 93Q81 99 103 112L110 110Q110 122 101 118ZM123 109L126 111L149 87L156 94L132 117Q123 121 123 109Z')
  +p('#773120','M106 131Q106 125 124 125Q134 126 122 136Q118 140 106 131Z',3.5)
  +pen('M111 129L117 128',2,w)
  +p('#61142a','M90 144Q112 144 118 138Q126 141 144 135Q142 164 122 171Q105 173 90 144Z',4)
  +p('#ff5d68','M103 159Q112 150 120 155Q127 145 137 152Q122 180 103 159Z')
  +p(w,'M95 146L104 145L102 154ZM132 140L141 138L137 147Z',1.6)
  +pen('M84 139L49 129M83 145L44 148M86 150L62 161M148 134L172 124M149 139L171 138M148 144L161 148',2.6);
 const helmet=p(n,'M29 105C12 14 123-15 158 56L166 79L54 109Z',6)
  +p(b,'M29 85C24 13 126-13 155 59Q123 22 73 46Q49 58 29 85Z')
  +p(k,'M59 82Q115 48 159 66L162 79L52 108Z')
  +pen('M34 66Q51 15 111 25',5,l)+pen('M46 47Q54 37 65 33',5,w)
  +pen('M81 30Q93 39 92 67',2,b)+e(w,64,48,6,7)+e(l,58,58,3)
  +g('translate(102 37) rotate(-7)',p(y,'M0 0H17V6H14V15L23 6H20V0H36V6H32L22 17L34 29H38V35H20V29H23L15 21L14 23V29H17V35H0V29H4V6H0Z',2.6)+pen('M6 4H13M7 9V19',2.2,w))
  +p(n,'M51 90Q114 48 186 74Q196 78 190 85Q185 93 159 87Q94 86 63 107Z',5)
  +p(y,'M55 90Q122 53 186 76L189 79Q118 72 59 102Z')
  +p(w,'M88 78L107 72L101 82L80 90ZM113 71L121 70L116 79L108 81Z')
  +g('rotate(-12 43 105)',e(n,41,104,22,30,5)+e(b,40,102,18,26)+e(n,43,106,16,23)+e(k,45,107,8,14)+e(l,33,89,4,6)+e(w,34,88,3));
 const head=g('translate(15 31) rotate(-20)',ear)+g('translate(144 9) rotate(11)',ear)+face+helmet;
 if(pose==='head')return wrap(head);
 const run=pose==='run', swing=pose==='swing', mitt=pose==='glove';
 const tail=p(a,'M78 146Q50 164 33 131C27 117 10 124 17 139Q37 178 82 160Z',4.6)
  +p(k,'M16 135Q18 119 29 130ZM24 146L35 136L40 143L30 153ZM41 161L48 149L55 152L50 164ZM63 165L65 152L71 150L73 163Z');
 const shoe=p(n,'M0 0L17 0Q22 2 23 7Q39 8 37 18L34 20H2Q-4 16 0 0Z',4)+p(y,'M4 4H9L15 9L19 5L21 9L15 13Z')+pen('M2 16H34',2.5,w)+pen('M25 11H30',2,l);
 const leg=p(n,'M0 1H24V31H1Z',4)+p(y,'M2 16H22V21H2Z')+p(w,'M-3-7Q10-13 27-5L26 12Q11 17-3 13Z',4)+p(s,'M16-4L24-3V10L17 12Z')+pen('M4-5V12M17-6V12',1.7)+g('translate(2 25)',shoe);
 const legs=run?g('translate(76 157) rotate(51) scale(-1 1)',leg)+g('translate(102 149) rotate(-28)',leg)
  :g('translate(90 146) rotate(14) scale(-1 1)',leg)+g('translate(107 151) rotate(-8)',leg);
 const body=p(w,'M65 110L122 101Q145 117 128 155Q97 163 68 155Q58 133 65 110Z',4.8)
  +p(s,'M65 114L127 107L130 119Q85 114 81 143L98 154L70 153Q65 137 65 114Z')
  +pen('M72 118L75 154M86 117L88 154M100 119L102 156M115 114L115 156M126 116L124 155',2.1)
  +p(n,'M92 110L124 109L110 127Z',3)+pen('M97 114L110 123L118 114',3,y)
  +p(k,'M67 145Q101 152 132 143L130 155Q106 162 68 156Z',3)
  +p(y,'M104 150L118 149L117 157L104 158Z')+pen('M108 154L114 153',2.7);
 const hand=p(w,'M0-9Q8-16 15-11Q23-12 25-5Q30 1 25 7Q22 13 13 12L1 9Z',4)
  +p(s,'M1 3Q15 10 25 5Q22 14 2 8Z')+pen('M13-11Q20-1 11-1L7-2M19-1L26-2M19 5L25 4',2.4);
 const arm=p(a,'M-3-11Q24-14 38-9V9Q19 16-2 13Z',4)+p(k,'M11-12L17 2L20-12ZM21 11L24-3L29 10Z')
  +p(w,'M27-10L36-11L37 11L29 12Z',3)
  +p(w,'M-11 12Q-21-13-3-17L11-16L13 13Z',4)+pen('M-8-15L-6 11M2-16L4 11',2)+pen('M9-14L11 11',3,y);
 const glove=g('translate(132 131) rotate(-15)',p('#b74717','M-16 12Q-34-3-24-22Q-18-29-12-19L-7-33Q-4-42 4-36Q13-43 19-34Q29-36 31-25Q42-24 36-9Q29 12 17 17L15 23H-10Z',5)
  +p('#f38b2a','M-21-9Q-28-24-19-22Q-13-19-10-9L-4-31Q-1-37 4-33L0-13L9-34Q17-38 16-29L10-9L21-29Q29-31 27-23L19-7L30-20Q39-19 31-9L19 6L-8 10Z')
  +p('#832921','M-12-6Q1-17 19-6Q12 14-5 10Z',3)+pen('M-17-15L-5 2M-15-5L-4-12M-8-19L-2-14M10-17L22-12M15-24L24-19M-9 13H15',2.5,'#ffbc57')
  +p(n,'M-9 12L16 11L14 22H-9Z',3)+pen('M-4 17H8',3,y));
 const wood=p('#ed972b','M-14-5L43-7L85-12Q100-13 100 0Q100 12 86 12L44 7L-14 5L-15 9H-22V-9H-15Z',4.3)
  +p('#ffdc6b','M-14-3L84-10Q94-10 97-2L-14 2Z')+pen('M56-5L85-7',3,w)
  +p('#b55e19','M25 3L90 4L94 2Q92 11 82 9Z')+pen('M-12 0H22',9,n);
 const bat=g('translate(65 127) rotate(-117) scale(1.12)',wood);
 const upper=run?'translate(63 0) rotate(9 61 90) scale(.64)':swing?'translate(43 4) rotate(6 61 90) scale(.62)':'translate(35 1) rotate(-4 61 90) scale(.64)';
 const back=run?g('translate(129 129) rotate(-1)',arm+g('translate(32 0)',hand)):mitt?g('translate(122 116) rotate(33)',arm):'';
 const front=run?g('translate(81 116) rotate(180)',arm+g('translate(33 0)',hand)):
  mitt?g('translate(73 123) rotate(23)',arm+g('translate(32 0)',hand))+glove:
  swing?g('translate(73 124) rotate(12)',arm)+g('translate(117 129) rotate(-19) scale(.8 1)',wood)+g('translate(102 132)',hand)+g('translate(120 124) rotate(-24)',hand):
  g('translate(102 128) rotate(174)',arm)+g('translate(64 127) rotate(73)',hand)+g('translate(75 114) rotate(170)',hand);
 return wrap((!run&&!mitt&&!swing?bat:'')+g(run?'translate(1 -56)':'',tail)+legs+back+g(run?'rotate(14 98 149)':'',body)+g(upper,head)+front);
}

const BallArt='<g shape-rendering="geometricPrecision" stroke-linecap="round"><circle r="10" fill="#fff" stroke="#07132a" stroke-width="1.2"/><path d="M-8 5.4Q4 9 9-3.6A9.7 9.7 0 0 1-8 5.4" fill="#c2d9fa"/><path d="M-5 -8.3Q1 0 -5 8.3M5 -8.3Q-1 0 5 8.3" stroke-width="1.35" stroke="#e62236" fill="none"/><path d="M-5 -5l2.7-1m-1.6 4 2.8-.3m-2.8 3.6 2.8.4m-3.8 3 2.6.9M5 -5l-2.7-1m1.6 4-2.8-.3m2.8 3.6-2.8.4m3.8 3-2.6.9" stroke="#e62236" fill="none" stroke-width=".85"/></g>';
const hdPose=p=>'<svg aria-hidden="true" class="pixel tiger-hd" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">'+ TigerArt(p)+'</svg>';
'use strict';
const Art=(()=>{
 const shades={k:'#061431',n:'#162e59',b:'#2b56a3',B:'#497fea',a:'#82c8ff',i:'#cff3ff',w:'#fff',l:'#fff8ad',y:'#ffda24',o:'#f88a19',d:'#c44913',r:'#fa3b38',R:'#98253c',v:'#95623d',h:'#ffc97a',g:'#52f397',G:'#108277',c:'#36e0f8',x:'#a9c6ec',p:'#ffab92'};
 const tile=(rows,s=1,x=0,y=0)=>{
  const layers={};
  rows.forEach((row,j)=>Array.from(row.matchAll(/(.)\1*/g)).forEach(m=>{if(shades[m[1]])(layers[m[1]]??=[]).push('M'+m.index+' '+j+'h'+m[0].length+'v1h-'+m[0].length+'Z')}));
  return '<g transform="translate('+x+' '+y+') scale('+s+')">'+Object.entries(layers).map(([k,v])=>'<path fill="'+shades[k]+'" d="'+v.join('')+'"/>').join('')+'</g>';
 };
 function svg(art,w,h=w){return '<svg viewBox="0 0 '+w+' '+h+'" fill="none" class="pixel" shape-rendering="crispEdges" aria-hidden="true">'+art+'</svg>'}
 const ball=['....kkkkk....','..kkwwwwwkk..','.krwwwwwwwrk.','.kwrwwwwwrwk.','kwwrrwwwrrwwk','kwwwrwwwrwwik','kwwrrwwwrrwik','kwwwrwwwrwixk','kiwrrwwwrrixk','.kiriiiiiRxk.','.kRixxxxxxRk.','..kkxxxxxkk..','....kkkkk....'];
 const bat=['.....................kkkk..','....................klllyk.','...................klylyok.','..................klyyyook.','.................klyyyoodk.','................klyyyoodk..','...............klyyyoodk...','..............klyyyoodk....','.............klyyyoodk.....','............klyyyoodk......','...........klyyyoodk.......','...........klyyoodk........','..........klyyoodk.........','..........klyoodk..........','.........klyodkk...........','........klyodk.............','.......klyodk..............','......klyodk...............','.....kwink.................','....kbnkk..................','...kwibk...................','.kkbnnk....................','kbnink.....................','kibkk......................','.kbk.......................','..k........................'];
 const glove=['.........kkkk...kkk.........','........koyyok.kohok........','....kkk.khyodkkhyodk..kk....','...khhokkhhodkkhyodkkohok...','...khyokkhoovkkhyodkkhodk...','...khhokkodddkkoddkkoook....','...kovokkyyodkkhyokkyodk....','...khhodkovvkkhyodkkodk.....','....khoodvddkkhoodkohdk.....','....kvooodvvykhoookodk......','....kohoyhhookyyyooodk..kkk.','....khohvvooodddvvodkkkkoook','....khohhooooooooddokkkohhok','....khhhooooddddddooookhyook','.....koohoddddddddoooohyook.','.....kvohodddvvvvdooohhoyok.','......kohhoovvvvdoohhhoook..','......kddohhddddoohhyoook...','.......kdvoohhyyyyoooddk....','.......kkoddvvvvvvoodkk.....','........kdddddddddddkk......','........khooooooooodk.......','........khoowwwwwoddk.......','........khoowrrrwoddk.......','........kodowwwwwdddk.......','.........kkkkkkkkkkk........'];
 const pc=['...kkkkkkkkkkkkkkkkkkkkkk...','..kwiiaaaaaaaaaaaaaaaaaaxk..','..kikkkkkkkkkkkkkkkkkkkkxk..','..kiknnnnnnnnnnnnnnnnnnkxk..','..kiknnnnnnnnnnggnnnnnnkxk..','..kiknnnnnnnnnnggnnnnnnkxk..','..kiknnnnggnnnggnnggnnnkxk..','..kiknnnggnnnnggnnnggnnkxk..','..kiknnggnnnnggnnnnnggnkxk..','..kiknggnnnnnggnnnnnnggkxk..','..kiknnggnnnggnnnnnnggnkxk..','..kiknnnggnnggnnnnnggnnkxk..','..kiknnnngnggnnnnnggnnnkxk..','..kiknnnnnnggnnnnnnnnnnkxk..','..kiknnnnnggnnnnnnnnnnnkxk..','..kiknnnnnnnnnnnnnnnnnnkxk..','..kikkkkkkkkkkkkkkkkkkkkxk..','..kixxxxxxxxxxxxxxxxggxgxk..','..kkkkkkkkkkkkkkkkkkkkkkkk..','.kwwwwwwwwwwwwwwwwwwwwwwwwk.','.kxbnbnbnbnbnbnbnbnbnbnbnxk.','kxibnbnbnbnbnbnbnbnbnbnbnixk','kxaaaaaaaawwwwwwwwaaaaaaaaxk','kbbbbbbbbbbbbbbbbbbbbbbbbbbk','.kkkkkkkkkkkkkkkkkkkkkkkkkk.'];
 const items={
 ball:'<svg class="pixel baseball-hd" aria-hidden="true" viewBox="-11 -11 22 22">'+BallArt+'</svg>',
 bat:svg(tile(bat,1,0,1)+tile(ball,1,13,14),28,28),
 glove:svg(tile(glove,1,0,1)+tile(ball,.98,8,6),28,28),
 pc:svg(tile(pc,1,0,2),28,28),
 cap:svg(tile(['.......kkkkkkkkk.......','......kkyyyyyyykk......','....kkbbbbbbbbbnnkk....','...kbbbaabbbnnnnnnnk...', '..kbbaabbbynnyynnnnnk..','..kbabbbbbyyyynnnnnnk..','.kbbbbbbbbyyynnnnnnnnk.','.kbbbbbnnnyyyynnnnnnnk.','.kbnnnnnnnynnyynnnnnnk.','.knnnnnnnnnnnyyyyyyyyyk','.knnnnnyyyyyyyyyoooook.','.kkkkkkyyyyyoooodddkk..','..kwwakkkkoooddkkkak...','..kwwiipppkkkkkwwiik...','...kippkwwkkpkwwkkk....','...kpppkwikkpkwikk.....','....kpppppppppppk......','.....kkppkkkkppk.......','.......kkppppkk........','.........kkkk..........']),23,20),
 cup:svg(tile(['..kkkkkkkkkkkkk..','..klllyyyyyyyok..','kkklyyyyyyyyookkk','kyklyyylyyyyookyk','koklyylllyyyookok','koklyyylyyyyookok','kookyyyyyyyookook','.kkkoyyyyyyookkk.','....koyyyyook....','.....kkoookk.....','.......kyk.......','......klyok......','.....klyyyok.....','....kkkkkkkkk....','....knnnnnnnk....','...kbblyyyybnk...','...kkkkkkkkkkk...']),17),
 star:svg(tile(['.......kk.......','......kyyk......','......klok......','.....klyyok.....','.....klyyok.....','kkkkklyyyyokkkkk','kyyyyyyyyyyyyyok','.koyyyyyyyyyyok.','..koyyyyyyyyok..','...koyyyyyyok...','...koyyyyyyok...','..koyyyyyyyyok..','..koyyykkoyyok..','..kyykk..kkook..','.kkkk......kkkk.']),16,15),
 ticket:svg(tile(['..kkkkkkkkkkkkkkkkk..','.klllyyyyyyyyyyyyook.','.klyyyyyyyyyyykyyyok.','.klyyyyoyyyyyykyyyok.','..kyyyooooyyyyyyyok..','..kyyooooooyyykyyok..','..kyyyooooyyyykyyok..','.klyyyoyyoyyyyyyyyok.','.klyyyyyyyyyyykyyyok.','.koooooooooooooooook.','..kkkkkkkkkkkkkkkkk..']),21,11),
 speaker:svg('<path fill="currentColor" d="M1 6h4V5h1V4h1V3h1V2h2v14H8v-1H7v-1H6v-1H5v-1H1zM12 6h2v6h-2zM15 3h2v2h-2zM17 5h2v8h-2zM15 13h2v2h-2z"/>',20,18),
 silent:svg('<path fill="currentColor" d="M1 6h4V5h1V4h1V3h1V2h2v14H8v-1H7v-1H6v-1H5v-1H1zM12 5h2v2h-2zM18 5h2v2h-2zM14 7h4v4h-4zM12 11h2v2h-2zM18 11h2v2h-2z"/>',20,18),
 help:svg('<path fill="currentColor" d="M5 1h9v2h2v6h-2v1h-3v3H8V9h2V7h3V4H6v3H3V3h2zM8 15h3v3H8z"/>',19),
 tiger:hdPose("head"),
 ready:hdPose("bat"),
 contact:hdPose("swing"),
 };
 return name=>items[name]||'';
})();
