(()=>{
const phone=document.getElementById("phone"),field=document.getElementById("field"),kb=document.createElement("div");
kb.id="kb";phone.appendChild(kb);field.setAttribute("inputmode","none");
let page="abc",shift=false,caps=false,lastShift=0,timer;
const PAGES={abc:["qwertyuiop","asdfghjkl","zxcvbnm"],num:["1234567890",'-/:;()₱&@"',".,?!’"],sym:["[]{}#%^*+=","_\\|~<>$€£•",".,?!’"],
emo:["😀 😂 🥹 😍 😘 😊 😭 😅","😎 🤔 😴 😡 🥺 🙄 😏 🤓","❤️ 💗 💔 🙏 👍 🔥 🎉"]};
const caret=()=>[field.selectionStart??field.value.length,field.selectionEnd??field.value.length];
function put(t,back){
  let [a,b]=caret();
  if(back&&a===b)a-=[...field.value.slice(0,a)].slice(-1).join("").length;
  field.setRangeText(t,a,b,"end");field.dispatchEvent(new Event("input",{bubbles:true}));
}
function autoCap(){return false}
const svg=(p,c="")=>`<svg class="${c}" viewBox="0 0 24 24">${p}</svg>`;
const ICON={"⇧":svg('<path d="M12 3 3 12h5v8h8v-8h5z"/>',"sh"),"⇪":svg('<path d="M12 2 3 11h5v6h8v-6h5zM8 21h8"/>',"sh"),"⌫":svg('<path d="M8 5h13v14H8l-6-7zM11 9l6 6M17 9l-6 6"/>'),"send":svg('<path d="M12 20V5M5 12l7-7 7 7"/>'),"☺":svg('<circle cx="12" cy="12" r="9.5"/><path d="M8 14q4 4 8 0M9 9h.01M15 9h.01"/>'),"🎙":svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>')};
const WORDS="I the you to and a it is love miss so me my okay yes no haha good morning night what where how are baby thank thanks sorry wait home eat sleep now later ako ikaw mahal kita oo dili gikaon".split(" ");
function suggest(){
  const bar=kb.querySelector(".sug");if(!bar)return;bar.innerHTML="";
  const w=field.value.slice(0,caret()[0]).match(/[\p{L}’']*$/u)[0];
  let list=w?[w,...WORDS.filter(x=>x.toLowerCase().startsWith(w.toLowerCase())&&x.toLowerCase()!==w.toLowerCase())]:["i","the","you"];
  list.slice(0,3).forEach(x=>{if(w&&w[0]!==w[0].toLowerCase())x=x[0].toUpperCase()+x.slice(1);
    key(x,"word",()=>{const [a]=caret();field.setSelectionRange(a-w.length,a);put(x+" ");shift=caps;draw()},bar)});
}
function pop(b){
  const k=kb.getBoundingClientRect(),r=b.getBoundingClientRect(),p=document.createElement("div"),W=r.width+20;
  p.className="pop";p.textContent=b.dataset.c;
  p.style.cssText=`width:${W}px;left:${Math.max(0,Math.min(k.width-W,r.left-k.left-10))}px;top:${r.bottom-k.top-96}px`;
  return p;
}
["pointerup","pointercancel"].forEach(ev=>addEventListener(ev,()=>setTimeout(()=>kb.querySelectorAll(".pop").forEach(p=>p.remove()),60)));
const seg=window.Intl?.Segmenter?new Intl.Segmenter():null;
function erase(word){
  const [a,b]=caret();
  if(a!==b){put("");return}
  const v=field.value.slice(0,a);if(!v)return;
  let n;
  if(word)n=v.match(/(\S+\s*|\s+)$/)[0].length;
  else n=(seg?[...seg.segment(v)].pop().segment:[...v].pop()).length;
  field.setSelectionRange(a-n,a);put("");
}
function holdDelete(e,btn){
  clearTimeout(timer);erase();
  let count=0;
  const next=()=>{count++;const word=count>18;erase(word);timer=setTimeout(next,word?220:count>6?55:100)};
  timer=setTimeout(next,400);
  btn.classList.add("held");
  const stop=()=>{clearTimeout(timer);btn.classList.remove("held");["pointerup","pointercancel","blur"].forEach(v=>removeEventListener(v,stop))};
  ["pointerup","pointercancel","blur"].forEach(v=>addEventListener(v,stop));
}
function key(label,cls,fn,row){
  const b=document.createElement("button");b.type="button";b.className=cls;if(ICON[label]){b.innerHTML=ICON[label];b.setAttribute("aria-label",label==="⌫"?"delete":label==="⇧"||label==="⇪"?"shift":label==="☺"?"emoji":label==="🎙"?"microphone":label)}else b.textContent=label;b.dataset.c=label;
  b.addEventListener("pointerdown",e=>{if(cls==="myemo")return;e.preventDefault();const p=cls==="ch"?pop(b):null;fn();if(p){kb.querySelectorAll(".pop").forEach(x=>x.remove());kb.appendChild(p)}});
  row.appendChild(b);return b;
}
const go=p=>{page=p;draw()};
function type(c){put(c);if(shift&&!caps&&page==="abc"){shift=false;draw()}}
function draw(){
  kb.innerHTML="";
  const row=()=>{const r=document.createElement("div");r.className="row";kb.appendChild(r);return r};
  const sg=document.createElement("div");sg.className="sug";kb.appendChild(sg);suggest();
  if(page==="emo"){const g=document.createElement("div");g.className="mygrid";kb.appendChild(g);[19,30,35,36,34,17,23,20,24,21, 27,14,25,33,32,15,16, 9,26,22,4,13,0, 12,10,8,11,28,1,2,7,31, 3,18,5,6,29].forEach(n=>{const u=KB_EMO[n],b=key("","myemo",()=>{},g);b.innerHTML=`<img alt="Emoji ${n+1}" src="${u}">`;b.onclick=()=>put(String.fromCharCode(0xE100+n))})}
  else PAGES[page].forEach((keys,i)=>{
    const r=row();if(i===1&&page==="abc")r.style.padding="0 5%";
    if(i===2&&page==="abc")key(caps?"⇪":"⇧","fn"+(shift?" on":""),()=>{const n=Date.now();caps=n-lastShift<300;shift=caps||!shift;lastShift=n;draw()},r);
    if(i===2&&(page==="num"||page==="sym"))key(page==="num"?"#+=":"123","fn",()=>go(page==="num"?"sym":"num"),r);
    (page==="emo"?keys.split(" "):[...keys]).forEach(c=>{const t=page==="abc"&&shift?c.toUpperCase():c;key(t,page==="emo"?"ch emo":"ch",()=>type(t),r)});
    if(i===2){const d=key("⌫","fn bksp",()=>{},r);d.addEventListener("pointerdown",e=>holdDelete(e,d))}
  });
  const r=row();r.style.marginBottom="6px";
  key(page==="abc"?"123":"ABC","fn",()=>go(page==="abc"?"num":"abc"),r);
  key("space","space",()=>{const dbl=/[^\s.] $/.test(field.value.slice(0,caret()[0]));if(dbl){put("",true);put(". ")}else put(" ");page="abc";shift=caps||autoCap();draw()},r);
  if(page==="emo"){const d=key("⌫","fn bksp",()=>{},r);d.addEventListener("pointerdown",e=>holdDelete(e,d))}
  key("send","ret",()=>{document.getElementById("send")?.click();shift=caps;page="abc";draw()},r);
  const f=document.createElement("div");f.className="foot";kb.appendChild(f);
  key("☺","",()=>go(page==="emo"?"abc":"emo"),f);key("🎙","",()=>{},f);
}
function open(){
  if(phone.classList.contains("kb"))return;
  shift=caps||autoCap();page="abc";draw();phone.classList.add("kb");
  phone.style.setProperty("--kbh",kb.offsetHeight+"px");
  const c=document.getElementById("chat");c.scrollTop=c.scrollHeight;
}
new ResizeObserver(()=>{if(kb.offsetHeight)phone.style.setProperty("--kbh",kb.offsetHeight+"px")}).observe(kb);
field.addEventListener("input",suggest);field.addEventListener("focus",open);field.addEventListener("click",open);
document.getElementById("chat").addEventListener("click",()=>{phone.classList.remove("kb");field.blur()});
})();
;
(()=>{
const f=document.getElementById("field"),phone=document.getElementById("phone"),bar=document.getElementById("bar");
const fit=()=>{f.style.height="auto";f.style.height=Math.min(f.scrollHeight,126)+"px";f.scrollTop=f.scrollHeight};
f.addEventListener("input",fit);
f.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();fit()}});
document.getElementById("send").addEventListener("click",fit);
new ResizeObserver(()=>{const c=document.getElementById("chat"),extra=Math.max(0,f.offsetHeight-38);c.style.marginBottom=extra+"px";if(extra)c.scrollTop=c.scrollHeight}).observe(f);
})();
;
// show the pictures wherever that text appears (bubbles, quotes, reply strip)
(()=>{
const phone=document.getElementById("phone"),field=document.getElementById("field");
const swap=()=>{const w=document.createTreeWalker(phone,NodeFilter.SHOW_TEXT),list=[];
  while(w.nextNode()){const n=w.currentNode;if(/[\uE100-\uE1FF]/.test(n.data)&&!field.contains(n)&&!n.parentElement.closest("script,style"))list.push(n)}
  list.forEach(n=>n.replaceWith(...emo.parts(n.data)))};
new MutationObserver(swap).observe(phone,{childList:true,subtree:true,characterData:true});swap();
})();
