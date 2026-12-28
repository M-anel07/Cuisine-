const RAYONS=["Frais","Légumes","Rayon asiatique","Épicerie","Facultatif"];
const $=id=>document.getElementById(id);
const esc=t=>String(t??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const num=n=>n.toLocaleString("fr",{maximumFractionDigits:2});
const lire=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const ecrire=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const oublier=k=>{try{localStorage.removeItem(k)}catch{}};
const icone=d=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const GAUCHE=icone("M15 5l-7 7 7 7"),DROITE=icone("M9 5l7 7-7 7"),CRAYON=icone("M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3");

// identifiants stables pour les minuteurs et les cases cochées
RECETTES.forEach(r=>["preparation","etapes"].forEach(k=>r[k].forEach((e,i)=>e.id??=k[0]+i)));

// La version en ligne (RECETTES) n'est jamais modifiée : les changements vivent dans le navigateur.
const locale=id=>lire("recette."+id,null);
const recette=id=>{const o=RECETTES.find(r=>r.id==id);return o&&(locale(id)??o)};
let etat,minuteurs=lire("minuteurs",{}),brouillon=null;
const chargerEtat=r=>({n:r.portions,pas:0,have:{},prep:{},...lire("etat."+r.id,{})});

const quantite=(r,i)=>`${num(i.qte*etat.n/r.portions)} ${i.unite}`.trim();
const texte=(r,t)=>esc(t).replace(/\{(\w+)\}/g,(m,id)=>{const i=r.ingredients.find(x=>x.id==id);return i?esc(quantite(r,i)):m});
const fmt=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
const reste=m=>Math.max(0,Math.ceil((m.fin-Date.now())/1000));

function accueil(){
 $("view").innerHTML=`<h1>Ma cuisine</h1><p class="muted">Des recettes expliquées pas à pas, même si tu n'as jamais cuisiné.</p>${alertes()}
 <input type="search" id="cherche" placeholder="Chercher une recette ou un ingrédient" aria-label="Chercher une recette">
 <div id="liste"></div>`;
 liste("");
}
const simple=t=>t.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/œ/g,"oe");
function liste(q){
 const l=RECETTES.map(o=>[recette(o.id),!!locale(o.id)]).filter(([r])=>simple([r.nom,...r.ingredients.map(i=>i.nom)].join(" ")).includes(simple(q.trim())));
 $("liste").innerHTML=l.map(([r,modif])=>`<a class="recette" href="#/r/${r.id}">${r.couverture??svg(pot(SOUP)+steam,"")}<span class="grow"><b>${esc(r.nom)}</b><span class="muted">${esc(r.duree)} </span>${modif?'<span class="tag">Modifiée chez toi</span>':""}</span></a>`).join("")||`<p class="muted">Aucune recette avec « ${esc(q)} ». Essaie un autre mot.</p>`;
}

function entete(r){
 return `<div class="entete"><a class="btn" href="#/">${GAUCHE}Recettes</a><a class="btn" href="#/r/${r.id}/modifier">${CRAYON}Modifier</a></div>
 <h1>${esc(r.nom)}</h1><p class="muted">${esc(r.source)}${locale(r.id)?' <span class="tag">Modifiée chez toi</span>':""}</p>
 <div class="row"><span class="grow">Personnes</span><button data-n="-1" aria-label="Une personne de moins">−</button><b>${etat.n}</b><button data-n="1" aria-label="Une personne de plus">+</button></div>`;
}

