const cfg = {
  apiKey: "AIzaSyD6Rv2-uW37ehDAf7gBOEwC9OM1zo3zkyY",
  authDomain: "belote-6d6f1.firebaseapp.com",
  databaseURL: "https://belote-6d6f1-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "belote-6d6f1",
  appId: "1:733383984343:web:8d9be60e54640c720a9c92"
};
const V="https://www.gstatic.com/firebasejs/10.12.2/firebase-";
const NOMS=["Nord","Est","Sud","Ouest"];
const clean=t=>String(t||"").replace(/[<>&"'`\\]/g,"").trim().slice(0,20);
let F,db,auth,uid,name,rid,seats={},rooms={},users={},invite;
const R=p=>F.ref(db,p);

async function init(){
  if(F)return;
  const [a,u,d]=await Promise.all([import(V+"app.js"),import(V+"auth.js"),import(V+"database.js")]);
  const app=a.initializeApp(cfg);
  auth=u.getAuth(app);db=d.getDatabase(app);F={...u,...d};
  await auth.authStateReady();
}
const msg=t=>{const e=$("st2");if(e)e.textContent=t};

window.onl=async()=>{
  $("app").innerHTML=`<h2>Jouer en ligne</h2><button id="go">Se connecter avec Google</button><button class="g" onclick="home()">Retour</button><small id="st2"></small>`;
  try{await init()}catch(e){return msg("Firebase indisponible : vérifie firebase-config.js et la connexion.")}
  const enter=()=>{uid=auth.currentUser.uid;name=clean((auth.currentUser.displayName||"Joueur").split(" ")[0]);presence();list()};
  if(auth.currentUser)return enter();
  $("go").onclick=()=>F.signInWithPopup(auth,new F.GoogleAuthProvider()).then(enter).catch(e=>msg("Connexion impossible : "+e.code));
};

let watching;
function presence(){
  if(watching)return;watching=1;
  F.onValue(R(".info/connected"),s=>{if(s.val()){const p=R("presence/"+uid);F.onDisconnect(p).remove();F.set(p,{n:name})}});
  F.onValue(R("presence"),s=>{users=s.val()||{};draw()});
  F.onValue(R("rooms"),s=>{rooms=s.val()||{};draw()},()=>msg("Lecture refusée : vérifie les règles."));
  F.onValue(R("invites/"+uid),s=>{invite=s.val();draw()});
}

function list(){
  $("app").innerHTML=`<h2>Salons</h2><div>Connecté : ${name}</div><input id="rn" maxlength="20" placeholder="Nom du salon" style="padding:10px;border-radius:10px;border:0"><div class="acts"><button id="mk">Créer</button><button id="jn">Rejoindre par nom</button><button class="g" onclick="quit()">Retour</button></div><small id="st2"></small><div id="inv"></div><div id="rl"></div>`;
  $("mk").onclick=create;
  $("jn").onclick=()=>{const k=key($("rn").value);rooms[k]?.status=="open"?pick(k):msg("Aucun salon ouvert avec ce nom.")};
  draw();
}
const key=n=>clean(n).toLowerCase().replace(/[.#$\[\]\/]/g,"-");

function draw(){
  if($("rl")){
    $("rl").innerHTML="";
    for(const [k,v] of Object.entries(rooms)){
      if(v.status!="open")continue;
      const b=document.createElement("button");b.className="g";b.style.cssText="width:100%;margin:4px 0";
      b.textContent=`${clean(v.name)} · ${Object.keys(v.seats||{}).length}/4`;b.onclick=()=>pick(k);$("rl").append(b);
    }
    if(!$("rl").children.length)$("rl").textContent="Aucun salon ouvert.";
    const i=$("inv");i.innerHTML="";
    if(invite&&rooms[invite.room]?.status=="open"){
      const b=document.createElement("button");b.textContent=`${clean(invite.from)} t’invite comme partenaire : accepter`;
      b.onclick=()=>{const k=invite.room;F.remove(R("invites/"+uid));join(k,2)};i.append(b);
    }
  }
  if($("pl")){
    $("pl").innerHTML="";
    for(const [u,v] of Object.entries(users)){
      if(u==uid||Object.values(seats).some(x=>x.uid==u))continue;
      const b=document.createElement("button");b.className="g";b.textContent="Inviter "+clean(v.n);
      b.onclick=()=>{F.set(R("invites/"+u),{room:rid,from:name});b.textContent="Invitation envoyée"};$("pl").append(b);
    }
  }
}

function pick(k){
  const s=rooms[k].seats||{};
  $("app").innerHTML=`<h2>${clean(rooms[k].name)}</h2><div>Choisis ta place (Sud = partenaire du créateur)</div>${[1,2,3].map(i=>`<button data-s="${i}" ${s[i]?"disabled":""}>${NOMS[i]}${s[i]?" : "+clean(s[i].n):""}</button>`).join("")}<button class="g" id="bk">Retour</button><small id="st2"></small>`;
  document.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>join(k,+b.dataset.s));
  $("bk").onclick=list;
}

const reset=()=>{G={};B={};PL=[];NM={};GS={};HS=[0];LJ="";ONL=1};
const leave=t=>{alert(t);quit()};

async function create(){
  const n=clean($("rn").value),k=key(n);
  if(!n)return msg("Entre un nom de salon.");
  try{await F.set(R("rooms/"+k),{name:n,host:uid,status:"open",seats:{0:{uid,n:name}}})}
  catch(e){return msg("Ce nom est déjà pris.")}
  rid=k;reset();me=0;GU=0;F.onDisconnect(R("rooms/"+k)).remove();
  RM={emit:(t,d)=>{if(t=="st")F.set(R(`rooms/${k}/state`),JSON.stringify(d))}};
  $("app").innerHTML=`<h2>${n}</h2><div id="sl"></div><div>Inviter un joueur en ligne comme partenaire (sinon bot) :</div><div id="pl" class="acts"></div><button id="start">Lancer la partie</button><button class="g" onclick="quit()">Annuler</button>`;
  $("start").onclick=()=>{F.update(R("rooms/"+k),{status:"playing"});start()};
  F.onValue(R(`rooms/${k}/seats`),s=>{seats=s.val()||{};sync_seats();draw()});
  F.onChildAdded(R(`rooms/${k}/actions`),a=>{const d=a.val();rx({peer:d.uid,data:d});F.remove(a.ref)});
}
const seatList=()=>[0,1,2,3].map(i=>`<div class="bot"><b>${NOMS[i]}</b> ${seats[i]?clean(seats[i].n):"libre (bot)"}</div>`).join("");

function sync_seats(){
  const gone=HS.filter(s=>s&&!seats[s]);
  HS=[0];GS={};
  for(const i of [1,2,3])if(seats[i]){HS.push(i);GS[i]=seats[i].uid;NM[i]=clean(seats[i].n)}
  if(!G.h){if($("sl"))$("sl").innerHTML=seatList();return}
  // un joueur parti est remplacé par un bot
  for(const s of gone){
    PL[s]=BOTS[s];
    if(G.ph=="cut"&&G.cutter==s)doCut();
    else if(G.ph=="deal"&&G.dealer==s)doDeal(2);
    else if(G.ph=="bid"&&B.p==s)bid();
    else if(G.ph=="play"&&G.p==s&&G.tr.length<4)turn();
  }
  render();
}

function start(){
  const bots=shuf(BOTS.slice());
  PL=[0,1,2,3].map(s=>seats[s]?{...ME,photo:"",n:clean(seats[s].n),c:["#444","#c92a2a","#1c7ed6","#2b8a3e"][s]}:bots.pop());
  G={sc:[0,0],dealer:Math.random()*4|0,bub:[]};nextDeal();
}

async function join(k,s){
  const r=R(`rooms/${k}/seats/${s}`);
  try{const t=await F.runTransaction(r,c=>c?undefined:{uid,n:name});if(!t.committed)return msg("Place déjà prise.")}
  catch(e){return msg("Impossible de rejoindre.")}
  rid=k;reset();me=s;GU=1;F.onDisconnect(r).remove();
  RM={emit:(t,d)=>{if(t=="ac")F.push(R(`rooms/${k}/actions`),{...d,uid})}};
  $("app").innerHTML=`<h2>${clean(rooms[k].name)}</h2><div>Ta place : ${NOMS[s]}. En attente du créateur…</div><div id="sl"></div><button class="g" onclick="quit()">Quitter</button>`;
  F.onValue(R("rooms/"+k),x=>{
    const v=x.val();if(!v?.host)return leave("Le créateur a fermé le salon.");
    seats=v.seats||{};
    if(v.state)gst({data:JSON.parse(v.state)});
    else if($("sl"))$("sl").innerHTML=seatList();
  });
}
window.tuto=()=>alert("Connecte-toi avec Google, puis crée un salon ou choisis-en un. Le créateur lance la partie ; les places libres sont jouées par des bots.");
