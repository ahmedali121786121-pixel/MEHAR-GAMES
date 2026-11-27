function openGame(game){
 if(game==="ludo"){chooseLudoMode("classic");return;}
 const names={snakes:"Snakes & Ladders",carrom:"Carrom"};
 const name=names[game];
 if(!name)return;
 panel(`
 <div style="background:linear-gradient(145deg,#101010,#242424);color:white;border:1px solid #c9a65b;border-radius:20px;padding:30px 20px;text-align:center;position:relative;overflow:hidden">
  <button onclick="document.getElementById('meharSettings').remove()" style="position:absolute;right:14px;top:12px;background:none;border:0;color:#d8bd79;font-size:27px">×</button>
  <div style="font-size:48px;margin:15px 0">✨</div>
  <div style="color:#e5c477;font-size:27px;font-weight:900;letter-spacing:2px">COMING SOON</div>
  <div style="height:2px;width:65px;background:#c9a65b;margin:17px auto"></div>
  <div style="font-size:21px;font-weight:700;margin:12px 0">${name}</div>
  <p style="color:#ddd;font-size:14px;line-height:1.8">Something amazing is on its way!<br>We're working hard to bring you an exciting gaming experience.</p>
  <div style="color:#e5c477;font-weight:700;margin-top:18px">STAY TUNED ❤️</div>
 </div>`);

}
function chooseLudoMode(mode){
 localStorage.setItem("mehar_ludo_mode","classic");
 panel(header("👑 MEHAR LUDO KING","document.getElementById('meharSettings').remove()")+`
 <div class="mh-subtitle">SELECT PLAYERS</div>
 <select id="ludoPlayerCount" class="mh-menu" onchange="renderLudoPlayers()" style="width:100%">
 ${Array.from({length:3},(_,i)=>`<option value="${i+2}">${i+2} PLAYERS</option>`).join("")}
 </select>
 <div id="ludoPlayerSetup"></div>
 <p class="mh-note">Dice rolls automatically. If only one pawn can move, it moves automatically. If multiple pawns can move, choose one yourself.</p>
 <button class="mh-submit" onclick="startLudoMatch()">CONTINUE</button>
 <button class="mh-back" onclick="document.getElementById('meharSettings').remove()">← BACK</button>
 `);
 renderLudoPlayers();
}
function renderLudoPlayers(){
 const count=Number(document.getElementById("ludoPlayerCount")?.value||2);
 const colors=["RED","GREEN","YELLOW","BLUE"];
 const root=document.getElementById("ludoPlayerSetup");
 if(!root)return;
 root.innerHTML=Array.from({length:count},(_,i)=>`
 <div class="mh-setting-row" style="display:block">
 <b style="color:${colors[i].toLowerCase()}">${colors[i]} PLAYER ${i+1}</b>
 <input id="ludoName${i}" placeholder="Player ${i+1} name" value="Player ${i+1}" style="width:100%;padding:10px;margin:8px 0;border-radius:8px">
 <select id="ludoType${i}" class="mh-menu" style="width:100%;margin:0;padding:10px">
 <option value="human">HUMAN</option><option value="ai">COMPUTER AI</option>
 </select>
 </div>`).join("");
}

function startLudoMatch(){
 const count=Number(document.getElementById("ludoPlayerCount")?.value||2);
 const colors=["#ef3434","#20b96b","#e8c52a","#2589ef"];
 const players=Array.from({length:count},(_,i)=>({
  name:(document.getElementById("ludoName"+i)?.value||("Player "+(i+1))).trim(),
  type:document.getElementById("ludoType"+i)?.value||"human",
  color:colors[i],pawns:[-1,-1,-1,-1]
 }));
 localStorage.setItem("mehar_ludo_players",JSON.stringify(players));
 ML.game={players,turn:0,dice:0,legal:[],busy:false,mode:localStorage.getItem("mehar_ludo_mode")||"classic"};
 mlShowBoard();
}

const themes=[
 ["Royal Blue","linear-gradient(135deg,#061b49,#1265a8)"],
 ["Golden King","linear-gradient(135deg,#4b2800,#e4a923)"],
 ["Emerald","linear-gradient(135deg,#003d2d,#16a66b)"],
 ["Ruby Red","linear-gradient(135deg,#4b0012,#d9234d)"],
 ["Purple Galaxy","linear-gradient(135deg,#190039,#812bd4)"],
 ["Ocean Blue","linear-gradient(135deg,#002b50,#00a6c7)"],
 ["Dark Shadow","linear-gradient(135deg,#080808,#424242)"],
 ["Diamond Ice","linear-gradient(135deg,#16465c,#a5f1ff)"],
 ["Rainbow","linear-gradient(135deg,#ff405b,#713bdb,#00b9c8)"],
 ["Neon Green","linear-gradient(135deg,#003b14,#39ff14)"],
 ["Rose Gold","linear-gradient(135deg,#602b38,#e9a5a9)"],
 ["Sunset","linear-gradient(135deg,#8a2500,#ffb02e)"],
 ["Cyberpunk","linear-gradient(135deg,#17002f,#ed00ff)"],
 ["Silver King","linear-gradient(135deg,#333,#d9e2ec)"],
 ["Fire Storm","linear-gradient(135deg,#5c0800,#ff6a00)"],
 ["Aqua Crystal","linear-gradient(135deg,#004d59,#00e5d4)"],
 ["Royal Purple","linear-gradient(135deg,#26004c,#c084fc)"],
 ["Black Gold","linear-gradient(135deg,#080808,#b8860b)"]
];

const diceDesigns=[
 ["Classic","🎲"],["Royal Gold","👑"],["Diamond","💎"],
 ["Neon","⚡"],["Galaxy","🌌"],["Fire","🔥"],
 ["Crystal","🔮"],["Rainbow","🌈"],["Emerald","💚"],
 ["Ice","❄️"],["Dragon","🐉"],["Shadow","🌑"],
 ["Ruby","♦️"],["Cyber","🤖"],["Cosmic","✨"],
 ["Golden Star","⭐"],["Electric","⚡"],["Legend","🏆"]
];

const pawnDesigns=[
 ["Classic","🔴"],["Royal","👑"],["Diamond","💎"],
 ["Neon","🟣"],["Galaxy","🌌"],["Fire","🔥"],
 ["Crystal","🔮"],["Rainbow","🌈"],["Emerald","💚"],
 ["Ice","🧊"],["Dragon","🐉"],["Shadow","🌑"],
 ["Ruby","❤️"],["Cyber","🤖"],["Cosmic","✨"],
 ["Golden","⭐"],["Electric","⚡"],["Legend","🏆"]
];

let isPlusActive=false;

function getCustomerId(){
 let id=localStorage.getItem("mehar_customer_id");
 if(!id){
  id=crypto.randomUUID();
  localStorage.setItem("mehar_customer_id",id);
 }
 return id;
}

async function refreshPlusStatus(){
 try{
  const response=await fetch("/api/plus-status?clientId="+encodeURIComponent(getCustomerId()));
  if(response.ok){
   const data=await response.json();
   isPlusActive=!!data.plusActive;
   if(typeof window.meharApplyDiceDesign==="function")window.meharApplyDiceDesign();
   if(typeof meharSyncMusic==="function")meharSyncMusic();
   if(typeof drawMeharBoard==="function" && meharLudo)drawMeharBoard();
  }
 }catch(error){console.log("Plus status unavailable",error);}
}

const style=document.createElement("style");
style.textContent=`
#meharSettings{position:fixed;inset:0;z-index:99999;background:#020817ed;display:flex;align-items:center;justify-content:center;padding:12px;font-family:Arial,sans-serif}
.mh-panel{position:relative;width:100%;max-width:480px;max-height:92vh;overflow:auto;background:linear-gradient(145deg,#071b43,#030a1b);border:2px solid #d9a83e;border-radius:22px;padding:18px;color:white;box-shadow:0 0 35px #d9a83e55}
.mh-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:15px}
.mh-title{font-size:22px;font-weight:900;color:#ffd66b;text-shadow:0 0 12px #d99b27}
.mh-close{border:1px solid #d9a83e;background:#142b50;color:white;border-radius:50%;width:36px;height:36px;font-size:22px}
.mh-plus{position:absolute;right:17px;top:62px;width:76px;height:76px;border-radius:50%;border:2px solid #ffe18a;background:linear-gradient(145deg,#ffdf75,#a96508);color:#241300;font-weight:900;font-size:13px;box-shadow:0 0 20px #ffbd36aa;animation:mhPulse 2s infinite}
.mh-menu{width:100%;padding:17px;margin:10px 0;border-radius:14px;border:1px solid #d9a83e;background:linear-gradient(120deg,#153b70,#07152f);color:#fff;font-size:17px;font-weight:bold;text-align:left}
.mh-subtitle{color:#ffd66b;font-weight:bold;font-size:17px;margin:18px 0 10px}
.mh-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
.mh-design{min-height:105px;border:1px solid #d5a53b;border-radius:13px;background:linear-gradient(145deg,#193d70,#071329);color:white;padding:9px 4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;position:relative;overflow:hidden}
.mh-design .mh-icon{font-size:35px;filter:drop-shadow(0 4px 5px #000);animation:mhFloat 3s ease-in-out infinite}
.mh-design small{font-size:11px;text-align:center}
.mh-design.locked{filter:saturate(.65);opacity:.78}
.mh-lock{font-size:10px;color:#ffd66b;font-weight:bold}
.mh-selected{outline:3px solid #ffe17a;box-shadow:0 0 16px #ffca44}
.mh-back{margin:14px 0 0;padding:12px 20px;border:1px solid #d9a83e;border-radius:12px;background:#142d53;color:white;font-weight:bold}
.mh-form label{display:block;margin:13px 0 6px;color:#ffda7a}
.mh-form input{width:100%;padding:12px;border-radius:9px;border:1px solid #d9a83e;background:#071329;color:white}
.mh-pay{background:#102a50;border:1px solid #d9a83e;border-radius:12px;padding:14px;line-height:1.9}
.mh-submit{width:100%;padding:14px;margin-top:16px;border:0;border-radius:12px;background:linear-gradient(120deg,#ffe18a,#c17b16);font-weight:900;color:#241300}
.mh-note{font-size:11px;color:#b9c7df;line-height:1.5}
@keyframes mhPulse{50%{box-shadow:0 0 28px #ffbd36}}
@keyframes mhFloat{50%{transform:translateY(-4px) rotate(4deg)}}
@media(max-width:360px){.mh-panel{padding:12px}.mh-title{font-size:19px}.mh-plus{width:68px;height:68px}}
`;
style.textContent += '\n.mh-setting-row{display:flex;justify-content:space-between;align-items:center;gap:12px;background:#102a50;border:1px solid #d9a83e;border-radius:12px;padding:12px;margin:9px 0;color:white}\n.mh-toggle{min-width:75px;padding:10px;border:1px solid #d9a83e;border-radius:20px;background:#263958;color:white;font-weight:bold}\n.mh-toggle.on{background:linear-gradient(120deg,#ffe18a,#c17b16);color:#241300}\n.mh-language{display:flex;gap:10px}.mh-language button{flex:1}\nbody.mh-no-animation *,body.mh-no-animation *:before,body.mh-no-animation *:after{animation:none!important;transition:none!important}\n';
document.head.appendChild(style);