function courses(r){
 // les ingrédients de même nom et même unité s'additionnent
 const lignes={};
 r.ingredients.filter(i=>i.rayon).forEach(i=>{const k=i.nom+"|"+i.unite;lignes[k]?lignes[k].qte+=i.qte:lignes[k]={...i,cle:k}});
 const tout=Object.values(lignes);
 const ligne=i=>`<label class="item"><input type="checkbox" data-g="have" data-k="${esc(i.cle)}" ${etat.have[i.cle]?"checked":""}>${icons[i.dessin]?box(icons[i.dessin]):""}<span class="txt">${esc(i.nom)}</span><b>${esc(quantite(r,i))}</b><a class="info" target="_blank" rel="noopener" aria-label="Voir des photos : ${esc(i.nom)}" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(i.nom)}"><span>i</span></a></label>`;
 const manque=tout.filter(i=>i.rayon!="Facultatif"&&!etat.have[i.cle]).length;
 const rayons=[...new Set([...RAYONS,...tout.map(i=>i.rayon)])];
 const pris=tout.filter(i=>etat.have[i.cle]);
 return `<p class="count">${manque?`Encore <b>${manque}</b> à acheter`:"Tu as tout"}</p><p class="muted">Coche ce que tu as déjà. Touche « i » pour voir des photos.</p>`
  +rayons.map(t=>{const l=tout.filter(i=>i.rayon==t&&!etat.have[i.cle]);return l.length?`<h2>${esc(t)}</h2>`+l.map(ligne).join(""):""}).join("")
  +(pris.length?`<h2>Déjà pris</h2>${pris.map(ligne).join("")}<p><button data-vider="have">Tout décocher</button></p>`:"");
}

function preparation(r){
 return `<h2>À préparer avant de cuisiner</h2>`+r.preparation.map((e,i)=>`<div class="bloc"><h2>${i+1}. ${esc(e.titre)}</h2>${e.dessin??""}<p>${texte(r,e.texte)}</p><label class="item"><input type="checkbox" data-g="prep" data-k="${e.id}" ${etat.prep[e.id]?"checked":""}><span class="txt">C'est fait</span></label></div>`).join("")
  +`<p class="pas"><a class="btn plein" href="#/r/${r.id}/recette">Commencer la recette${DROITE}</a></p>`;
}

function cuisine(r){
 const n=r.etapes.length;
 if(!n)return `<p>Cette recette n'a pas encore d'étapes. Touche « Modifier » pour en ajouter.</p>`;
 const p=etat.pas=Math.min(etat.pas,n-1),e=r.etapes[p],cle=r.id+"/"+e.id,m=minuteurs[cle];
 return `<p class="muted">Étape ${p+1} sur ${n}</p><div class="avance"><i style="transform:scaleX(${(p+1)/n})"></i></div>
 <article class="etape"><h2>${esc(e.titre)}</h2>${e.dessin??""}<p>${texte(r,e.texte)}</p>
 ${e.secondes?`<div class="row minuteur" data-bloc="${cle}"><span class="time grow" data-t="${cle}">${fmt(m?reste(m):e.secondes)}</span><button class="plein" data-go="${cle}">${m?"Arrêter":"Démarrer"}</button></div>`:""}</article>
 <div class="pas"><button data-pas="-1" ${p?"":"disabled"}>${GAUCHE}Avant</button>${p<n-1?`<button class="plein" data-pas="1">Suivant${DROITE}</button>`:`<a class="btn plein" href="#/" data-fin>C'est prêt, bon appétit</a>`}</div>`;
}

// minuteurs en cours, visibles depuis n'importe quel écran
function alertes(ici){
 return Object.entries(minuteurs).filter(([k])=>k!=ici).map(([k,m])=>`<a class="alerte" href="#/r/${m.recette}/recette" data-voir="${k}"><span>${esc(m.titre)}</span><b data-t="${k}">${reste(m)?fmt(reste(m)):"Terminé"}</b></a>`).join("");
}

