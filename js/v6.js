// Speech is optional: a failed microphone module must not block tap games.
let createSpeech=null,classifySpeech=null;
const $=s=>document.querySelector(s);
const pictures=`🐶|犬|dog|animals;🐱|猫|cat|animals;🐰|ウサギ|rabbit|animals;🦁|ライオン|lion|animals;🐼|パンダ|panda|animals;🐸|カエル|frog|animals;🐵|サル|monkey|animals;🐧|ペンギン|penguin|animals;🐢|カメ|turtle|animals;🦋|チョウ|butterfly|animals;🐘|ゾウ|elephant|animals;🦒|キリン|giraffe|animals;🐬|イルカ|dolphin|animals;🐙|タコ|octopus|animals;🐝|ハチ|bee|animals;🐷|ブタ|pig|animals;🐻|クマ|bear|animals;🐨|コアラ|koala|animals;🦊|キツネ|fox|animals;🐺|オオカミ|wolf|animals;🦄|ユニコーン|unicorn|animals;🦓|シマウマ|zebra|animals;🦔|ハリネズミ|hedgehog|animals;🦀|カニ|crab|animals;🦉|フクロウ|owl|animals;🦜|オウム|parrot|animals;🐴|馬|horse|animals;🐮|牛|cow|animals;🐔|ニワトリ|chicken|animals;🐳|クジラ|whale|animals;🐊|ワニ|crocodile|animals;🐿️|リス|squirrel|animals;🍎|リンゴ|apple|food;🍌|バナナ|banana|food;🍓|イチゴ|strawberry|food;🍇|ブドウ|grapes|food;🍉|スイカ|watermelon|food;🍋|レモン|lemon|food;🍒|サクランボ|cherries|food;🍍|パイナップル|pineapple|food;🥕|ニンジン|carrot|food;🥦|ブロッコリー|broccoli|food;🍕|ピザ|pizza|food;🍔|ハンバーガー|hamburger|food;🍩|ドーナツ|donut|food;🍦|アイスクリーム|ice cream|food;🍪|クッキー|cookie|food;🍞|パン|bread|food;🥐|クロワッサン|croissant|food;🍰|ケーキ|cake|food;🍿|ポップコーン|popcorn|food;🥑|アボカド|avocado|food;🍑|モモ|peach|food;🍐|ナシ|pear|food;🍄|キノコ|mushroom|food;🌽|トウモロコシ|corn|food;🌶️|トウガラシ|chili pepper|food;🍅|トマト|tomato|food;🥚|卵|egg|food;🧀|チーズ|cheese|food;🍤|エビフライ|fried shrimp|food;🍣|寿司|sushi|food;🍙|おにぎり|rice ball|food;🚗|車|car|things;🚲|自転車|bicycle|things;✈️|飛行機|airplane|things;🚀|ロケット|rocket|things;⚽|サッカーボール|soccer ball|things;🎸|ギター|guitar|things;📚|本|books|things;⏰|時計|clock|things;🔑|鍵|key|things;☂️|傘|umbrella|things;🎈|風船|balloon|things;👑|王冠|crown|things;🎁|プレゼント|present|things;🧸|ぬいぐるみ|teddy bear|things;💎|ダイヤモンド|diamond|things;👟|靴|shoe|things;🎧|ヘッドホン|headphones|things;📷|カメラ|camera|things;💻|パソコン|computer|things;📱|スマートフォン|smartphone|things;🎮|ゲーム機|game controller|things;🧭|コンパス|compass|things;🎨|絵の具|palette|things;🪥|歯ブラシ|toothbrush|things;🪑|椅子|chair|things;🛏️|ベッド|bed|things;🎒|リュック|backpack|things;✏️|鉛筆|pencil|things;🖍️|クレヨン|crayon|things;🔦|懐中電灯|flashlight|things;🪁|たこ|kite|things;🕯️|ろうそく|candle|things;🏀|バスケットボール|basketball|things;🎾|テニスボール|tennis ball|things;🏆|トロフィー|trophy|things;🥁|太鼓|drum|things;🎷|サックス|saxophone|things;🚂|列車|train|things;🛴|キックボード|scooter|things;🚌|バス|bus|things;⛵|ヨット|sailboat|things;🏠|家|house|things;🌈|虹|rainbow|things;☀️|太陽|sun|things;🌙|月|moon|things;⭐|星|star|things;🌻|ヒマワリ|sunflower|things;🌵|サボテン|cactus|things;🌳|木|tree|things;🌷|チューリップ|tulip|things;❄️|雪|snowflake|things;🔥|炎|fire|things;💡|電球|light bulb|things;🎵|音符|music note|things;⚓|いかり|anchor|things;💌|手紙|letter|things`.split(';').map((s,id)=>{const [emoji,ja,en,category]=s.split('|');return {emoji,ja,en,category,id};});
export const pictureCount=pictures.length;
const state={phase:'lobby',mode:'missing',lang:'ja',input:'tap',count:6,category:'all',round:1,total:10,scores:[0,0],data:null,choices:[],sound:true,penalty:true,pending:null};
let timer=null,voiceLive=false,voiceBlocked=false,ctx=null;
function delay(fn,ms){clearTimeout(timer);timer=setTimeout(fn,ms);}
const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
function createRound(){const pool=shuffle(pictures.filter(p=>state.category==='all'||state.category===p.category));const n=state.count;const a=pool.slice(0,n),answer=a[0];const b=state.mode==='missing'?a.slice(1):[answer,...pool.slice(n,n*2-1)];if(b.length===0||new Set(b.map(x=>x.id)).size!==b.length)throw Error('Invalid round');return {left:shuffle(a),right:shuffle(b),answer};}
function status(text){$('#status').textContent=text;}
function tone(ok){if(!state.sound)return;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;ctx ||=new Audio();if(ctx.state==='suspended')ctx.resume();const now=ctx.currentTime;for(const [f,t,l] of(ok?[[590,0,.12],[830,.12,.15],[1130,.27,.25]]:[[240,0,.15],[160,.16,.21]])){const o=ctx.createOscillator(),g=ctx.createGain();o.type=ok?'sine':'triangle';o.frequency.setValueAtTime(f,now+t);g.gain.setValueAtTime(.001,now+t);g.gain.exponentialRampToValueAtTime(.15,now+t+.02);g.gain.exponentialRampToValueAtTime(.001,now+t+l);o.connect(g).connect(ctx.destination);o.start(now+t);o.stop(now+t+l+.02);}}catch{}}
function burst(text,correct,player){const el=$('#burst');el.textContent=text;el.className='burst '+(correct?'correct':'wrong');void el.offsetWidth;el.classList.add('show');$('#player'+player).classList.add(correct?'win':'miss');setTimeout(()=>$('#player'+player)?.classList.remove('win','miss'),720);try{if(navigator.vibrate)navigator.vibrate(correct?[45,30,45]:[90]);}catch{}}
function renderScores(){for(let p=0;p<2;p++)$('#points'+p).textContent=state.scores[p];}
function drawCard(el,items){el.replaceChildren();items.forEach((p,i)=>{const angle=-Math.PI/2+2*Math.PI*i/items.length,r=items.length<5?30:items.length>6?35:33;const chip=document.createElement('span');chip.className='token';chip.dataset.id=p.id;chip.style.left=(50+Math.cos(angle)*r)+'%';chip.style.top=(50+Math.sin(angle)*r)+'%';chip.textContent=p.emoji;chip.setAttribute('aria-label',p[state.lang]);el.append(chip);});}
function paint(){for(const [id,items] of [['cardA',state.data.left],['cardB',state.data.right]])drawCard($('#'+id),items);for(let p=0;p<2;p++){const el=$('#answers'+p);el.replaceChildren();for(const x of state.choices){const b=document.createElement('button');b.type='button';b.className='answer-tile';const icon=document.createElement('span');icon.className='answer-icon';icon.textContent=x.emoji;b.append(icon);b.setAttribute('aria-label',x[state.lang]);b.addEventListener('click',()=>tap(x,p));el.append(b);}}}
function setPhase(phase){state.phase=phase;$('#table').dataset.phase=phase;$('#first').disabled=phase!=='waiting';$('#second').disabled=phase!=='first';}
function nextRound(){window.shoutSpotBonusCancel?.();stopMic();clearTimeout(timer);if(state.round>state.total){finishGame();return;}state.data=createRound();state.choices=shuffle(state.data.left);paint();$('#roundNumber').textContent=String(state.round).padStart(2,'0')+' / '+state.total;$('#burst').textContent='';$('#burst').className='burst';$('#cue').textContent='';$('#cue').className='cue';setPhase('waiting');status('① 1枚目を表示');}
function showFirst(){if(state.phase!=='waiting')return;setPhase('first');$('#cue').textContent='';status('② 2枚目を表示');}
function showSecond(){if(state.phase!=='first')return;setPhase('entering');status('READY…');$('#cue').className='cue ready';$('#cue').textContent='READY';if(state.input!=='tap'){voiceBlocked=false;startMic();}delay(()=>{if(state.phase!=='entering')return;setPhase('playing');$('#cue').textContent='GO!';$('#cue').className='cue go';status('GO! 早く見つけよう！');if(state.input!=='tap'&&!voiceLive&&!voiceBlocked)startMic();},830);}
function toneEntrance(){if(!state.sound)return;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;ctx ||=new Audio();const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(370,ctx.currentTime);o.frequency.exponentialRampToValueAtTime(790,ctx.currentTime+.15);g.gain.setValueAtTime(.12,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.2);o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+.21);}catch{}}
function resolve(player,correct){if(state.phase!=='playing'&&state.phase!=='claim')return;clearTimeout(timer);stopMic();state.pending=null;setPhase('resolved');if(correct)state.scores[player]++;else if(state.penalty)state.scores[player]--;renderScores();tone(correct);window.shoutSpotFx?.(correct,player);burst((correct?'✨ +1':'−1')+'  P'+(player+1),correct,player);$('#cue').textContent=correct?'正解！':'お手つき！';$('#cue').className='cue '+(correct?'hit':'foul');status(correct?'正解！':'お手つき！');if(correct){for(const t of document.querySelectorAll('.token'))if(Number(t.dataset.id)===state.data.answer.id)t.classList.add('found');}
if(correct&&$('#configBonus')?.checked&&window.shoutSpotBonus){setPhase('bonus');status('英語チャレンジ！ 読むボタンで +1点');window.shoutSpotBonus({player,answer:state.data.answer,award:()=>{if(state.phase!=='bonus')return;state.scores[player]++;renderScores();},done:()=>{if(state.phase!=='bonus')return;state.round++;nextRound();}});return;}
window.shoutSpotShowWord?.(state.data.answer.en,state.data.answer.ja);
delay(()=>{if(state.phase!=='resolved')return;state.round++;nextRound();},correct?1600:1250);}
function tap(item,p){if(state.phase!=='playing'||state.input==='voice')return;resolve(p,item.id===state.data.answer.id);}
function askPlayer(correct){state.pending=correct;setPhase('claim');status('答えた人を選んでください');$('#claim').showModal();}
let microphone={supported:false,stop(){},start(){}};
const speechCallbacks={onState:s=>{voiceLive=['starting','listening'].includes(s);$('#mic').textContent=voiceLive?'● MIC':'○ MIC';if(['not-allowed','unsupported','audio-capture','network','service-not-allowed','failed'].includes(s)){voiceBlocked=true;if(state.input==='voice'){state.input='tap';$('#configInput').value='tap';$('#mic').hidden=true;if(state.phase==='playing')status('音声を使えないため、タップで回答してください');}}},onText:()=>{},onFinal:(text,alternatives)=>{if(state.phase!=='playing')return;const verdict=classifySpeech(alternatives||[text],state.data,state.lang,'cards');if(verdict.type==='ignored')return;stopMic();askPlayer(verdict.type==='correct');}};
import('./speech.js?v=20261211').then(module=>{createSpeech=module.createSpeech;classifySpeech=module.classifySpeech;microphone=createSpeech(speechCallbacks);}).catch(error=>console.warn('Optional speech module unavailable',error));
function startMic(){if(!microphone.supported||voiceBlocked||!['entering','playing'].includes(state.phase))return;try{microphone.start(state.lang);}catch(error){speechCallbacks.onState('failed');console.warn('Microphone could not start',error);}}
function stopMic(){microphone.stop();voiceLive=false;$('#mic').textContent='○ MIC';}
function finishGame(){setPhase('done');const a=state.scores[0],b=state.scores[1];$('#finalScores').textContent=`P1  ${a}点  ─  P2  ${b}点`+'\n'+(a===b?'引き分け！':(a>b?'P1':'P2')+' の勝ち！');$('#finish').showModal();}
function configure(){state.mode=$('#configMode').value;state.lang=$('#configLang').value;state.input=$('#configInput').value;if(state.input!=='tap'&&!microphone.supported){state.input='tap';$('#configInput').value='tap';}state.count=Number($('#configCount').value);state.category=$('#configCategory').value;state.total=Number($('#configRounds').value);state.penalty=$('#configPenalty').checked;state.sound=$('#configSound').checked;$('#modeName').textContent=state.mode==='missing'?'ないもの探し':'おなじもの探し';$('#mic').hidden=state.input==='tap';}
function reset(){window.shoutSpotBonusCancel?.();clearTimeout(timer);stopMic();configure();state.round=1;state.scores=[0,0];renderScores();nextRound();}
const playButton=$('#play');
function startGame(){
 if(state.phase!=='lobby')return;
 playButton.disabled=true;
 try{
  reset();
  const splash=$('#splash');
  splash.style.pointerEvents='none';
  splash.classList.add('vanish');
  setTimeout(()=>{splash.hidden=true;},400);
 }catch(error){
  console.error('Shout Spot startup failed',error);
  state.phase='lobby';
  $('#first').disabled=true;$('#second').disabled=true;
  playButton.disabled=false;
  playButton.textContent='もう一度 PLAY';
  const message=$('#bootStatus');
  if(message)message.textContent='開始できませんでした。もう一度お試しください。';
 }
}
playButton.addEventListener('click',startGame);
$('#first').addEventListener('click',showFirst);$('#second').addEventListener('click',showSecond);
$('#gear').addEventListener('click',()=>{window.shoutSpotBonusPause?.();stopMic();$('#settings').showModal();});
$('#closeSettings').addEventListener('click',()=>$('#settings').close());
$('#applySettings').addEventListener('click',()=>{$('#settings').close();if(state.phase!=='lobby')reset();});
$('#mic').addEventListener('click',()=>{if(state.phase!=='playing')return;if(voiceLive){voiceBlocked=true;stopMic();}else{voiceBlocked=false;startMic();}});
for(let p=0;p<2;p++)$('#claim'+p).addEventListener('click',()=>{const answer=state.pending;$('#claim').close();resolve(p,answer);});
$('#claimCancel').addEventListener('click',()=>{$('#claim').close();state.pending=null;setPhase('playing');status('GO! 続けよう');if(state.input!=='tap')startMic();});
$('#replay').addEventListener('click',()=>{$('#finish').close();reset();});
$('#fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen?.();}catch{}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopMic();});
window.addEventListener('pagehide',event=>{if(!event.persisted)clearTimeout(timer);stopMic();});
window.addEventListener('pageshow',event=>{
 if(!event.persisted)return;
 if(state.phase==='bonus'){state.round++;nextRound();}
 else if(state.phase==='playing'&&state.input!=='tap'){state.input='tap';$('#configInput').value='tap';$('#mic').hidden=true;status('GO! タップで続けよう');}
});
playButton.dataset.ready='1';playButton.textContent='▶　PLAY';playButton.disabled=false;
const bootStatus=$('#bootStatus');if(bootStatus)bootStatus.textContent='';