const ludoWatermarkStyle=document.createElement("style");
ludoWatermarkStyle.textContent=`
.mh-panel.ml-watermark-panel{isolation:isolate;overflow:hidden}
.mh-panel.ml-watermark-panel:before{
 content:"";position:absolute;inset:0;z-index:2;pointer-events:none;
 background-image:var(--ludo-watermark);
 background-size:contain;background-position:center;background-repeat:no-repeat;
 filter:blur(var(--ludo-blur,3px)) brightness(var(--ludo-brightness,1));
 opacity:var(--ludo-opacity,.22);
}
.mh-panel.ml-watermark-panel>*{position:relative;z-index:1}
`;
document.head.appendChild(ludoWatermarkStyle);

function panel(content){
 let old=document.getElementById("meharSettings");
 if(old)old.remove();
 const wrap=document.createElement("div");
 wrap.id="meharSettings";
 wrap.innerHTML='<div class="mh-panel">'+content+'</div>';
 wrap.addEventListener("click",e=>{if(e.target===wrap)wrap.remove()});
 document.body.appendChild(wrap);
 const gamePanel=wrap.querySelector(".mh-panel");
 if(content.includes('class="ml-game"')){
  gamePanel.classList.add("ml-watermark-panel");
  applyLudoWatermark();
 }
}

function header(title,back){
 return `<div class="mh-head"><div class="mh-title">${title}</div>
 <button class="mh-close" onclick="${back}">×</button></div>`;
}

function plusButton(){
 return `<button class="mh-plus" onclick="showGetPlus()">GET<br>PLUS +</button><div style="height:65px"></div>`;
}

async function showSettings(){
 await refreshPlusStatus();
 panel(header("⚙ SETTINGS","document.getElementById('meharSettings').remove()")+plusButton()+`
 <button class="mh-menu" onclick="showThemeSettings()">🎨 &nbsp; THEME SETTINGS</button>
 <button class="mh-menu" onclick="showDiceSettings()">🎲 &nbsp; DICE SETTINGS</button>
 <button class="mh-menu" onclick="showExtraSettings()">⚙ &nbsp; SOUND, ANIMATION & MORE</button>
 <p class="mh-note" style="text-align:center">Customize your MEHAR GAMES experience</p><button class="mh-submit" onclick="saveMeharSettings()">💾 SAVE SETTINGS</button>`);
}

function makeDesigns(items,type){
 const selected=Number(localStorage.getItem("mehar_"+type+"_design")||0);
 return '<div class="mh-grid">'+items.map((item,i)=>{
  const locked=i>=3&&!isPlusActive;
  return `<button class="mh-design ${locked?'locked':''} ${selected===i?'mh-selected':''}" onclick="${locked?'showGetPlus()':`selectDesign(this,'${type}',${i})`}">
   <span class="mh-icon">${item[1]}</span><small>${item[0]}</small>
   ${locked?'<span class="mh-lock">🔒 GET PLUS</span>':'<span class="mh-lock">'+(i<3?'FREE':'UNLOCKED')+'</span>'}
  </button>`;
 }).join("")+'</div>';
}

let meharAudioContext=null,meharMusicTimer=null,meharMusicStep=0;
function meharGetAudio(){
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC)return null;
 if(!meharAudioContext)meharAudioContext=new AC();
 if(meharAudioContext.state==="suspended")meharAudioContext.resume().catch(()=>{});
 return meharAudioContext;
}
function meharTone(freq,duration,wave="sine",level=.12){
 const ac=meharGetAudio();if(!ac)return;
 const osc=ac.createOscillator(),gain=ac.createGain();
 const vol=Math.max(0,Math.min(1,Number(localStorage.getItem("mehar_volume")||70)/100));
 osc.type=wave;osc.frequency.setValueAtTime(freq,ac.currentTime);
 gain.gain.setValueAtTime(Math.max(.001,level*vol),ac.currentTime);
 gain.gain.exponentialRampToValueAtTime(.001,ac.currentTime+duration);
 osc.connect(gain);gain.connect(ac.destination);
 osc.start();osc.stop(ac.currentTime+duration);
}
function meharPlaySound(kind){
 if(localStorage.getItem("mehar_sound")==="false")return;
 const tones={dice:[520,.16,"square"],move:[390,.09,"sine"],capture:[760,.28,"triangle"]};
 const t=tones[kind];if(t)meharTone(t[0],t[1],t[2],.16);
 if(localStorage.getItem("mehar_vibration")!=="false"&&navigator.vibrate){
  navigator.vibrate(kind==="capture"?[35,25,45]:12);
 }
}
function meharStopMusic(){
 if(meharMusicTimer){clearInterval(meharMusicTimer);meharMusicTimer=null;}
}
function meharSyncMusic(){
 if(!isPlusActive||localStorage.getItem("mehar_music")==="false"){
  meharStopMusic();return;
 }
 if(meharMusicTimer)return;
 const notes=[261.63,329.63,392,329.63,293.66,349.23,440,349.23];
 meharMusicTimer=setInterval(()=>{
  if(!isPlusActive||localStorage.getItem("mehar_music")==="false"){meharStopMusic();return;}
  meharTone(notes[meharMusicStep%notes.length],.72,"sine",.045);
  meharMusicStep++;
 },850);
}
document.addEventListener("pointerdown",()=>{
 if(isPlusActive&&localStorage.getItem("mehar_music")!=="false")meharSyncMusic();
});

function saveMeharSettings(){
 localStorage.setItem("mehar_settings_saved_at",String(Date.now()));
 meharSyncMusic();
 alert("✓ Settings saved successfully!");
}

function showExtraSettings(){
 const get=k=>localStorage.getItem("mehar_"+k)!=="false";
 const row=(key,label)=>`<div class="mh-setting-row"><span>${label}</span><button class="mh-toggle ${get(key)?'on':''}" onclick="toggleExtraSetting('${key}',this)">${get(key)?"ON":"OFF"}</button></div>`;
 const musicRow=isPlusActive?row("music","Background Music"):`<div class="mh-setting-row"><span>🎵 Background Music</span><button class="mh-toggle locked" onclick="showGetPlus()">🔒 GET PLUS</button></div>`;
 panel(header("⚙ MORE SETTINGS","showSettings()")+`
 <div class="mh-subtitle">🔊 SOUND</div>
 ${row("sound","Game Sound")}
 <label class="mh-form">Volume: <b id="extraVolume">${localStorage.getItem("mehar_volume")||70}%</b>
 <input type="range" min="0" max="100" value="${localStorage.getItem("mehar_volume")||70}" oninput="localStorage.setItem('mehar_volume',this.value);document.getElementById('extraVolume').textContent=this.value+'%'"></label>
 <div class="mh-subtitle">🎵 MUSIC</div>
 ${musicRow}
 <div class="mh-subtitle">✨ ANIMATION</div>
 ${row("animation","Animation Effects")}
 <div class="mh-subtitle">📳 VIBRATION</div>
 ${row("vibration","Mobile Vibration")}
 <div class="mh-subtitle">🌐 LANGUAGE</div>
 <div class="mh-language">
 <button class="mh-toggle ${getLanguage()==='en'?'on':''}" onclick="changeExtraLanguage('en')">ENGLISH</button>
 <button class="mh-toggle ${getLanguage()==='ur'?'on':''}" onclick="changeExtraLanguage('ur')">اردو</button>
 </div>
 <button class="mh-submit" onclick="saveMeharSettings()">💾 SAVE SETTINGS</button>
 <p class="mh-note">Your settings are stored on this device.</p>
 <button class="mh-back" onclick="showSettings()">← BACK TO SETTINGS</button>`);
}
function applyLudoWatermark(){
 const el=document.querySelector(".mh-panel.ml-watermark-panel");
 if(!el)return;
 const img=localStorage.getItem("mehar_ludo_watermark");
 if(img)el.style.setProperty("--ludo-watermark",`url("${img}")`);
 else el.style.removeProperty("--ludo-watermark");
 if(localStorage.getItem("mehar_ludo_wm_brightness_reduced3")!=="yes"){
  const current=Number(localStorage.getItem("mehar_ludo_wm_brightness")||100);
  localStorage.setItem("mehar_ludo_wm_brightness",String(Math.max(0,current-3)));
  localStorage.setItem("mehar_ludo_wm_brightness_reduced3","yes");
 }
 const brightness=(Number(localStorage.getItem("mehar_ludo_wm_brightness")||97)/100);
 const blur=Number(localStorage.getItem("mehar_ludo_wm_blur")||3);
 const opacity=Number(localStorage.getItem("mehar_ludo_wm_opacity")||22)/100;
 el.style.setProperty("--ludo-brightness",brightness);
 el.style.setProperty("--ludo-blur",blur+"px");
 el.style.setProperty("--ludo-opacity",opacity);
}
function updateLudoWatermarkSetting(key,value){
 const keys={brightness:"mehar_ludo_wm_brightness",blur:"mehar_ludo_wm_blur",opacity:"mehar_ludo_wm_opacity"};
 localStorage.setItem(keys[key],value);
 const label=document.getElementById("wm"+key[0].toUpperCase()+key.slice(1)+"Value");
 if(label)label.textContent=key==="brightness"?value+"%":key==="blur"?value+"px":value+"%";
 applyLudoWatermark();
}
function saveLudoWatermarkSettings(){
 const values={
  brightness:document.getElementById("wmBrightness")?.value,
  blur:document.getElementById("wmBlur")?.value,
  opacity:document.getElementById("wmOpacity")?.value
 };
 if(values.brightness)localStorage.setItem("mehar_ludo_wm_brightness",values.brightness);
 if(values.blur)localStorage.setItem("mehar_ludo_wm_blur",values.blur);
 if(values.opacity)localStorage.setItem("mehar_ludo_wm_opacity",values.opacity);
 applyLudoWatermark();
 const status=document.getElementById("wmSaveStatus");
 if(status)status.textContent="✓ WATERMARK SETTINGS SAVED SUCCESSFULLY!";
}
function handleLudoWatermarkUpload(input){
 const file=input.files&&input.files[0];
 if(!file)return;
 if(!file.type.startsWith("image/")){alert("Please select an image.");return;}
 const reader=new FileReader();
 reader.onload=()=>{
  const img=new Image();
  img.onload=()=>{
   const max=2000,scale=Math.min(1,max/Math.max(img.width,img.height));
   const canvas=document.createElement("canvas");
   canvas.width=Math.round(img.width*scale);
   canvas.height=Math.round(img.height*scale);
   canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
   try{
    localStorage.setItem("mehar_ludo_watermark",canvas.toDataURL("image/jpeg",0.96));
    alert("Ludo watermark saved successfully!");
    applyLudoWatermark();
   }catch(e){alert("Image is too large. Please choose a smaller image.");}
  };
  img.src=reader.result;
 };
 reader.readAsDataURL(file);
}
function removeLudoWatermark(){
 localStorage.removeItem("mehar_ludo_watermark");
 applyLudoWatermark();
 showExtraSettings();
}
function getLanguage(){return localStorage.getItem("mehar_language")||"en";}
function changeExtraLanguage(v){localStorage.setItem("mehar_language",v);showExtraSettings();}
function toggleExtraSetting(key,button){
 if(key==="music"&&!isPlusActive){showGetPlus();return;}
 const value=localStorage.getItem("mehar_"+key)!=="false";
 localStorage.setItem("mehar_"+key,String(!value));
 if(key==="animation")document.body.classList.toggle("mh-no-animation",value);
 if(key==="music")meharSyncMusic();
 showExtraSettings();
}
async function showThemeSettings(){
 await refreshPlusStatus();
 panel(header("🎨 THEME SETTINGS","showSettings()")+plusButton()+
 '<div class="mh-grid">'+themes.map((t,i)=>{
 const locked=i>=3&&!isPlusActive;
 return `<button class="mh-design ${locked?'locked':''} ${Number(localStorage.getItem("mehar_theme")||0)===i?'mh-selected':''}" style="background:${t[1]}" onclick="${locked?'showGetPlus()':`selectTheme(${i})`}">
 <span class="mh-icon">✦</span><small>${t[0]}</small>
 <span class="mh-lock">${locked?'🔒 GET PLUS':i<3?'FREE':'UNLOCKED'}</span></button>`;
 }).join("")+'</div><button class="mh-back" onclick="showSettings()">← BACK</button>');
}