function formulaire(){
 const d=brouillon;
 const champ=(label,chemin,v,plus="")=>`<label class="champ">${label}<input data-f="${chemin}" value="${esc(v)}" ${plus}></label>`;
 const outils=(k,i)=>`<div class="row">${i?`<button data-monter="${k}.${i}">Monter</button>`:""}<button data-suppr="${k}.${i}">Supprimer</button></div>`;
 const etapes=(k,titre)=>`<h2>${titre}</h2>`+d[k].map((e,i)=>`<div class="edit">${champ(`Étape ${i+1}`,`${k}.${i}.titre`,e.titre)}<label class="champ">Explication<textarea data-f="${k}.${i}.texte">${esc(e.texte)}</textarea></label>${k=="etapes"?champ("Minuteur en minutes (vide = aucun)",`${k}.${i}.minutes`,e.secondes?num(e.secondes/60):"",'inputmode="decimal"'):""}${outils(k,i)}</div>`).join("")+`<p><button data-ajout="${k}">Ajouter une étape</button></p>`;
 return `<div class="entete"><a class="btn" href="#/r/${d.id}">${GAUCHE}Annuler</a></div><h1>Modifier chez toi</h1>
 <p class="muted">Tes changements restent sur cet appareil. La recette en ligne ne bouge pas.</p>
 ${champ("Nom de la recette","nom",d.nom)}${champ("Durée","duree",d.duree)}
 <h2>Ingrédients pour ${d.portions} personnes</h2>`+d.ingredients.map((x,i)=>`<div class="edit">${champ("Ingrédient",`ingredients.${i}.nom`,x.nom)}
 <div class="row"><input class="court" data-f="ingredients.${i}.qte" value="${esc(num(x.qte))}" inputmode="decimal" aria-label="Quantité"><input data-f="ingredients.${i}.unite" value="${esc(x.unite)}" placeholder="unité (g, ml…)" aria-label="Unité"></div>
 <div class="row"><select data-f="ingredients.${i}.rayon" aria-label="Rayon">${["",...RAYONS].map(t=>`<option value="${t}" ${(x.rayon??"")==t?"selected":""}>${t||"Pas dans les courses"}</option>`).join("")}</select><button data-suppr="ingredients.${i}">Supprimer</button></div></div>`).join("")
 +`<p><button data-ajout="ingredients">Ajouter un ingrédient</button></p>
 <p class="muted">Dans les explications, un mot entre accolades comme {${esc(d.ingredients[0]?.id??"sucre")}} affiche la quantité, ajustée au nombre de personnes.</p>`
 +etapes("preparation","Préparation")+etapes("etapes","Recette")
 +`<div class="actions"><button class="plein" data-enregistrer>Enregistrer chez moi</button>${locale(d.id)?'<button data-original>Revenir à la recette en ligne</button>':""}</div>`;
}

