/* 賢太郎のタイピング甲子園 | Typing vocabulary and incremental input recognizer */
(() => {
  'use strict';
  const courses = [
    {
      name:'野球のきほん', desc:'短いことばで、まずは１本！',
      words:[
        ['虎','とら'],['球','たま'],['打つ','うつ'],['塁','るい'],
        ['勝ち','かち'],['守る','まもる'],['投げる','なげる'],['走る','はしる'],
        ['捕る','とる'],['声','こえ'],['右','みぎ'],['左','ひだり'],
        ['速い','はやい'],['高い','たかい'],['野球','やきゅう'],['試合','しあい'],
        ['ヒット','ひっと'],['バット','ばっと'],['ボール','ぼーる'],['グラブ','ぐらぶ'],
        ['ベース','べーす'],['素振り','すぶり'],['点','てん'],['アウト','あうと']
      ]
    },
    {
      name:'阪神応援団', desc:'甲子園にとどけ、虎の声！',
      words:[
        ['阪神','はんしん'],['賢太郎','けんたろう'],['甲子園','こうしえん'],['タイガース','たいがーす'],
        ['虎ファン','とらふぁん'],['六甲おろし','ろっこうおろし'],['黄と黒','きとくろ'],['たてじま','たてじま'],
        ['メガホン','めがほん'],['応援団','おうえんだん'],['応援歌','おうえんか'],['スタンド','すたんど'],
        ['虎のエース','とらのえーす'],['阪神電車','はんしんでんしゃ'],['ジェット風船','じぇっとふうせん'],['かっとばせ','かっとばせ'],
        ['満員','まんいん'],['燃えろ阪神','もえろはんしん'],['勝ったで','かったで'],['六甲山','ろっこうさん'],
        ['虎のしっぽ','とらのしっぽ'],['背番号','せばんごう'],['優勝','ゆうしょう'],['打て賢太郎','うてけんたろう']
      ]
    },
    {
      name:'名プレー集', desc:'打って、走って、守りぬけ！',
      words:[
        ['ホームラン','ほーむらん'],['盗塁','とうるい'],['二塁打','にるいだ'],['空振り三振','からぶりさんしん'],
        ['流し打ち','ながしうち'],['送りバント','おくりばんと'],['直球勝負','ちょっきゅうしょうぶ'],['ダブルプレー','だぶるぷれー'],
        ['タッチアップ','たっちあっぷ'],['スライディング','すらいでぃんぐ'],['満塁弾','まんるいだん'],['外野フライ','がいやふらい'],
        ['全力投球','ぜんりょくとうきゅう'],['内野安打','ないやあんだ'],['逆転勝ち','ぎゃくてんがち'],['変化球','へんかきゅう'],
        ['完封勝利','かんぷうしょうり'],['ピッチャー','ぴっちゃー'],['キャッチャー','きゃっちゃー'],['ヒットエンドラン','ひっとえんどらん'],
        ['サヨナラ勝ち','さよならがち'],['好返球','こうへんきゅう'],['スクイズ','すくいず'],['ファインプレー','ふぁいんぷれー']
      ]
    },
    {
      name:'体育の時間', desc:'校庭もプールも全力でいこう！',
      words:[
        ['体育','たいいく'],['鉄棒','てつぼう'],['なわとび','なわとび'],['走り高とび','はしりたかとび'],
        ['組体操','くみたいそう'],['側転','そくてん'],['マット運動','まっとうんどう'],['とび箱','とびばこ'],
        ['逆上がり','さかあがり'],['水泳','すいえい'],['クロール','くろーる'],['平泳ぎ','ひらおよぎ'],
        ['サッカー','さっかー'],['ドッジボール','どっじぼーる'],['バスケット','ばすけっと'],['バトンパス','ばとんぱす'],
        ['短距離走','たんきょりそう'],['持久走','じきゅうそう'],['運動会','うんどうかい'],['リレー','りれー'],
        ['体育館','たいいくかん'],['準備運動','じゅんびうんどう'],['前転','ぜんてん'],['みんなで走る','みんなではしる']
      ]
    },
    {
      name:'熱血必殺技', desc:'自分だけの大技を決めろ！',
      words:[
        ['虎の一撃','とらのいちげき'],['黄金スイング','おうごんすいんぐ'],['火の玉バント','ひのたまばんと'],['稲妻ダッシュ','いなずまだっしゅ'],
        ['満月カーブ','まんげつかーぶ'],['大空ジャンプ','おおぞらじゃんぷ'],['電光盗塁','でんこうとうるい'],['流星キャッチ','りゅうせいきゃっち'],
        ['黒虎ボール','くろとらぼーる'],['空飛ぶ魔球','そらとぶまきゅう'],['ど根性打法','どこんじょうだほう'],['大地スライダー','だいちすらいだー'],
        ['砂ぼこり走法','すなぼこりそうほう'],['爆風タッチ','ばくふうたっち'],['熱血フルパワー','ねっけつふるぱわー'],['千本ノック拳','せんぼんのっくけん'],
        ['雷バット','かみなりばっと'],['超速レーザー','ちょうそくれーざー'],['風切り投法','かぜきりとうほう'],['不死鳥の翼','ふしちょうのつばさ'],
        ['鉄壁ガード','てっぺきがーど'],['気合の一球','きあいのいっきゅう'],['逆転大砲','ぎゃくてんたいほう'],['賢太郎スペシャル','けんたろうすぺしゃる']
      ]
    }
  ];
  // JIS physical code -> unshifted kana, shifted kana. Dakuten take a separate stroke.
  const jis = {
    Digit1:['ぬ',''],Digit2:['ふ',''],Digit3:['あ','ぁ'],Digit4:['う','ぅ'],Digit5:['え','ぇ'],
    Digit6:['お','ぉ'],Digit7:['や','ゃ'],Digit8:['ゆ','ゅ'],Digit9:['よ','ょ'],Digit0:['わ','を'],
    Minus:['ほ',''],Equal:['へ',''],IntlYen:['ー',''],
    KeyQ:['た',''],KeyW:['て',''],KeyE:['い','ぃ'],KeyR:['す',''],KeyT:['か',''],KeyY:['ん',''],
    KeyU:['な',''],KeyI:['に',''],KeyO:['ら',''],KeyP:['せ',''],BracketLeft:['゛',''],BracketRight:['゜','「'],
    KeyA:['ち',''],KeyS:['と',''],KeyD:['し',''],KeyF:['は',''],KeyG:['き',''],KeyH:['く',''],
    KeyJ:['ま',''],KeyK:['の',''],KeyL:['り',''],Semicolon:['れ',''],Quote:['け',''],Backslash:['む','」'],
    KeyZ:['つ','っ'],KeyX:['さ',''],KeyC:['そ',''],KeyV:['ひ',''],KeyB:['こ',''],KeyN:['み',''],
    KeyM:['も',''],Comma:['ね','、'],Period:['る','。'],Slash:['め','・'],IntlRo:['ろ','']
  };

  const table = Object.create(null);
  const vowels = 'aiueo';
  const row = (kana,consonants,vs = vowels) => {
    [...kana].forEach((k,i) => {table[k] = consonants.split(' ').map(c => c + vs[i]);});
  };
  row('あいうえお',''); row('かきくけこ','k'); row('さしすせそ','s');
  row('たちつてと','t'); row('なにぬねの','n'); row('はひふへほ','h'); row('まみむめも','m');
  row('やゆよ','y','auo'); row('らりるれろ','r'); row('わを','w','ao');
  row('がぎぐげご','g'); row('ざじずぜぞ','z'); row('だぢづでど','d');
  row('ばびぶべぼ','b'); row('ぱぴぷぺぽ','p'); row('ぁぃぅぇぉ','x l'); row('ゃゅょ','xy ly','auo');
  Object.assign(table,{
    し:['shi','si','ci'],ち:['chi','ti'],つ:['tsu','tu'],ふ:['fu','hu'],じ:['ji','zi'],
    か:['ka','ca'],く:['ku','cu','qu'],こ:['ko','co'],せ:['se','ce'],い:['i','yi'],う:['u','wu','whu'],
    ゔ:['vu'],ゎ:['xwa','lwa'],ー:['-'],'、':[','],'。':['.'],'・':['/'],
    ふぁ:['fa','fwa'],ふぃ:['fi','fyi','fwi'],ふぇ:['fe','fye','fwe'],ふぉ:['fo','fwo'],
    てぃ:['thi'],でぃ:['dhi'],てゅ:['thu'],でゅ:['dhu'],とぅ:['twu'],どぅ:['dwu'],
    うぃ:['wi','whi'],うぇ:['we','whe'],うぉ:['who'],いぇ:['ye'],すぃ:['swi'],ずぃ:['zwi'],
    くぁ:['qa','kwa'],くぃ:['qi','kwi'],くぇ:['qe','kwe'],くぉ:['qo','kwo'],
    ぐぁ:['gwa'],ぐぃ:['gwi'],ぐぇ:['gwe'],ぐぉ:['gwo'],
    つぁ:['tsa'],つぃ:['tsi'],つぇ:['tse'],つぉ:['tso'],
    ゔぁ:['va'],ゔぃ:['vi'],ゔぇ:['ve'],ゔぉ:['vo']
  });
  for (const [k,prefixes] of Object.entries({
    き:'ky',ぎ:'gy',し:'sh sy',じ:'j jy zy',ち:'ch ty cy',ぢ:'dy',に:'ny',ひ:'hy',び:'by',
    ぴ:'py',み:'my',り:'ry',ふ:'fy',ゔ:'vy'
  })) {
    [...'ゃゅょぇ'].forEach((v,i) => {table[k+v] ||= prefixes.split(' ').map(p => p+'auoe'[i]);});
  }

  // Each edge holds an accepted spelling and the next reading position. Keep all
  // viable edges, so a valid alternative immediately changes the suggested suffix.
  function compile(kana) {
    const edges = Array.from({length:kana.length+1}, () => []);
    for (let i=kana.length-1;i>=0;i--) {
      // Track reading position and the unconsumed part of each possible spelling.
      // A doubled consonant spans two kana, but the small っ appears midway.
      const add = (keys,to=i+1,doubles=0) => edges[i].push({keys,to,from:i,used:0,doubles});
      if (kana[i]==='ん') {
        if (i+1<kana.length && !/^[aiueoy]/.test(edges[i+1][0].keys) && kana[i+1]!=='ん') add('n');
        add('nn'); add("n'"); add('xn');
      } else if (kana[i]==='っ') {
        for (const {keys,to,doubles} of edges[i+1]) {
          if (/^ch/.test(keys)) add('t'+keys,to,1+doubles);
          if (/^[bcdfghjkmprstvwzq]/.test(keys)) add(keys[0]+keys,to,1+doubles);
        }
        for (const spelling of ['xtu','ltu','xtsu','ltsu']) add(spelling);
      } else {
        for (const size of [2,1]) {
          if (i+size<=kana.length) {
            for (const spelling of table[kana.slice(i,i+size)]||[]) add(spelling,i+size);
          }
        }
      }
      if (!edges[i].length) throw new Error('未対応のかな '+kana[i]);
    }
    return edges;
  }

  function start(kana, mode='roma') {
    kana = kana.normalize('NFC').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0)-96));
    let typed = '';
    if (mode==='kana') {
      const strokes = kana.normalize('NFD').replace(/\u3099/g,'゛').replace(/\u309a/g,'゜');
      return {
        get typed(){return typed;},
        get japanese(){
          return typed.replace(/゛/g,'\u3099').replace(/゜/g,'\u309a').normalize('NFC');
        },
        get pending(){return '';},
        get rest(){return strokes.slice(typed.length);},
        get done(){return typed.length===strokes.length;},
        input(key){
          if (typed.length===strokes.length || key!==strokes[typed.length]) return false;
          typed+=key;
          return true;
        }
      };
    }
    const edges = compile(kana);
    const preferred = Array(kana.length+1).fill('');
    for (let i=kana.length-1;i>=0;i--) {
      const {keys,to}=edges[i][0];
      preferred[i]=keys+preferred[to];
    }
    let active=edges[0];
    // Always follow the same valid path as the key hint. A second consonant
    // resolves the preceding っ and starts the next syllable (tt → っ + t).
    const smallTsu = e => Math.min(e.doubles,Math.max(0,e.used-1));
    return {
      get typed(){return typed;},
      get japanese(){
        const e=active[0];
        return e ? kana.slice(0,e.from+smallTsu(e)) : kana;
      },
      get pending(){
        const e=active[0];
        return e ? typed.slice(typed.length-e.used+smallTsu(e)) : '';
      },
      get rest(){return active.length ? active[0].keys+preferred[active[0].to] : '';},
      get done(){return !active.length;},
      input(key) {
        if (!active.length || typeof key!=='string') return false;
        if (key==='Enter' && kana.endsWith('ん') && typed.endsWith('n') &&
            active.some(e => e.to===kana.length && e.keys==="'")) {
          active=[];
          return true;
        }
        if (key.length!==1) return false;
        key=key.toLowerCase();
        const next=[];
        for (const {keys,to,from,used,doubles} of active) {
          if (key!==keys[0]) continue;
          if (keys.length>1) next.push({keys:keys.slice(1),to,from,used:used+1,doubles});
          else if (to===kana.length) {
            active=[];
            typed+=key;
            return true;
          } else next.push(...edges[to]);
        }
        if (!next.length) return false;
        active=next;
        typed+=key;
        return true;
      }
    };
  }
  window.Batting = {courses,start,jis};
})();