async function showDiceSettings(){
 await refreshPlusStatus();
 panel(header("🎲 DICE SETTINGS","showSettings()")+plusButton()+
 '<div class="mh-subtitle">🎲 DICE DESIGNS</div>'+makeDesigns(diceDesigns,"dice")+
 '<div class="mh-subtitle">♟ GOTI DESIGNS</div>'+makeDesigns(pawnDesigns,"pawn")+
 '<button class="mh-submit" onclick="saveMeharSettings()">💾 SAVE SETTINGS</button><button class="mh-back" onclick="showSettings()">← BACK TO SETTINGS</button>');
}

function selectDesign(button,type,index){
 if(index>=3&&!isPlusActive){showGetPlus();return;}
 document.querySelectorAll(".mh-design").forEach(x=>x.classList.remove("mh-selected"));
 button.classList.add("mh-selected");
 localStorage.setItem("mehar_"+type+"_design",index);
 if(type==="dice"&&typeof window.meharApplyDiceDesign==="function")window.meharApplyDiceDesign();
 if(type==="pawn"&&typeof drawMeharBoard==="function"&&meharLudo)drawMeharBoard();
}
function applyMeharTheme(index){
 index=Number(index);
 if(!Number.isInteger(index)||!themes[index])index=0;
 const gradient=themes[index][1];
 document.documentElement.style.setProperty("--mehar-theme-background",gradient);
 document.body.style.backgroundImage=gradient;
 document.body.style.backgroundColor=boardThemeFallback(index);
 document.body.style.backgroundAttachment="fixed";
 const wrap=document.querySelector(".ml-board-wrap");
 if(wrap){
  const palette=[
   ["#061b49","#1265a8"],["#4b2800","#e4a923"],["#003d2d","#16a66b"],
   ["#4b0012","#d9234d"],["#190039","#812bd4"],["#002b50","#00a6c7"],
   ["#080808","#424242"],["#16465c","#a5f1ff"],["#ff405b","#713bdb"],
   ["#003b14","#39ff14"],["#602b38","#e9a5a9"],["#8a2500","#ffb02e"],
   ["#17002f","#ed00ff"],["#333333","#d9e2ec"],["#5c0800","#ff6a00"],
   ["#004d59","#00e5d4"],["#26004c","#c084fc"],["#080808","#b8860b"]
  ];
  wrap.style.background=palette[index][0];
  wrap.style.borderColor=palette[index][1];
  wrap.style.boxShadow="0 8px 25px #0009,0 0 18px "+palette[index][1]+"88";
 }
 if(typeof drawMeharBoard==="function"&&meharLudo)drawMeharBoard();
}
function boardThemeFallback(index){
 const colors=["#061b49","#4b2800","#003d2d","#4b0012","#190039","#002b50","#080808","#16465c","#713bdb","#003b14","#602b38","#8a2500","#17002f","#333333","#5c0800","#004d59","#26004c","#080808"];
 return colors[index]||colors[0];
}
function selectTheme(index){
 index=Number(index);
 if(!Number.isInteger(index)||!themes[index])return;
 if(index>=3&&!isPlusActive){showGetPlus();return;}
 localStorage.setItem("mehar_theme",String(index));
 applyMeharTheme(index);
 document.querySelectorAll(".mh-grid .mh-design").forEach((x,i)=>{
  x.classList.toggle("mh-selected",i===index);
 });
}

function showGetPlus(){
 panel(header("👑 GET LIFETIME PLUS","showSettings()")+`
 <div class="mh-pay">
 <div style="color:#ffda7a;font-size:20px;font-weight:bold">LIFETIME PLUS</div>
 <div>Payment Method: JazzCash</div>
 <div>Account Number: <b>03267736313</b></div>
 <div>Account Name: <b>YASMIN AKHTAR</b></div>
 </div>
 <form class="mh-form" onsubmit="submitPlusRequest(event)">
 <label>Your Name</label><input required name="buyerName" placeholder="Enter your name">
 <label>Your Mobile Number</label><input required name="mobile" type="tel" placeholder="Enter mobile number">
 <label>Upload Payment Screenshot</label><input required name="receipt" type="file" accept="image/*">
 <button class="mh-submit" type="submit">SUBMIT PAYMENT REQUEST</button>
 </form>
 <p class="mh-note">Lifetime Plus activates only after Admin approval.</p>`);
}

async function submitPlusRequest(e){
 e.preventDefault();
 const form=e.currentTarget;
 const button=form.querySelector(".mh-submit");
 const data=new FormData();
 data.append("name",form.elements.buyerName.value.trim());
 data.append("mobile",form.elements.mobile.value.trim());
 data.append("screenshot",form.elements.receipt.files[0]);
 data.append("clientId",getCustomerId());
 button.disabled=true;
 button.textContent="SUBMITTING...";
 try{
  const response=await fetch("/api/payment-request",{method:"POST",body:data});
  const result=await response.json();
  if(!response.ok)throw new Error(result.error||"Submission failed");
  alert("Payment request submitted! Plus will activate after Admin approval.");
  showSettings();
 }catch(error){
  alert(error.message);
 }finally{
  button.disabled=false;
  button.textContent="SUBMIT PAYMENT REQUEST";
 }
}

if(localStorage.getItem("mehar_animation")==="false")document.body.classList.add("mh-no-animation");




const modeStyle=document.createElement("style");
modeStyle.textContent=`
.mh-mode-poster{position:relative;width:100%;max-width:440px;margin:auto;line-height:0}
.mh-mode-poster img{display:block;width:100%;height:auto;border-radius:14px}
.mh-mode-poster button{position:absolute;left:3%;width:94%;background:transparent;border:0;cursor:pointer;border-radius:30px}
.mh-mode-quick{top:42%;height:30%}
.mh-mode-classic{top:73%;height:24%}
.mh-mode-poster button:active{background:#ffffff22;transform:scale(.98)}
`;
document.head.appendChild(modeStyle);

/* ================= MEHAR LUDO KING - 8 PLAYER ENGINE ================= */

let meharLudo = null;
let meharLudoCanvas = null;
let meharLudoCtx = null;
let meharLudoHits = [];
let meharLudoBusy = false;

const savedTheme=Number(localStorage.getItem("mehar_theme")||0);
applyMeharTheme(savedTheme);

const ML_COLORS = [
 "#ef3434","#20b96b","#f2cf25","#2589ef",
 "#a34be0","#f18b27","#f06ab3","#20cbd0"
];
const ML_NAMES = [
 "RED","GREEN","YELLOW","BLUE",
 "PURPLE","ORANGE","PINK","CYAN"
];
const ML_TRACK = 52;
const ML_FINISH = 57;

function startLudoMatch(){
 const count = Number(document.getElementById("ludoPlayerCount")?.value || 2);
 const players = Array.from({length:count},(_,i)=>({
  name:(document.getElementById("ludoName"+i)?.value || "Player "+(i+1)).trim(),
  type:document.getElementById("ludoType"+i)?.value || "human",
  color:ML_COLORS[i],
  homeUnlocked:false,
  homeUnlockAt:0,
  pawns:[-1,-1,-1,-1]
 }));
 localStorage.setItem("mehar_ludo_players",JSON.stringify(players));
 meharLudo = {
  mode:localStorage.getItem("mehar_ludo_mode") || "classic",
  players,
  turn:0,
  dice:0,
  legal:[],
  message:"GET READY!",
  winner:null,
  rolling:false,
  lastRoll:0,
  diceStats:players.map(()=>({
   rolls:0,
   sinceSix:0,
   consecutiveSix:0,
   rollsSinceDouble:0,
   doubleSixPending:false
  }))
 };
 meharLudoBusy=false;
 showMeharLudoBoard();
}

function showMeharLudoBoard(){
 if(!meharLudo)return;
 const mode=meharLudo.mode==="quick"?"⚡ QUICK PLAY":"🎲 CLASSIC PLAY";
 panel(`
 <div class="mh-head">
  <div class="mh-title">👑 MEHAR LUDO KING</div>
  <button class="mh-close" onclick="chooseLudoMode('classic')">×</button>
 </div>
 <div class="ml-game">
  <div class="ml-corner-dice ml-dice-top">
   <button class="ml-player-die ml-corner-die" id="ml-player-die-0" onclick="rollMeharDiceFor(0)"><span class="ml-die-face"></span></button>
   <button class="ml-player-die ml-corner-die" id="ml-player-die-1" onclick="rollMeharDiceFor(1)"><span class="ml-die-face"></span></button>
  </div>
  <div class="ml-board-wrap">
   <canvas id="ml-board" width="720" height="720"></canvas>

  </div>
  <div class="ml-corner-dice ml-dice-bottom">
   <button class="ml-player-die ml-corner-die" id="ml-player-die-3" onclick="rollMeharDiceFor(3)"><span class="ml-die-face"></span></button>
   <button class="ml-player-die ml-corner-die" id="ml-player-die-2" onclick="rollMeharDiceFor(2)"><span class="ml-die-face"></span></button>
  </div>
  
  <div class="ml-status" id="ml-status">GET READY!</div>
  <div class="ml-dice">
   <div class="ml-dice-face" id="ml-dice">🎲</div>
   <button class="ml-roll" id="ml-roll" onclick="rollMeharDice()">ROLL DICE</button>
  </div>

  <button class="mh-back" onclick="chooseLudoMode('classic')">EXIT GAME</button>
 </div>`);
 meharLudoCanvas=document.getElementById("ml-board");
 meharLudoCtx=meharLudoCanvas.getContext("2d");
 meharLudoCanvas.addEventListener("click",handleMeharBoardClick);
 drawMeharBoard();
 updateMeharGameUI();
 autoMeharRoll();
}

function mlPoint(index,radius){
 const a=(-Math.PI/2)+(index/ML_TRACK)*Math.PI*2;
 return {x:360+Math.cos(a)*radius,y:360+Math.sin(a)*radius};
}


let meharGlowLoop=false;

const meharUserWatermarkImage=new Image();
meharUserWatermarkImage.onload=()=>{if(meharLudo&&meharLudoCtx)drawMeharBoard();};
meharUserWatermarkImage.src="/assets/mehar-user-watermark.png";