let ecran="";
function render(){
 const [,id,onglet="courses"]=location.hash.match(/^#\/r\/([\w-]+)(?:\/(\w+))?/)??[];
 const r=id&&recette(id);
 let nav="";
 if(!r){brouillon=null;accueil();document.title="Ma cuisine"}
 else{
  etat=chargerEtat(r);document.title=r.nom+" · Ma cuisine";
  if(onglet=="modifier"){
   if(brouillon?.id!=r.id)brouillon=structuredClone({...r,couverture:r.couverture});
   $("view").innerHTML=formulaire();
  }else{
   brouillon=null;
   const vues={courses,preparation,recette:cuisine},vue=vues[onglet]?onglet:"courses";
   const ici=vue=="recette"?r.id+"/"+r.etapes[Math.min(etat.pas,r.etapes.length-1)]?.id:undefined;
   $("view").innerHTML=(vue=="recette"?`<div class="entete"><a class="btn" href="#/">${GAUCHE}Recettes</a><span class="muted">${esc(r.nom)}</span></div>`:entete(r))+alertes(ici)+vues[vue](r);
   nav=[["courses","Courses"],["preparation","Préparation"],["recette","Recette"]].map(([k,t])=>`<a class="btn ${k==vue?"plein":""}" href="#/r/${r.id}/${k}" ${k==vue?'aria-current="page"':""}>${t}</a>`).join("");
   veille(vue=="recette");
  }
 }
 $("nav").innerHTML=nav;document.body.classList.toggle("avec-nav",!!nav);
 if(ecran!=location.hash){ecran=location.hash;scrollTo(0,0)}
}

// garde l'écran allumé pendant la recette
let verrou;
async function veille(actif){
 try{
  if(actif&&(!verrou||verrou.released))verrou=await navigator.wakeLock?.request("screen");
  else if(!actif)await verrou?.release();
 }catch{}
}

let audio,sonnes={};
function bip(){if(!audio)return;[0,.4,.8].forEach(t=>{const o=audio.createOscillator();o.connect(audio.destination);o.frequency.value=880;o.start(audio.currentTime+t);o.stop(audio.currentTime+t+.25)})}
function tick(){
 for(const k in minuteurs){
  const t=reste(minuteurs[k]);
  if(!t&&!sonnes[k]){sonnes[k]=true;bip();navigator.vibrate?.([300,150,300])}
  document.querySelectorAll(`[data-t="${k}"]`).forEach(e=>e.textContent=t?fmt(t):"Terminé");
  document.querySelector(`[data-bloc="${k}"]`)?.classList.toggle("fini",!t);
 }
}

const redessiner=()=>{const y=scrollY;render();tick();scrollTo(0,y)};
const idRoute=()=>location.hash.split("/")[2];
const garder=()=>ecrire("etat."+idRoute(),etat);

document.addEventListener("click",ev=>{
 const b=ev.target.closest("button,[data-fin],[data-voir]");if(!b)return;const d=b.dataset;
 if("voir"in d){const [rid,eid]=d.voir.split("/"),r=recette(rid);etat=chargerEtat(r);etat.pas=Math.max(0,r.etapes.findIndex(e=>e.id==eid));ecrire("etat."+rid,etat);if(location.hash==b.getAttribute("href"))redessiner();return}
 if("fin"in d){etat.pas=0;garder();return}
 if(d.n){etat.n=Math.max(1,Math.min(12,etat.n+ +d.n));garder()}
 else if(d.pas){etat.pas+=+d.pas;garder();render();tick();scrollTo(0,0);return}
 else if(d.vider){etat[d.vider]={};garder()}
 else if(d.go){
  try{audio??=new AudioContext;audio.resume()}catch{}
  const r=recette(idRoute()),e=r.etapes.find(x=>r.id+"/"+x.id==d.go);
  sonnes[d.go]=false;
  if(minuteurs[d.go])delete minuteurs[d.go];else minuteurs[d.go]={fin:Date.now()+e.secondes*1000,titre:e.titre,recette:r.id};
  ecrire("minuteurs",minuteurs);
 }
 else if(d.ajout){const id="x"+Date.now().toString(36);brouillon[d.ajout].push(d.ajout=="ingredients"?{id,nom:"",qte:1,unite:"",rayon:"Épicerie"}:{id,titre:"",texte:""})}
 else if(d.suppr){const [k,i]=d.suppr.split(".");brouillon[k].splice(+i,1)}
 else if(d.monter){const [k,i]=d.monter.split("."),l=brouillon[k];[l[i-1],l[i]]=[l[+i],l[i-1]]}
 else if("enregistrer"in d){
  if(!brouillon.nom.trim()){alert("Donne un nom à la recette.");return}
  brouillon.ingredients=brouillon.ingredients.filter(x=>x.nom.trim());
  if(!ecrire("recette."+brouillon.id,brouillon)){alert("Impossible d'enregistrer : le stockage du navigateur est bloqué ou plein.");return}
  location.hash="#/r/"+brouillon.id;return;
 }
 else if("original"in d){
  if(!confirm("Effacer tes changements et revenir à la recette en ligne ?"))return;
  oublier("recette."+brouillon.id);location.hash="#/r/"+brouillon.id;return;
 }
 else return;
 redessiner();
});
document.addEventListener("input",ev=>{
 const t=ev.target;
 if(t.id=="cherche")return liste(t.value);
 const f=t.dataset.f;if(!f)return;
 const chemin=f.split("."),cle=chemin.pop(),o=chemin.reduce((a,k)=>a[k],brouillon),v=t.value,n=Math.max(0,parseFloat(v.replace(",","."))||0);
 if(cle=="minutes")o.secondes=Math.round(n*60);
 else o[cle]=cle=="qte"?n:cle=="rayon"?v||null:v;
});
document.addEventListener("change",ev=>{const d=ev.target.dataset;if(d.g){etat[d.g][d.k]=ev.target.checked;garder();redessiner()}});
addEventListener("hashchange",()=>{render();tick()});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&/\/recette$/.test(location.hash))veille(true)});
setInterval(tick,500);render();tick();
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