function drawMeharBoard(){
 if(!meharLudo||!meharLudoCtx)return;
 const c=meharLudoCtx, cell=48;
 c.clearRect(0,0,720,720);
 meharLudoHits=[];
 const themeIndex=Math.max(0,Math.min(17,Number(localStorage.getItem("mehar_theme")||0)));
 const boardThemes=[
 ["#061b49","#1265a8","#dcecff"],
 ["#4b2800","#e4a923","#fff0bd"],
 ["#003d2d","#16a66b","#d8ffeb"],
 ["#4b0012","#d9234d","#ffe0e8"],
 ["#190039","#812bd4","#f0ddff"],
 ["#002b50","#00a6c7","#d9faff"],
 ["#080808","#424242","#dddddd"],
 ["#16465c","#a5f1ff","#e8fcff"],
 ["#ff405b","#713bdb","#fff0fa"],
 ["#003b14","#39ff14","#e6ffe0"],
 ["#602b38","#e9a5a9","#fff0ed"],
 ["#8a2500","#ffb02e","#fff0c9"],
 ["#17002f","#ed00ff","#f8e0ff"],
 ["#333333","#d9e2ec","#f5f7fa"],
 ["#5c0800","#ff6a00","#ffe4ce"],
 ["#004d59","#00e5d4","#dcfffb"],
 ["#26004c","#c084fc","#f5eaff"],
 ["#080808","#b8860b","#fff0b3"]
 ];
 const boardTheme=boardThemes[themeIndex]||boardThemes[0];
 const gradient=c.createLinearGradient(0,0,720,720);
 gradient.addColorStop(0,boardTheme[0]);
 gradient.addColorStop(1,boardTheme[1]);
 c.fillStyle=gradient;
 c.fillRect(0,0,720,720);
 if(meharUserWatermarkImage.complete&&meharUserWatermarkImage.naturalWidth){
  c.save();
  c.globalAlpha=0.18;
  c.filter="none";
  c.drawImage(meharUserWatermarkImage,0,0,720,720);
  c.restore();
 }
 const wrap=document.querySelector(".ml-board-wrap");
 if(wrap){
  wrap.style.background=boardTheme[0];
  wrap.style.borderColor=boardTheme[1];
  wrap.style.boxShadow="0 8px 25px #0009,0 0 16px "+boardTheme[1]+"88";
 }

 const colors=ML_COLORS.slice(0,4);
 const bases=[
  {x:0,y:0,color:colors[0]},
  {x:9,y:0,color:colors[1]},
  {x:9,y:9,color:colors[2]},
  {x:0,y:9,color:colors[3]}
 ];

 function square(x,y,color){
  c.fillStyle=color;
  c.fillRect(x*cell,y*cell,cell,cell);
  c.strokeStyle="#25344a";
  c.lineWidth=2;
  c.strokeRect(x*cell,y*cell,cell,cell);
 }
 function star(x,y){
  c.fillStyle="#e6ad20";
  c.font="bold 28px Arial";
  c.textAlign="center";
  c.textBaseline="middle";
  c.fillText("★",(x+.5)*cell,(y+.5)*cell);
 }

 // Four colored home bases
 bases.forEach((b,i)=>{
  c.fillStyle=b.color;
  c.fillRect(b.x*cell,b.y*cell,6*cell,6*cell);
  c.strokeStyle="#17243a";
  c.lineWidth=5;
  c.strokeRect(b.x*cell,b.y*cell,6*cell,6*cell);

  c.fillStyle=boardTheme[2];
  c.fillRect((b.x+1)*cell,(b.y+1)*cell,4*cell,4*cell);
  c.strokeStyle="#333";
  c.lineWidth=2;
  c.strokeRect((b.x+1)*cell,(b.y+1)*cell,4*cell,4*cell);

  const spots=[
   [b.x+2,b.y+2],[b.x+4,b.y+2],
   [b.x+2,b.y+4],[b.x+4,b.y+4]
  ];
  spots.forEach(([gx,gy],k)=>{
   const x=(gx+.5)*cell,y=(gy+.5)*cell;

   if(meharLudo.players[i]){
    meharLudoHits.push({x:x-18,y:y-18,r:40,player:i,pawn:k,home:true});
    if(meharLudo.players[i].pawns[k]===-1){
     const canMove=i===meharLudo.turn && meharLudo.legal.includes(k);
     drawMeharPawn(c,x-18,y-18,b.color,canMove?25:16,canMove);
    }
   }
  });
 });

 // Classic 52-square outer route
 const path=[
  [1,6],[2,6],[3,6],[4,6],[5,6],
  [6,5],[6,4],[6,3],[6,2],[6,1],[6,0],
  [7,0],[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],
  [9,6],[10,6],[11,6],[12,6],[13,6],[14,6],
  [14,7],[14,8],[13,8],[12,8],[11,8],[10,8],[9,8],
  [8,9],[8,10],[8,11],[8,12],[8,13],[8,14],
  [7,14],[6,14],[6,13],[6,12],[6,11],[6,10],[6,9],
  [5,8],[4,8],[3,8],[2,8],[1,8],[0,8],
  [0,7],[0,6]
 ];

 path.forEach(([x,y],i)=>{
  const owner=[0,13,26,39].indexOf(i);
  square(x,y,owner>=0?colors[owner]:boardTheme[2]);
  if([0,8,13,21,26,34,39,47].includes(i))star(x,y);
 });

 // Four colored home lanes
 const lanes=[
  Array.from({length:5},(_,i)=>[1+i,7]),
  Array.from({length:5},(_,i)=>[7,1+i]),
  Array.from({length:5},(_,i)=>[13-i,7]),
  Array.from({length:5},(_,i)=>[7,13-i])
 ];
 lanes.forEach((lane,i)=>{
  lane.forEach(([x,y])=>square(x,y,colors[i]));
 });

 // Transparent white gate marker with opening animation
 lanes.forEach((lane,i)=>{
  const [gx,gy]=lane[0];
  const x=(gx+.5)*cell, y=(gy+.5)*cell;
  const player=meharLudo.players[i];
  const unlocked=!!player?.homeUnlocked;
  const elapsed=unlocked&&player.homeUnlockAt
   ?Date.now()-player.homeUnlockAt:0;
  if(unlocked&&(!elapsed||elapsed>=1500))return;
  const progress=unlocked?Math.min(1,elapsed/1500):0;
  const scale=unlocked?1+progress*1.5:1;
  c.save();
  c.globalAlpha=1-progress;
  c.translate(x,y);
  c.scale(scale,scale);
  c.lineWidth=3;
  c.strokeStyle="#fff";
  c.lineCap="round";
  c.beginPath();
  c.arc(0,0,12,0,Math.PI*2);
  c.stroke();
  c.beginPath();
  c.moveTo(-7,7);
  c.lineTo(7,-7);
  c.stroke();
  c.restore();
 });

 // Center four-color finish
 const cx=7.5*cell, cy=7.5*cell;
 const left=6*cell, top=6*cell, mid=7.5*cell, right=9*cell, bottom=9*cell;
 const triangles=[
  [colors[0],[[left,top],[mid,mid],[left,bottom]]],
  [colors[1],[[left,top],[right,top],[mid,mid]]],
  [colors[2],[[right,top],[right,bottom],[mid,mid]]],
  [colors[3],[[left,bottom],[right,bottom],[mid,mid]]]
 ];
 triangles.forEach(([color,pts])=>{
  c.beginPath();
  c.moveTo(pts[0][0],pts[0][1]);
  pts.slice(1).forEach(pt=>c.lineTo(pt[0],pt[1]));
  c.closePath();
  c.fillStyle=color;
  c.fill();
  c.strokeStyle="#26354a";
  c.lineWidth=2;
  c.stroke();
 });
 c.fillStyle="#fff";
 c.font="bold 16px Arial";
 c.textAlign="center";
 c.textBaseline="middle";
 c.fillText("MEHAR",cx,cy-10);
 c.fillText("LUDO",cx,cy+12);


 // Draw active player pawns, aligned inside shared squares
 const pawnEntries=[];
 meharLudo.players.forEach((p,pi)=>{
  p.pawns.forEach((progress,ki)=>{
   if(progress<0)return;
   let x,y;
   if(progress<52){
    const pos=(pi*13+progress)%52;
    x=(path[pos][0]+.5)*cell;
    y=(path[pos][1]+.5)*cell;
   }else if(progress<57){
    const [gx,gy]=lanes[pi][progress-52];
    x=(gx+.5)*cell;
    y=(gy+.5)*cell;
   }else{
    const offsets=[[-13,-13],[13,-13],[-13,13],[13,13]];
    x=cx+offsets[ki][0];
    y=cy+offsets[ki][1];
   }
   pawnEntries.push({p,pi,ki,x,y});
  });
 });
 const groups={};
 pawnEntries.forEach(e=>{
  const key=Math.round(e.x)+":"+Math.round(e.y);
  (groups[key]||(groups[key]=[])).push(e);
 });
 Object.values(groups).forEach(group=>{
  const offsets={
   1:[[0,0]],
   2:[[-14,0],[14,0]],
   3:[[-14,-10],[14,-10],[0,14]],
   4:[[-14,-14],[14,-14],[-14,14],[14,14]]
  }[Math.min(group.length,4)];
  group.forEach((e,index)=>{
   const canMove=e.pi===meharLudo.turn && meharLudo.legal.includes(e.ki);
   const ox=offsets[index][0], oy=offsets[index][1];
   const size=canMove?23:(group.length>1?17:19);
   drawMeharPawn(c,e.x+ox,e.y+oy,e.p.color,size,canMove);
   meharLudoHits.push({
    x:e.x+ox,y:e.y+oy,r:group.length>1?30:(canMove?44:40),
    player:e.pi,pawn:e.ki,home:false
   });
  });
 });
 // Fine outer border
 c.strokeStyle="#18263c";
 c.lineWidth=5;
 c.strokeRect(2,2,716,716);

 // One long moving ice-blue light strip around the board frame
 const glowOffset=-(Date.now()/7)%2880;
 c.save();
 c.setLineDash([72,100000]);
 c.lineDashOffset=glowOffset;
 c.strokeStyle="rgba(105,220,255,0.95)";
 c.lineWidth=4;
 c.shadowColor="#55dfff";
 c.shadowBlur=13;
 c.strokeRect(2,2,716,716);
 c.restore();

 // Continuous glow animation while the board is visible
 if(!meharGlowLoop){
  meharGlowLoop=true;
  let lastGlowFrame=0;
  const animateGlow=(now)=>{
   if(!meharLudoCanvas||!meharLudoCanvas.isConnected){
    meharGlowLoop=false;
    return;
   }
   if(now-lastGlowFrame>=40){
    lastGlowFrame=now;
    drawMeharBoard();
   }
   requestAnimationFrame(animateGlow);
  };
  requestAnimationFrame(animateGlow);
 }
}
function drawMeharPawn(c,x,y,color,size,highlight=false){
 const saved=Number(localStorage.getItem("mehar_pawn_design")||0);
 const idx=saved>=3&&!isPlusActive?0:Math.max(0,Math.min(17,saved));
 const accents=["#ffffff","#ffd166","#70e1ff","#00fff0","#d8a4ff","#ff6b35","#c9a4ff","#ff70dc","#65e68b","#a8f2ff","#ff9b65","#9999bb","#ff6688","#61d9ff","#e7a2ff","#ffe16b","#43eaff","#e6c75a"];
 const icons=["","👑","💎","🟣","🌌","🔥","🔮","🌈","💚","🧊","🐉","🌑","❤️","🤖","✨","⭐","⚡","🏆"];
 c.save();
 c.translate(-1,-1);
 if(highlight){
  const pulse=1.105+Math.sin(Date.now()/190)*0.045;
  c.translate(x,y);c.scale(pulse,pulse);c.translate(-x,-y);
 }
 c.shadowColor=highlight?"#ffe45c":accents[idx];
 c.shadowBlur=highlight?18:(idx===0?9:12);
 c.shadowOffsetY=highlight?4:5;
 const grad=c.createRadialGradient(x-size/3,y-size/3,1,x,y,size*1.25);
 grad.addColorStop(0,"#ffffff");
 grad.addColorStop(.22,color);
 grad.addColorStop(1,color);
 c.beginPath();
 c.arc(x,y,size,0,Math.PI*2);
 c.fillStyle=grad;c.fill();
 c.lineWidth=idx===0?3:3.5;
 c.strokeStyle=idx===0?"#fff":accents[idx];
 c.stroke();
 c.shadowColor="transparent";
 if(idx>0){
  c.beginPath();
  c.arc(x,y,size*.78,0,Math.PI*2);
  c.lineWidth=Math.max(1.5,size*.09);
  c.strokeStyle=accents[idx];
  c.stroke();
  c.font=`${Math.max(12,size*1.05)}px sans-serif`;
  c.textAlign="center";c.textBaseline="middle";
  c.fillText(icons[idx],x,y+1);
 }else{
  c.beginPath();
  c.arc(x-size/3,y-size/3,size/3,0,Math.PI*2);
  c.fillStyle="#ffffffaa";c.fill();
 }
 if(highlight){
  c.beginPath();c.arc(x,y,size+5,0,Math.PI*2);
  c.lineWidth=2.5;c.strokeStyle="#ffe45c";c.stroke();
 }
 c.restore();
}
function renderMeharDice(){
 if(!meharLudo)return;
 const faces=["⚀","⚁","⚂","⚃","⚄","⚅"];
 for(let i=0;i<4;i++){
  const btn=document.getElementById("ml-player-die-"+i);
  if(!btn)continue;
  const p=meharLudo.players[i];
  const bottom=document.querySelector(".ml-dice-bottom");
  if(bottom)bottom.style.setProperty("display",meharLudo.players.length>2?"grid":"none","important");
  const active=!!p && i===meharLudo.turn && !meharLudo.winner;
  btn.style.setProperty("display",active?"flex":"none","important");
  btn.classList.toggle("active",active);
  btn.classList.toggle("rolling",!!(meharDiceRolling && active));
  btn.disabled=!p || !active || p.type==="ai" || meharLudoBusy || meharLudo.legal.length>0;
  const name=btn.querySelector("b");
  const small=btn.querySelector("small");
  const face=btn.querySelector(".ml-die-face");
  if(name)name.textContent=p?ML_NAMES[i]:"EMPTY";
  if(small)small.textContent=p?(p.name+" • "+(p.type==="ai"?"COMPUTER":"PLAYER")):"NO PLAYER";
  
  if(face){
   const value=p && i===meharLudo.turn && meharLudo.lastRoll?meharLudo.lastRoll:1;
   const sides=[["front",1],["back",6],["right",2],["left",5],["top",3],["bottom",4]];
   const cells='<span></span>'.repeat(9);
   face.innerHTML='<span class="ml3-cube ml3-face p'+value+'">'+ '<i></i>'.repeat(9) +'</span>';
  }

 }
}

function updateMeharGameUI(){
 if(!meharLudo)return;
 const p=meharLudo.players[meharLudo.turn];
 const turn=document.getElementById("ml-turn");
 const status=document.getElementById("ml-status");
 const dice=document.getElementById("ml-dice");
 const list=document.getElementById("ml-players");
 if(turn)turn.textContent=p.name+" • "+ML_NAMES[meharLudo.turn];
 if(status)status.textContent=meharLudo.message;
 if(dice)dice.textContent=meharLudo.lastRoll?"🎲 "+meharLudo.lastRoll:"🎲";
 if(list)list.innerHTML=meharLudo.players.map((pl,i)=>`
  <div class="ml-player" style="border-color:${pl.color};${i===meharLudo.turn?"background:#ffffff20":""}">
   <span style="color:${pl.color}">●</span>
   <b>${pl.name}</b>
   <small>${pl.type==="ai"?"AI":"HUMAN"}</small>
   <small>${pl.pawns.filter(v=>v===57).length}/4 HOME</small>
  </div>`).join("");
 renderMeharDice();
 const roll=document.getElementById("ml-roll");
 if(roll){
  roll.disabled=meharLudoBusy||!!meharLudo.winner||meharLudo.legal.length>0;
  roll.textContent=meharLudoBusy?"WAIT...":"ROLL DICE";
 }
}

let meharAutoRollTimer=null;
let meharDiceRolling=false;
function autoMeharRoll(){
 if(meharAutoRollTimer)clearTimeout(meharAutoRollTimer);
 meharAutoRollTimer=null;
 if(!meharLudo||meharLudo.winner||meharLudoBusy)return;
 const expectedGame=meharLudo;
 const expectedTurn=meharLudo.turn;
 const player=expectedGame.players[expectedTurn];
 if(!player||player.type!=="ai")return;
 meharAutoRollTimer=setTimeout(()=>{
  meharAutoRollTimer=null;
  if(meharLudo!==expectedGame||meharLudo.winner||meharLudoBusy)return;
  if(meharLudo.turn!==expectedTurn)return;
  if(meharLudo.players[expectedTurn].type==="ai")rollMeharDice();
 },700);
}

function rollMeharDiceFor(index){
 if(!meharLudo||meharLudo.winner||meharLudoBusy||meharLudo.legal.length)return;
 if(!meharLudo.players[index])return;
 if(index!==meharLudo.turn){
  meharLudo.message="Wait for your turn!";
  updateMeharGameUI();
  return;
 }
 if(meharLudo.players[index].type==="ai")return;
 rollMeharDice();
}

function rollMeharDice(){
 meharPlaySound("dice");
 if(!meharLudo||meharLudoBusy||meharLudo.winner||meharLudo.legal.length)return;
 meharDiceRolling=true;
 meharLudoBusy=true;
 updateMeharGameUI();

 const quick=meharLudo.mode==="quick";
 let ticks=0;
 const total=quick?6:8;
 const delay=quick?65:80;

 const interval=setInterval(()=>{
  meharLudo.lastRoll=1+Math.floor(Math.random()*6);
  updateMeharGameUI();
  ticks++;

  if(ticks>=total){
   clearInterval(interval);

   // Balanced dice system: independent for every player.
   const playerIndex=meharLudo.turn;
   const stats=meharLudo.diceStats[playerIndex];
   stats.rolls++;
   stats.sinceSix++;
   stats.rollsSinceDouble++;

   let result=1+Math.floor(Math.random()*6);

   // Guarantee a double six within 15 rolls per player.
   if(stats.doubleSixPending){
    result=6;
    stats.doubleSixPending=false;
    stats.rollsSinceDouble=0;
   }else if(stats.rollsSinceDouble>=15){
    result=6;
    stats.doubleSixPending=true;
   }else if(
    (stats.rolls<=4 && stats.sinceSix>=4) ||
    stats.sinceSix>=10
   ){
    result=6;
   }

   if(result===6){
    stats.sinceSix=0;
    stats.consecutiveSix++;
    if(stats.consecutiveSix===2){
     stats.rollsSinceDouble=0;
     stats.doubleSixPending=false;
    }
   }else{
    stats.consecutiveSix=0;
   }

   meharLudo.dice=result;
   meharLudo.lastRoll=result;
   meharDiceRolling=false;
   meharLudoBusy=false;
   updateMeharGameUI();

   // Three consecutive sixes: lose the turn.
   if(stats.consecutiveSix>=3){
    stats.consecutiveSix=0;
    meharLudo.legal=[];
    meharLudo.message=meharLudo.players[playerIndex].name+
     " rolled THREE SIXES! Turn passed.";
    updateMeharGameUI();
    setTimeout(nextMeharTurn,quick?500:900);
    return;
   }

   processMeharRoll();
  }
 },delay);
}

function getMeharMoveSteps(playerIndex,old,dice){
 const player=meharLudo.players[playerIndex];
 if(old===-1)return dice===6?[0]:[];
 const steps=[];
 if(player.homeUnlocked){
  const target=old+dice;
  if(target>ML_FINISH)return [];
  for(let v=old+1;v<=target;v++)steps.push(v);
 }else{
  let current=old;
  for(let n=0;n<dice;n++){
   current=(current+1)%ML_TRACK;
   steps.push(current);
  }
 }
 return steps;
}

function isMeharMoveBlocked(playerIndex,steps){
 if(!steps.length)return false;
 const progress=steps[steps.length-1];
 if(progress<0||progress>=ML_TRACK)return false;
 const square=(playerIndex*13+progress)%ML_TRACK;
 const safeSquares=[0,8,13,21,26,34,39,47];
 if(safeSquares.includes(square))return false;
 let enemies=0;
 meharLudo.players.forEach((op,oi)=>{
  if(oi===playerIndex)return;
  op.pawns.forEach(v=>{
   if(v>=0&&v<ML_TRACK&&(oi*13+v)%ML_TRACK===square)enemies++;
  });
 });
 return enemies>=2;
}

function processMeharRoll(){
 const playerIndex=meharLudo.turn;
 const p=meharLudo.players[playerIndex];
 const d=meharLudo.dice;
 meharLudo.legal=[];
 p.pawns.forEach((v,i)=>{
  const steps=getMeharMoveSteps(playerIndex,v,d);
  const canMove=(v===-1)?d===6:steps.length===d;
  if(canMove&&!isMeharMoveBlocked(playerIndex,steps)){
   meharLudo.legal.push(i);
  }
 });
 drawMeharBoard();
 if(!meharLudo.legal.length){
  meharLudo.message=p.name+" cannot move. Turn passed.";
  updateMeharGameUI();
  setTimeout(nextMeharTurn,meharLudo.mode==="quick"?500:900);
  return;
 }
 if(p.type==="ai"){
  const pick=meharLudo.legal[Math.floor(Math.random()*meharLudo.legal.length)];
  meharLudo.message=p.name+" is choosing a pawn...";
  updateMeharGameUI();
  setTimeout(()=>moveMeharPawn(pick),meharLudo.mode==="quick"?400:850);
 }else{
  meharLudo.message="Choose your pawn by tapping it!";
  updateMeharGameUI();
 }
}

function handleMeharBoardClick(e){
 if(!meharLudo||meharLudoBusy||!meharLudo.legal.length)return;
 const rect=meharLudoCanvas.getBoundingClientRect();
 const x=(e.clientX-rect.left)*720/rect.width;
 const y=(e.clientY-rect.top)*720/rect.height;
 const hits=meharLudoHits
  .filter(h=>h.player===meharLudo.turn&&meharLudo.legal.includes(h.pawn))
  .map(h=>({...h,distance:Math.hypot(h.x-x,h.y-y)}))
  .filter(h=>h.distance<h.r)
  .sort((a,b)=>a.distance-b.distance);
 if(hits.length)moveMeharPawn(hits[0].pawn);
}

function moveMeharPawn(index){
 if(!meharLudo||meharLudoBusy||!meharLudo.legal.includes(index))return;

 const playerIndex=meharLudo.turn;
 const p=meharLudo.players[playerIndex];
 const old=p.pawns[index];
 const steps=getMeharMoveSteps(playerIndex,old,meharLudo.dice);

 if(!steps.length||isMeharMoveBlocked(playerIndex,steps))return;

 meharLudoBusy=true;
 meharLudo.legal=[];
 let step=0;

 function animateStep(){
  if(!meharLudo)return;
  meharPlaySound("move");
  p.pawns[index]=steps[step];
  drawMeharBoard();
  updateMeharGameUI();
  step++;
  if(step<steps.length){
   setTimeout(animateStep,meharLudo.mode==="quick"?105:145);
   return;
  }
  finishMove();
 }

 function finishMove(capturedAlready=false){
  let captured=capturedAlready?1:0;
  const progress=p.pawns[index];

  if(!capturedAlready&&progress>=0&&progress<ML_TRACK){
   const landing=(playerIndex*13+progress)%ML_TRACK;
   const safeSquares=[0,8,13,21,26,34,39,47];

   if(!safeSquares.includes(landing)){
    const enemies=[];
    meharLudo.players.forEach((op,oi)=>{
     if(oi===playerIndex)return;
     op.pawns.forEach((v,ki)=>{
      if(v>=0&&v<ML_TRACK&&(oi*13+v)%ML_TRACK===landing){
       enemies.push({player:op,pawn:ki});
      }
     });
    });

    if(enemies.length===1){
     const victim=enemies[0];
     let returnStep=victim.player.pawns[victim.pawn];
     function animateCapturedReturn(){
      returnStep--;
      victim.player.pawns[victim.pawn]=returnStep;
      drawMeharBoard();
      updateMeharGameUI();
      if(returnStep>=0){
       setTimeout(animateCapturedReturn,meharLudo.mode==="quick"?105:145);
       return;
      }
      victim.player.pawns[victim.pawn]=-1;
      p.homeUnlocked=true;
      p.homeUnlockAt=Date.now();
      finishMove(true);
     }
     setTimeout(animateCapturedReturn,meharLudo.mode==="quick"?105:145);
     return;
    }
   }
  }

  if(captured)meharPlaySound("capture");
  if(captured)meharLudo.message="💥 ONE PAWN CAPTURED! HOME GATE UNLOCKED!";
  else if(progress===ML_FINISH)meharLudo.message="🏠 PAWN REACHED HOME!";
  else if(old===-1)meharLudo.message="PAWN ENTERED THE TRACK!";
  else meharLudo.message=p.name+" moved a pawn.";

  drawMeharBoard();
  updateMeharGameUI();

  if(p.pawns.every(v=>v===ML_FINISH)){
   meharLudo.winner=p.name;
   meharLudo.message="🏆 "+p.name+" WINS THE GAME!";
   updateMeharGameUI();
   meharLudoBusy=false;
   setTimeout(()=>alert("🏆 "+p.name+" WINS MEHAR LUDO KING!"),200);
   return;
  }

  const rolledSix=meharLudo.dice===6;
  const earnedExtraTurn=captured>0||progress===ML_FINISH;
  meharLudoBusy=false;

  if(rolledSix||earnedExtraTurn){
   setTimeout(()=>{
    meharLudo.message=earnedExtraTurn
     ?p.name+" earned an extra turn! Roll again."
     :p.name+" rolled a SIX! Roll again.";
    updateMeharGameUI();
    autoMeharRoll();
   },meharLudo.mode==="quick"?450:850);
  }else{
   setTimeout(nextMeharTurn,meharLudo.mode==="quick"?450:850);
  }
 }
 animateStep();
}

function nextMeharTurn(){
 if(!meharLudo||meharLudo.winner)return;
 meharLudo.turn=(meharLudo.turn+1)%meharLudo.players.length;
 meharLudo.dice=0;
 meharLudo.lastRoll=0;
 meharLudo.legal=[];
 meharLudo.message=meharLudo.players[meharLudo.turn].name+"'s turn.";
 updateMeharGameUI();
 autoMeharRoll();
}

const meharLudoStyle=document.createElement("style");
meharLudoStyle.textContent=`
.ml-game{color:#fff;text-align:center}
.ml-top{display:flex;justify-content:space-between;gap:8px;padding:10px;color:#ffdf83;font-weight:bold}
.ml-board-wrap{width:100%;max-width:520px;margin:8px auto;border:4px solid #d9a83e;border-radius:18px;overflow:hidden;background:#071329;box-shadow:0 8px 25px #0009}
.ml-board-wrap canvas{display:block;width:100%;height:auto;touch-action:manipulation}
.ml-status{padding:12px;color:#ffe18b;font-weight:bold;min-height:44px}
.ml-dice{display:flex;align-items:center;justify-content:center;gap:18px;padding:8px}
.ml-dice-face{font-size:32px;font-weight:bold;color:#fff;min-width:65px}
.ml-roll{padding:14px 25px;border:2px solid #fff0a0;border-radius:14px;background:linear-gradient(135deg,#ffe98b,#bd7810);color:#291700;font-size:17px;font-weight:900;box-shadow:0 5px 0 #704000}
.ml-roll:disabled{opacity:.55}
.ml-players{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:10px 0}
.ml-player{display:flex;align-items:center;gap:6px;padding:8px;border:1px solid;border-radius:9px;font-size:12px;min-width:0}
.ml-player b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}
.ml-player small{font-size:9px;opacity:.85}
`;
document.head.appendChild(meharLudoStyle);

/* ================= END MEHAR LUDO ENGINE ================= */

/* MEHAR LUDO - FOUR PLAYER BOARD AND INDIVIDUAL DICE */
const ML={game:null,canvas:null,ctx:null};
const mlPath=[];
for(let i=0;i<52;i++){
 const a=(-Math.PI/2)+(i/52)*Math.PI*2;
 mlPath.push({x:7.5+6.0*Math.cos(a),y:7.5+6.0*Math.sin(a)});
}
function mlShowBoard(){
 const g=ML.game;
 panel(header("👑 MEHAR LUDO KING","chooseLudoMode('classic')")+`
 <div class="ml4">
 <div class="ml4-dice-row" id="ml4-top"></div>
 <canvas id="ml4-board" width="600" height="600"></canvas>
 <div class="ml4-dice-row" id="ml4-bottom"></div>
 <div class="ml4-message" id="ml4-message">${g.players[0].name}'s turn</div>
 <button class="mh-back" onclick="chooseLudoMode('classic')">EXIT GAME</button>
 </div>`);
 ML.canvas=document.getElementById("ml4-board");
 ML.ctx=ML.canvas.getContext("2d");
 mlRenderDice();
 mlDrawBoard();
 mlUpdateTurn();
 ML.canvas.addEventListener("click",mlBoardClick);
 if(g.players[0].type==="ai")setTimeout(mlRollDice,900);
}
function mlRenderDice(){
 const g=ML.game;
 const top=document.getElementById("ml4-top");
 const bottom=document.getElementById("ml4-bottom");
 if(!top||!bottom)return;
 top.innerHTML="";bottom.innerHTML="";
 g.players.forEach((p,i)=>{
  const d=document.createElement("button");
  d.className="ml4-die"+(i===g.turn?" active":"");
  d.id="ml4-die-"+i;
  d.style.setProperty("--die-color",p.color);
  d.innerHTML=`<span class="ml4-die-name">${p.name}</span><span class="ml4-cube">⚄</span><small>${p.type==="ai"?"COMPUTER":"PLAYER"} ${i+1}</small>`;
  d.onclick=()=>{if(i===g.turn)mlRollDice()};
  (i<2?top:bottom).appendChild(d);
 });
}
function mlUpdateTurn(){
 const g=ML.game;
 document.querySelectorAll(".ml4-die").forEach((d,i)=>{
  d.classList.toggle("active",i===g.turn);
 });
 const msg=document.getElementById("ml4-message");
 if(msg)msg.textContent=g.message||g.players[g.turn].name+"'s turn — roll the dice";
}
function mlDrawBoard(){
 const g=ML.game,c=ML.ctx;if(!c)return;
 const cell=40;
 c.clearRect(0,0,600,600);
 c.fillStyle="#f5f0e4";c.fillRect(0,0,600,600);
 const bases=[
  {x:0,y:0,color:g.players[0]?.color||"#ef3434"},
  {x:360,y:0,color:g.players[1]?.color||"#20b96b"},
  {x:360,y:360,color:g.players[2]?.color||"#e8c52a"},
  {x:0,y:360,color:g.players[3]?.color||"#2589ef"}
 ];
 bases.forEach(b=>{
  c.fillStyle=b.color;c.fillRect(b.x,b.y,240,240);
  c.fillStyle="#fff";c.fillRect(b.x+35,b.y+35,170,170);
  for(let k=0;k<4;k++){
   const x=b.x+75+(k%2)*90,y=b.y+75+Math.floor(k/2)*90;
   c.beginPath();c.arc(x,y,24,0,Math.PI*2);
   c.fillStyle=b.color;c.fill();c.lineWidth=5;c.strokeStyle="#fff";c.stroke();
  }
 });
 // Cross-shaped central lanes and track cells
 for(let i=0;i<15;i++)for(let j=0;j<15;j++){
  const cross=(i>=6&&i<=8)||(j>=6&&j<=8);
  if(!cross)continue;
  c.fillStyle="#fff";c.fillRect(j*40,i*40,40,40);
  c.strokeStyle="#b9b9b9";c.lineWidth=1;c.strokeRect(j*40,i*40,40,40);
 }
 const laneColors=["#ef3434","#20b96b","#e8c52a","#2589ef"];
 const lanes=[
  Array.from({length:6},(_,i)=>({x:1+i,y:7})),
  Array.from({length:6},(_,i)=>({x:7,y:1+i})),
  Array.from({length:6},(_,i)=>({x:13-i,y:7})),
  Array.from({length:6},(_,i)=>({x:7,y:13-i}))
 ];
 lanes.forEach((lane,i)=>lane.forEach(pt=>{
  c.fillStyle=laneColors[i];c.fillRect(pt.x*40,pt.y*40,40,40);
  c.strokeStyle="#fff";c.strokeRect(pt.x*40,pt.y*40,40,40);
 }));
 // Decorative center
 c.fillStyle="#d6a52c";
 c.beginPath();c.moveTo(300,240);c.lineTo(360,300);c.lineTo(300,360);c.lineTo(240,300);c.closePath();c.fill();
 c.fillStyle="#392500";c.font="bold 20px Arial";c.textAlign="center";
 c.fillText("MEHAR",300,296);c.fillText("LUDO",300,319);
 // Pawns in bases or on circular track
 g.players.forEach((p,pi)=>p.pawns.forEach((v,ki)=>{
  let x,y;
  if(v<0){
   const bx=[0,360,360,0][pi],by=[0,0,360,360][pi];
   x=bx+75+(ki%2)*90;y=by+75+Math.floor(ki/2)*90;
  }else{
   const pt=mlPath[(pi*13+v)%52];
   x=pt.x*40;y=pt.y*40;
  }
  c.beginPath();c.arc(x,y,15,0,Math.PI*2);
  c.fillStyle=p.color;c.fill();c.lineWidth=4;c.strokeStyle="#fff";c.stroke();
  c.beginPath();c.arc(x-5,y-5,5,0,Math.PI*2);c.fillStyle="#ffffffaa";c.fill();
 }));
}
function mlRollDice(){
 const g=ML.game;if(!g||g.busy||g.legal.length)return;
 if(g.players[g.turn].type==="human"&&g.turn!==ML.game.turn)return;
 g.busy=true;
 const die=document.getElementById("ml4-die-"+g.turn);
 if(die)die.classList.add("rolling");
 const cube=die?.querySelector(".ml4-cube");
 let ticks=0;
 const timer=setInterval(()=>{
  const n=1+Math.floor(Math.random()*6);
  if(cube)cube.textContent=["⚀","⚁","⚂","⚃","⚄","⚅"][n-1];
  ticks++;
  if(ticks>=12){
   clearInterval(timer);
   g.dice=n;g.busy=false;
   if(die)die.classList.remove("rolling");
   mlAfterRoll();
  }
 },65);
}
function mlAfterRoll(){
 const g=ML.game,p=g.players[g.turn];
 g.legal=[];
 p.pawns.forEach((v,i)=>{
  if((v<0&&g.dice===6)||(v>=0&&v+g.dice<=57))g.legal.push(i);
 });
 if(!g.legal.length){
  g.message="No valid move. Turn passed.";
  mlUpdateTurn();setTimeout(mlNextTurn,850);return;
 }
 if(p.type==="ai"){
  setTimeout(()=>mlMovePawn(g.legal[Math.floor(Math.random()*g.legal.length)]),600);
 }else if(g.legal.length===1){
  g.message="Only one valid pawn — moving automatically.";
  mlUpdateTurn();setTimeout(()=>mlMovePawn(g.legal[0]),500);
 }else{
  g.message="Tap the pawn you want to move.";
  mlUpdateTurn();
 }
}
function mlBoardClick(e){
 const g=ML.game;if(!g||!g.legal.length||g.busy)return;
 const r=ML.canvas.getBoundingClientRect();
 const x=(e.clientX-r.left)*600/r.width,y=(e.clientY-r.top)*600/r.height;
 const p=g.players[g.turn],pi=g.turn;
 const found=g.legal.find(k=>{
  const v=p.pawns[k];let px,py;
  if(v<0){
   const bx=[0,360,360,0][pi],by=[0,0,360,360][pi];
   px=bx+75+(k%2)*90;py=by+75+Math.floor(k/2)*90;
  }else{const pt=mlPath[(pi*13+v)%52];px=pt.x*40;py=pt.y*40;}
  return Math.hypot(px-x,py-y)<28;
 });
 if(found!==undefined)mlMovePawn(found);
}
function mlMovePawn(k){
 const g=ML.game;if(!g||g.busy||!g.legal.includes(k))return;
 const p=g.players[g.turn],old=p.pawns[k];
 p.pawns[k]=old<0?0:old+g.dice;
 g.legal=[];
 let captured=0;
 if(p.pawns[k]<52){
  const pos=(g.turn*13+p.pawns[k])%52;
  if(pos%13!==0){
   g.players.forEach((op,oi)=>{
    if(oi===g.turn)return;
    op.pawns=op.pawns.map(v=>{
     if(v>=0&&v<52&&(oi*13+v)%52===pos){captured++;return -1;}
     return v;
    });
   });
  }
 }
 g.message=captured?"Pawn captured!":p.name+" moved a pawn.";
 mlDrawBoard();mlUpdateTurn();
 if(p.pawns.every(v=>v===57)){
  g.message="🏆 "+p.name+" WINS!";
  mlUpdateTurn();alert(g.message);return;
 }
 if(g.dice===6){
  g.message=p.name+" rolled a SIX! Roll again.";
  mlUpdateTurn();
  if(p.type==="ai")setTimeout(mlRollDice,700);
 }else setTimeout(mlNextTurn,700);
}
function mlNextTurn(){
 const g=ML.game;if(!g)return;
 g.turn=(g.turn+1)%g.players.length;g.dice=0;g.legal=[];
 mlUpdateTurn();
 if(g.players[g.turn].type==="ai")setTimeout(mlRollDice,700);
}
const ml4Style=document.createElement("style");
ml4Style.textContent=`
.ml4{color:#fff;text-align:center}
.ml4-dice-row{display:flex;justify-content:space-around;gap:9px;margin:10px 0}
.ml4-die{flex:1;min-width:0;border:3px solid var(--die-color);border-radius:15px;padding:7px 3px;background:linear-gradient(145deg,#fff,#c9c9c9);color:#222;box-shadow:0 5px 0 #555,0 7px 14px #0008;display:flex;align-items:center;flex-direction:column;gap:4px}
.ml4-die.active{outline:3px solid #ffdc64;box-shadow:0 0 18px #ffdc64,0 5px 0 #555}
.ml4-die-name{font-size:11px;font-weight:900;color:var(--die-color)}
.ml4-cube{font-size:42px;line-height:1.1;text-shadow:2px 3px 3px #777}
.ml4-die small{font-size:9px;font-weight:bold}
.ml4-die.rolling .ml4-cube{animation:ml4spin .16s linear infinite}
@keyframes ml4spin{to{transform:rotate(360deg) scale(1.12)}}
#ml4-board{width:100%;max-width:500px;height:auto;border:5px solid #d4a43a;border-radius:13px;box-shadow:0 8px 20px #0009;touch-action:manipulation}
.ml4-message{padding:12px;color:#ffdf82;font-weight:bold;min-height:40px}
`;
document.head.appendChild(ml4Style);
/* END MEHAR LUDO */

/* FOUR INDIVIDUAL PLAYER DICE */
const meharFourDiceStyle=document.createElement("style");
meharFourDiceStyle.textContent=`
.ml-dice{display:none!important}
.ml-dice-grid{
 display:grid;
 grid-template-columns:1fr 1fr;
 gap:10px;
 margin:12px auto;
 width:100%;
 max-width:500px;
}
.ml-player-die{
 min-width:0;
 min-height:76px;
 border:2px solid #69758c;
 border-radius:15px;
 padding:7px 5px;
 background:linear-gradient(145deg,#fff,#cbd3df 55%,#8997aa);
 color:#17243a;
 box-shadow:0 5px 0 #39465a,0 8px 14px #0008,inset 0 2px 3px #fff;
 display:flex;
 flex-direction:column;
 align-items:center;
 justify-content:center;
 gap:3px;
 transition:transform .15s,box-shadow .15s;
}
.ml-player-die b{font-size:11px;font-weight:900}
.ml-player-die .ml-die-face{
 font-size:34px;
 line-height:1.05;
 color:#18243a;
 text-shadow:0 2px 2px #fff,0 4px 4px #555;
}
.ml-player-die small{
 font-size:9px;
 font-weight:800;
 max-width:100%;
 overflow:hidden;
 text-overflow:ellipsis;
 white-space:nowrap;
}
.ml-player-die.active{
 border:3px solid #ffe16c;
 box-shadow:0 0 16px #ffdc57,0 5px 0 #8a650c;
 transform:translateY(-2px);
}
.ml-player-die.rolling .ml-die-face{
 animation:meharDiceSpin .22s linear infinite;
}
.ml-player-die:disabled{opacity:.72}
@keyframes meharDiceSpin{
 0%{transform:rotate(0deg) scale(1)}
 50%{transform:rotate(180deg) scale(1.15)}
 100%{transform:rotate(360deg) scale(1)}
}
`;
document.head.appendChild(meharFourDiceStyle);

const meharCompactDiceStyle=document.createElement("style");
meharCompactDiceStyle.textContent=`
.ml-dice-grid{
 gap:6px!important;
 margin:5px auto!important;
 max-width:330px!important;
 padding:2px!important;
}
.ml-player-die{
 min-height:49px!important;
 max-height:55px!important;
 padding:3px 5px!important;
 border-radius:10px!important;
 gap:1px!important;
 box-shadow:0 2px 0 #39465a,0 3px 7px #0006!important;
}
.ml-player-die b{font-size:9px!important}
.ml-player-die .ml-die-face{font-size:23px!important}
.ml-player-die small{font-size:7px!important}
.ml-player-die.active{
 transform:scale(1.04)!important;
 border:2px solid #ffe16c!important;
 box-shadow:0 0 12px #ffdc57,0 3px 0 #8a650c!important;
}
.ml-player-die.rolling .ml-die-face{
 animation:meharDiceSpin .22s linear infinite!important;
}
.ml-status{padding:7px!important;min-height:34px!important}
`;
document.head.appendChild(meharCompactDiceStyle);


/* MEHAR REAL 3D DICE */
const meharReal3DDiceStyle=document.createElement("style");
meharReal3DDiceStyle.textContent=`
.ml-dice-grid{
 display:grid!important;
 grid-template-columns:repeat(2,86px)!important;
 justify-content:center!important;
 align-items:center!important;
 gap:8px!important;
 width:100%!important;
 max-width:190px!important;
 margin:7px auto!important;
 padding:2px!important;
}
.ml-player-die{
 width:86px!important;
 height:86px!important;
 min-width:86px!important;
 min-height:86px!important;
 max-height:86px!important;
 box-sizing:border-box!important;
 padding:4px!important;
 border-radius:12px!important;
 display:flex!important;
 flex-direction:column!important;
 justify-content:space-between!important;
 align-items:center!important;
 overflow:hidden!important;
}
.ml-player-die b{font-size:9px!important;line-height:11px!important}
.ml-player-die small{font-size:7px!important;line-height:9px!important}
.ml-player-die .ml-die-face{
 width:44px!important;
 height:44px!important;
 display:grid!important;
 place-items:center!important;
 overflow:visible!important;
 font-size:0!important;
 line-height:1!important;
 perspective:250px!important;
}
.ml3-cube{
 position:relative;
 display:block;
 width:34px;
 height:34px;
 transform-style:preserve-3d;
 transform:rotateX(-22deg) rotateY(-28deg);
 transition:transform .25s ease;
}
.ml3-cube.ml3-v1{transform:rotateX(-22deg) rotateY(-28deg)}
.ml3-cube.ml3-v2{transform:rotateX(-22deg) rotateY(-118deg)}
.ml3-cube.ml3-v3{transform:rotateX(68deg) rotateY(-28deg)}
.ml3-cube.ml3-v4{transform:rotateX(-112deg) rotateY(-28deg)}
.ml3-cube.ml3-v5{transform:rotateX(-22deg) rotateY(62deg)}
.ml3-cube.ml3-v6{transform:rotateX(-22deg) rotateY(152deg)}
.ml3-side{
 position:absolute;
 inset:0;
 width:34px;
 height:34px;
 box-sizing:border-box;
 display:grid;
 grid-template-columns:repeat(3,1fr);
 grid-template-rows:repeat(3,1fr);
 padding:4px;
 gap:2px;
 border:1px solid #aeb7c5;
 border-radius:5px;
 background:linear-gradient(145deg,#fff,#e8edf4 55%,#9aa8ba);
 box-shadow:inset 0 1px 3px #fff, inset 0 -2px 4px #68768a,0 2px 4px #0007;
 backface-visibility:visible;
}
.ml3-front{transform:translateZ(17px)}
.ml3-back{transform:rotateY(180deg) translateZ(17px)}
.ml3-right{transform:rotateY(90deg) translateZ(17px)}
.ml3-left{transform:rotateY(-90deg) translateZ(17px)}
.ml3-top{transform:rotateX(90deg) translateZ(17px)}
.ml3-bottom{transform:rotateX(-90deg) translateZ(17px)}
.ml3-side span{display:block;border-radius:50%}
.ml3-side.p1 span:nth-child(5),
.ml3-side.p2 span:nth-child(1),.ml3-side.p2 span:nth-child(9),
.ml3-side.p3 span:nth-child(1),.ml3-side.p3 span:nth-child(5),.ml3-side.p3 span:nth-child(9),
.ml3-side.p4 span:nth-child(1),.ml3-side.p4 span:nth-child(3),.ml3-side.p4 span:nth-child(7),.ml3-side.p4 span:nth-child(9),
.ml3-side.p5 span:nth-child(1),.ml3-side.p5 span:nth-child(3),.ml3-side.p5 span:nth-child(5),.ml3-side.p5 span:nth-child(7),.ml3-side.p5 span:nth-child(9),
.ml3-side.p6 span:nth-child(1),.ml3-side.p6 span:nth-child(3),.ml3-side.p6 span:nth-child(4),.ml3-side.p6 span:nth-child(6),.ml3-side.p6 span:nth-child(7),.ml3-side.p6 span:nth-child(9){
 background:radial-gradient(circle at 30% 25%,#596273,#101827 75%);
 box-shadow:0 1px 1px #fff;
}
.ml-player-die.rolling .ml3-cube{
 animation:meharRealCubeRoll .42s linear infinite!important;
}
@keyframes meharRealCubeRoll{
 from{transform:rotateX(0deg) rotateY(0deg) rotateZ(0deg)}
 to{transform:rotateX(360deg) rotateY(540deg) rotateZ(180deg)}
}
`;
document.head.appendChild(meharReal3DDiceStyle);


/* CORNER DICE + FRONT VIEW + BIGGER PAWN TOUCH TARGETS */
const meharCornerDiceStyle=document.createElement("style");
meharCornerDiceStyle.textContent=`
.ml-board-wrap{
 position:relative!important;
 overflow:visible!important;
}
.ml-corner-dice{
 position:absolute;
 inset:0;
 z-index:5;
 pointer-events:none;
}
.ml-player-die.ml-corner-die{
 position:absolute!important;
 width:48px!important;
 height:48px!important;
 min-width:48px!important;
 min-height:48px!important;
 max-height:48px!important;
 padding:0!important;
 margin:0!important;
 border:0!important;
 border-radius:0!important;
 background:transparent!important;
 box-shadow:none!important;
 display:flex!important;
 align-items:center!important;
 justify-content:center!important;
 pointer-events:auto;
 overflow:visible!important;
 opacity:1!important;
}
.ml-corner-die:nth-child(1){top:5px;left:5px}
.ml-corner-die:nth-child(2){top:5px;right:5px}
.ml-corner-die:nth-child(3){bottom:5px;right:5px}
.ml-corner-die:nth-child(4){bottom:5px;left:5px}
.ml-corner-die:disabled{opacity:.9!important}
.ml-corner-die.active{transform:scale(1.12)!important}
.ml-corner-die .ml-die-face{
 width:42px!important;
 height:42px!important;
 display:grid!important;
 place-items:center!important;
 perspective:none!important;
}
.ml3-cube.ml3-face{
 width:36px;
 height:36px;
 box-sizing:border-box;
 display:grid;
 grid-template-columns:repeat(3,1fr);
 grid-template-rows:repeat(3,1fr);
 gap:3px;
 padding:5px;
 border:1px solid #fff;
 border-radius:8px;
 background:linear-gradient(145deg,#fff 0%,#e7edf6 48%,#aab7c8 100%);
 box-shadow:inset 0 2px 3px #fff, inset 0 -3px 4px #758398,0 4px 7px #000a;
 transform:none!important;
 animation:none;
}
.ml3-face i{display:block;border-radius:50%}
.ml3-face.p1 i:nth-child(5),
.ml3-face.p2 i:nth-child(1),.ml3-face.p2 i:nth-child(9),
.ml3-face.p3 i:nth-child(1),.ml3-face.p3 i:nth-child(5),.ml3-face.p3 i:nth-child(9),
.ml3-face.p4 i:nth-child(1),.ml3-face.p4 i:nth-child(3),.ml3-face.p4 i:nth-child(7),.ml3-face.p4 i:nth-child(9),
.ml3-face.p5 i:nth-child(1),.ml3-face.p5 i:nth-child(3),.ml3-face.p5 i:nth-child(5),.ml3-face.p5 i:nth-child(7),.ml3-face.p5 i:nth-child(9),
.ml3-face.p6 i:nth-child(1),.ml3-face.p6 i:nth-child(3),.ml3-face.p6 i:nth-child(4),.ml3-face.p6 i:nth-child(6),.ml3-face.p6 i:nth-child(7),.ml3-face.p6 i:nth-child(9){
 background:radial-gradient(circle at 30% 25%,#555,#111827 78%);
 box-shadow:0 1px 1px #fff;
}
.ml-corner-die.rolling .ml3-face{
 animation:meharFrontDiceRoll .45s ease-in-out infinite!important;
}
@keyframes meharFrontDiceRoll{
 0%{transform:rotate(0deg) scale(1)}
 50%{transform:rotate(180deg) scale(1.12)}
 100%{transform:rotate(360deg) scale(1)}
}
`;
document.head.appendChild(meharCornerDiceStyle);

/* DICE OUTSIDE THE BOARD */
const meharDiceOutsideStyle=document.createElement("style");
meharDiceOutsideStyle.textContent=`
.ml-corner-dice{
 position:relative!important;
 inset:auto!important;
 z-index:5!important;
 pointer-events:auto!important;
 display:flex!important;
 flex-direction:row!important;
 justify-content:center!important;
 align-items:center!important;
 gap:18px!important;
 width:100%!important;
 margin:5px auto 10px!important;
}
.ml-player-die.ml-corner-die{
 position:relative!important;
 inset:auto!important;
 width:48px!important;
 height:48px!important;
 min-width:48px!important;
 min-height:48px!important;
 max-height:48px!important;
 padding:0!important;
 margin:0!important;
 border:0!important;
 border-radius:0!important;
 background:transparent!important;
 box-shadow:none!important;
 display:flex!important;
 align-items:center!important;
 justify-content:center!important;
 overflow:visible!important;
 opacity:1!important;
}
.ml-player-die.ml-corner-die.active{
 transform:scale(1.12)!important;
 border:0!important;
 box-shadow:none!important;
}
.ml-corner-die .ml-die-face{
 width:42px!important;
 height:42px!important;
 display:grid!important;
 place-items:center!important;
}
.ml-board-wrap{overflow:hidden!important}
.ml-top,.ml-players{display:none!important}
`;
document.head.appendChild(meharDiceOutsideStyle);

const meharDiceTopBottomStyle=document.createElement("style");
meharDiceTopBottomStyle.textContent=`
.ml-corner-dice{position:relative!important;inset:auto!important;display:flex!important;justify-content:space-between!important;align-items:center!important;width:100%!important;max-width:520px!important;height:48px!important;box-sizing:border-box!important;padding:0 5px!important;margin:5px auto!important;gap:0!important}
.ml-player-die.ml-corner-die{position:relative!important;inset:auto!important;flex:0 0 48px!important;width:48px!important;height:48px!important;min-width:48px!important;min-height:48px!important;max-height:48px!important;margin:0!important}
.ml-dice-bottom{margin:8px auto 5px!important}
.ml-board-wrap{margin:5px auto!important}
`;
document.head.appendChild(meharDiceTopBottomStyle);


/* FIXED PLAYER DICE POSITIONS */
const meharFixedDicePositions=document.createElement("style");
meharFixedDicePositions.textContent=`
.ml-corner-dice{
 display:grid!important;
 grid-template-columns:48px 48px!important;
 justify-content:space-between!important;
 align-items:center!important;
 width:100%!important;
 max-width:520px!important;
 height:48px!important;
 box-sizing:border-box!important;
 padding:0 5px!important;
 gap:0!important;
}
.ml-corner-dice .ml-player-die:nth-child(1){
 grid-column:1!important;
 grid-row:1!important;
}
.ml-corner-dice .ml-player-die:nth-child(2){
 grid-column:2!important;
 grid-row:1!important;
}
`;
document.head.appendChild(meharFixedDicePositions);

/* MEHAR REAL DICE DESIGN THEMES */
(function(){
 const palettes=[
  ["#ffffff","#e8edf4","#9aa8ba","#101827"], 
  ["#ffe08a","#b8860b","#5c3900","#3b2100"],
  ["#dffaff","#65d9ff","#087da8","#00384e"],
  ["#b7fffa","#00e5d4","#006b72","#002f39"],
  ["#d9b8ff","#7825bd","#26004c","#f2d7ff"],
  ["#ffb36b","#ff4b16","#7b1600","#3b0800"],
  ["#e6d7ff","#9b59ff","#482080","#1b073b"],
  ["#ffffff","#ff5bd6","#00b8ff","#32105c"],
  ["#b8ffc9","#16a34a","#07552a","#032d17"],
  ["#e5fbff","#8cecff","#348ba8","#073c55"],
  ["#ffcc9b","#c0392b","#5b1010","#260606"],
  ["#c9c9d6","#45455b","#171724","#080810"],
  ["#ffd1d1","#e11d48","#8b102c","#3d0718"],
  ["#c4f1ff","#168aad","#064663","#032b3d"],
  ["#f5d0fe","#a855f7","#6b21a8","#2e0752"],
  ["#fff1a8","#f5b700","#9a6500","#4a3000"],
  ["#c7f9ff","#00b4d8","#005f73","#00313d"],
  ["#fff0c2","#d4af37","#6b4f00","#211600"]
 ];
 const idx=()=>{const n=Math.max(0,Math.min(17,Number(localStorage.getItem("mehar_dice_design")||0)));return n>=3&&!isPlusActive?0:n;};
 function apply(){
  const a=palettes[idx()];
  document.querySelectorAll(".ml3-side,.ml3-face").forEach(el=>{
   el.style.setProperty("background",`linear-gradient(145deg,${a[0]},${a[1]} 55%,${a[2]})`,"important");
   el.style.setProperty("border-color",a[2],"important");
   el.style.setProperty("box-shadow",`inset 0 2px 3px ${a[0]},inset 0 -3px 4px ${a[2]},0 4px 7px #0009`,"important");
  });
  const pipPositions={
   p1:[5],p2:[1,9],p3:[1,5,9],
   p4:[1,3,7,9],p5:[1,3,5,7,9],
   p6:[1,3,4,6,7,9]
  };
  document.querySelectorAll(".ml3-face").forEach(face=>{
   const faceClass=Array.from(face.classList).find(k=>/^p[1-6]$/.test(k));
   const visible=new Set(pipPositions[faceClass]||[]);
   Array.from(face.children).forEach((pip,i)=>{
    const show=visible.has(i+1);
    pip.style.setProperty("background",show?
     `radial-gradient(circle at 30% 25%,${a[0]},${a[3]} 78%)`:
     "transparent","important");
    pip.style.setProperty("box-shadow",show?"0 1px 2px #0008":"none","important");
   });
  });
  document.querySelectorAll(".ml3-side span").forEach(el=>{
   el.style.setProperty("background",`radial-gradient(circle at 30% 25%,${a[0]},${a[3]} 78%)`,"important");
  });
 }
 window.meharApplyDiceDesign=apply;
 const oldRender=window.renderMeharDice;
 if(typeof oldRender==="function"){
  window.renderMeharDice=function(){oldRender();apply();};
 }
 document.addEventListener("click",e=>{
  if(e.target.closest(".mh-design") && localStorage.getItem("mehar_dice_design")!==null){
   setTimeout(apply,0);
  }
 });
 document.addEventListener("DOMContentLoaded",apply);
 setTimeout(apply,300);setTimeout(()=>refreshPlusStatus(),500);
})();

