const CATEGORIES=["Entrée","Plat","Dessert","Petit-déj"];
const RAYONS=["Frais","Légumes","Rayon asiatique","Épicerie","Facultatif"];
const $=id=>document.getElementById(id);
const esc=t=>String(t??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const num=n=>n.toLocaleString("fr",{maximumFractionDigits:2,useGrouping:false});
const lire=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const ecrire=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const oublier=k=>{try{localStorage.removeItem(k)}catch{}};
const icone=d=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const I={retour:icone("M15 5l-7 7 7 7"),suite:icone("M9 5l7 7-7 7"),crayon:icone("M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3"),photo:icone("M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.5 3.5 0 100 7 3.5 3.5 0 000-7z"),plus:icone("M12 5v14M5 12h14")};

// identifiants stables pour les minuteurs et les cases cochées
const avecIds=r=>(["preparation","etapes"].forEach(k=>r[k].forEach((e,i)=>e.id??=k[0]+i)),r);
RECETTES.forEach(avecIds);

// Les recettes validées par l'admin s'ajoutent à celles du site, ou les remplacent (même id).
let partagees=lire("partagees",[]);
// les dessins viennent toujours du site, y compris pour une version modifiée
function rattacher(r,o){
 if(o){
  r.couverture=o.couverture;
  for(const k of ["preparation","etapes"])r[k].forEach(e=>e.dessin=o[k].find(x=>x.id==e.id)?.dessin);
 }
 return r;
}
function officielles(){
 const m=new Map(RECETTES.map(r=>[r.id,r]));
 for(const brut of partagees){
  const r=nettoyer(brut),o=RECETTES.find(x=>x.id==r.id);
  m.set(r.id,rattacher(r,o));
 }
 return [...m.values()];
}
const mes=()=>lire("mesRecettes",[]);
const officielle=id=>officielles().find(r=>r.id==id);
// La version en ligne n'est jamais modifiée : les changements vivent dans le navigateur.
const maVersion=id=>{const l=lire("recette."+id,null);return l?rattacher(l,RECETTES.find(r=>r.id==id)):officielle(id)};
const recette=id=>lire("etat."+id,{}).originale&&officielle(id)||maVersion(id);
const toutesLesRecettes=()=>[...new Set([...officielles().map(r=>r.id),...mes()])].map(recette).filter(Boolean);
const etiquette=r=>mes().includes(r.id)?"Ma recette":lire("recette."+r.id,null)?"Modifiée chez toi":"";

let etat,minuteurs=lire("minuteurs",{}),brouillon=null,modifie=false;
const chargerEtat=r=>({n:r.portions,pas:0,have:{},prep:{},...lire("etat."+r.id,{})});

function quantite(r,i){
 const entier=/^(gousse|pincée|tranche|feuille|sachet|verre)$/.test(i.unite);
 let q=i.qte*etat.n/r.portions;
 if(!i.unite||entier)q=Math.ceil(q); // on n'achète pas un demi-œuf
 const u=q>=2&&entier?i.unite+"s":i.unite;
 return `${num(q)} ${u}`.trim();
}
const texte=(r,t)=>esc(t).replace(/\{([\w-]+)\}/g,(m,id)=>{const i=r.ingredients.find(x=>x.id==id);return i?esc(quantite(r,i)):m});
const fmt=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
const reste=m=>Math.max(0,Math.ceil((m.fin-Date.now())/1000));
const visuel=(e,alt="")=>`<div class="visuel">${photoValide(e.photo)?`<img src="${e.photo}" alt="${esc(alt)}">`:e.couverture??e.dessin??svg(pot(SOUP)+steam,"")}</div>`;
const boutonPhoto=(cle,libelle)=>`<label class="btn">${I.photo}${libelle}<input type="file" accept="image/*" data-photo="${cle}" class="cache"></label>`;

/* ---------- accueil ---------- */
const minutes=d=>{const h=/(\d+)\s*h\s*(\d*)/.exec(d);return h?h[1]*60+ +h[2]:parseInt(d)||Infinity};
const FILTRES={"Tout":()=>true,"30 min max":r=>minutes(r.duree)<=30,...Object.fromEntries(CATEGORIES.map(c=>[c,r=>r.categorie==c])),"Végétarien":r=>r.vegetarien,"Les miennes":r=>!!etiquette(r)};
let filtre="Tout",recherche="";
function accueil(){
 $("view").innerHTML=`<header class="tete"><h1>Ma cuisine</h1><p>Qu'est-ce qu'on mange ?</p><input type="search" id="cherche" placeholder="Un plat, un ingrédient…" aria-label="Chercher une recette" value="${esc(recherche)}"></header>
 <div class="page">${alertes()}<div class="filtres" role="group" aria-label="Filtrer les recettes">${Object.keys(FILTRES).map(f=>`<button data-filtre="${f}" aria-pressed="${f==filtre}">${f}</button>`).join("")}</div><div class="grille" id="liste"></div><p class="gris" id="vide"></p><h2>Mes changements</h2><p class="gris">Ils sont gardés sur cet appareil. Fais une copie avant de changer de téléphone.</p><p class="rang"><button data-sauver>Sauvegarder</button><label class="btn">Restaurer<input type="file" accept=".json,application/json" data-restaurer class="cache"></label></p>${SERVEUR?'<p><a class="gris" href="#/admin">Espace admin</a></p>':""}</div>
 <div class="pied"><button class="fort" data-nouvelle>${I.plus}Ajouter une recette</button></div>`;
 liste();
}
const simple=t=>t.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/œ/g,"oe");
function liste(){
 const q=recherche;
 const l=toutesLesRecettes().filter(r=>FILTRES[filtre](r)&&simple([r.nom,...r.ingredients.map(i=>i.nom)].join(" ")).includes(simple(q.trim())));
 $("liste").innerHTML=l.map(r=>`<a class="tuile" href="#/r/${r.id}">${visuel(r)}<div><b>${esc(r.nom)}</b><span class="gris">${esc(r.duree)}</span>${etiquette(r)?` <span class="badge">${etiquette(r)}</span>`:""}</div></a>`).join("");
 $("vide").textContent=l.length?"":q?`Aucune recette avec « ${q} » ici. Essaie un autre mot ou le filtre « Tout ».`:"Aucune recette dans ce filtre pour l'instant.";
}

/* ---------- recette ---------- */
function courses(r){
 const lignes={};
 r.ingredients.filter(i=>i.rayon).forEach(i=>{const k=i.nom+"|"+i.unite;lignes[k]?lignes[k].qte+=i.qte:lignes[k]={...i,cle:k}});
 const tout=Object.values(lignes);
 const ligne=i=>`<label class="ligne"><input type="checkbox" data-g="have" data-k="${esc(i.cle)}" ${etat.have[i.cle]?"checked":""}>${Object.hasOwn(icons,i.dessin??"")?box(icons[i.dessin]):""}<span class="txt">${esc(i.nom)}</span><b>${esc(quantite(r,i))}</b><a class="info" target="_blank" rel="noopener" aria-label="Voir des photos : ${esc(i.nom)}" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(i.nom)}"><span>i</span></a></label>`;
 const manque=tout.filter(i=>i.rayon!="Facultatif"&&!etat.have[i.cle]).length;
 const pris=tout.filter(i=>etat.have[i.cle]);
 return `<p><b>${manque?`Encore ${manque} à acheter`:"Tu as tout"}</b></p><p class="gris">Coche ce que tu as déjà. « i » montre des photos.</p>`
  +[...new Set([...RAYONS,...tout.map(i=>i.rayon)])].map(t=>{const l=tout.filter(i=>i.rayon==t&&!etat.have[i.cle]);return l.length?`<h2>${esc(t)}</h2>`+l.map(ligne).join(""):""}).join("")
  +(pris.length?`<h2>Déjà pris</h2>${pris.map(ligne).join("")}<p><button data-vider="have">Tout décocher</button></p>`:"");
}
const preparation=r=>r.preparation.map((e,i)=>`<div class="bloc">${e.photo||e.dessin?visuel(e,e.titre):""}<div><h2>${i+1}. ${esc(e.titre)}</h2><p>${texte(r,e.texte)}</p><label class="ligne"><input type="checkbox" data-g="prep" data-k="${e.id}" ${etat.prep[e.id]?"checked":""}><span class="txt">C'est fait</span></label></div></div>`).join("")||`<p class="gris">Rien à préparer à l'avance.</p>`;

function fiche(r,onglet){
 const vue=onglet=="preparation"?onglet:"courses";
 return `<div class="affiche">${visuel(r,r.nom)}<div class="sur haut"><a class="btn" href="#/">${I.retour}Recettes</a><a class="btn" href="#/r/${r.id}/modifier">${I.crayon}Modifier</a></div><div class="sur bas">${boutonPhoto("couverture",r.photo?"Changer la photo":"Ma photo")}</div></div>
 <div class="page"><div class="titre"><h1>${esc(r.nom)}</h1><p class="gris">${[r.duree,r.source].filter(Boolean).map(esc).join(" · ")}${etiquette(r)?` <span class="badge">${etiquette(r)}</span>`:""}</p></div>
 ${lire("recette."+r.id,null)&&officielle(r.id)?`<div class="choix" role="group" aria-label="Version de la recette">${[["","Ma version"],["1","Originale"]].map(([v,t])=>`<button data-version="${v}" aria-pressed="${!!v==!!etat.originale}">${t}</button>`).join("")}</div>`:""}
 <div class="personnes"><span>Pour combien ?</span><button class="rond" data-n="-1" aria-label="Une personne de moins">−</button><b>${etat.n}</b><button class="rond" data-n="1" aria-label="Une personne de plus">+</button></div>
 ${alertes()}
 <div class="onglets">${[["courses","Ingrédients"],["preparation","Préparer"]].map(([k,t])=>`<a class="btn" data-onglet href="#/r/${r.id}/${k}" ${k==vue?'aria-current="page"':""}>${t}</a>`).join("")}</div>
 ${vue=="courses"?courses(r):preparation(r)}
 ${SERVEUR&&etiquette(r)&&!etat.originale?`<p><button data-proposer="${r.id}">Proposer à tout le monde</button></p>`:""}</div>
 <div class="pied"><a class="btn fort" href="#/r/${r.id}/recette">${etat.pas?"Reprendre la recette":"Cuisiner"}${I.suite}</a></div>`;
}

/* ---------- mode cuisine ---------- */
function cuisine(r){
 const n=r.etapes.length,haut=(t,p)=>`<header class="barre"><a class="btn rond" href="#/r/${r.id}" aria-label="Quitter la recette">${I.retour}</a><div><span>${t}</span>${p?`<div class="avance"><i style="transform:scaleX(${p})"></i></div>`:""}</div></header>`;
 if(!n)return haut(esc(r.nom))+`<div class="page"><p>Cette recette n'a pas encore d'étapes. Touche « Modifier » sur la fiche pour en ajouter.</p></div>`;
 const p=etat.pas=Math.min(etat.pas,n-1),e=r.etapes[p],cle=r.id+"/"+e.id,m=minuteurs[cle];
 return haut(`Étape ${p+1} sur ${n}`,(p+1)/n)+`<div class="page">${alertes(cle)}<article class="etape"><div class="affiche">${visuel(e,e.titre)}<div class="sur bas">${boutonPhoto("etape."+e.id,e.photo?"Changer":"Ma photo")}</div></div>
 <div><h2>${esc(e.titre)}</h2><p>${texte(r,e.texte)}</p>
 ${e.secondes?`<div class="minuteur" data-bloc="${cle}"><span class="time" data-t="${cle}">${fmt(m?reste(m):e.secondes)}</span><button class="fort" data-go="${cle}">${m?"Arrêter":"Démarrer"}</button></div>`:""}</div></article></div>
 <div class="pied"><button data-pas="-1" ${p?"":"disabled"}>${I.retour}Avant</button>${p<n-1?`<button class="fort" data-pas="1">Suivant${I.suite}</button>`:`<a class="btn fort" href="#/" data-fin>C'est prêt !</a>`}</div>`;
}
function alertes(ici){
 return Object.entries(minuteurs).filter(([k])=>k!=ici).map(([k,m])=>`<a class="alerte" href="#/r/${esc(m.recette)}/recette" data-voir="${esc(k)}"><span>${esc(m.titre)}</span><b data-t="${esc(k)}">${reste(m)?fmt(reste(m)):"Terminé"}</b></a>`).join("");
}

/* ---------- formulaire ---------- */
// L'éditeur montre {Lait} ; la recette enregistre {identifiant}, qui survit à un renommage.
const unique=(l,x)=>l.filter(y=>y.nom==x.nom).length==1&&!/[{}]/.test(x.nom);
function traduire(r,versNom){
 const l=r.ingredients.filter(x=>!x.retire&&x.nom&&unique(r.ingredients,x));
 for(const k of ["preparation","etapes"])r[k].forEach(e=>l.forEach(x=>e.texte=e.texte.replaceAll(`{${versNom?x.id:x.nom}}`,`{${versNom?x.nom:x.id}}`)));
 return r;
}
function puces(k,i){
 const l=brouillon.ingredients.filter(x=>!x.retire&&x.nom);
 return l.length?`<span class="gris">Insérer la quantité de :</span>`+l.map(x=>`<button class="puce" data-inserer="${k}.${i}.${x.id}">${esc(x.nom)}</button>`).join(""):"";
}
function formulaire(){
 const d=brouillon,neuve=!officielle(d.id);
 const champ=(label,chemin,v,plus="")=>`<label class="champ">${label}<input data-f="${chemin}" value="${esc(v)}" ${plus}></label>`;
 const retire=(x,k,i,defaut)=>`<div class="retire"><s>${esc(x.nom||x.titre||defaut)}</s><button class="fort" data-rendre="${k}.${i}">Récupérer</button></div>`;
 const outils=(k,i)=>`<div class="rang">${i?`<button data-monter="${k}.${i}">Monter</button>`:""}<button data-suppr="${k}.${i}">Supprimer</button></div>`;
 const etapes=(k,titre)=>`<h2>${titre}</h2>`+d[k].map((e,i)=>e.retire?retire(e,k,i,"Étape sans titre"):`<div class="fiche">${champ(`Étape ${i+1}`,`${k}.${i}.titre`,e.titre,'placeholder="Ex : Couper les oignons"')}<label class="champ">Explication<textarea data-f="${k}.${i}.texte">${esc(e.texte)}</textarea></label><div class="rang" data-puces="${k}.${i}">${puces(k,i)}</div>${k=="etapes"?champ("Minuteur en minutes (vide = aucun)",`${k}.${i}.minutes`,e.secondes?num(e.secondes/60):"",'inputmode="decimal"'):""}${outils(k,i)}</div>`).join("")+`<p><button data-ajout="${k}">${I.plus}Ajouter une étape</button></p>`;
 return `<div class="page"><div class="entete"><a class="btn rond" href="${neuve&&!lire("recette."+d.id,null)?"#/":"#/r/"+d.id}" aria-label="Annuler">${I.retour}</a><h1>${neuve?"Ma recette":"Modifier chez toi"}</h1></div>
 <p class="gris">${neuve?"Elle reste sur ton appareil.":"Tes changements restent sur ton appareil. La recette en ligne ne bouge pas."}</p>
 ${champ("Nom de la recette","nom",d.nom,'placeholder="Ex : Crêpes"')}${champ("Durée","duree",d.duree,'placeholder="Ex : 20 min"')}
 ${champ("Les quantités sont pour combien de personnes ?","portions",d.portions,'inputmode="numeric"')}
 <label class="champ">Type de plat<select data-f="categorie">${["",...CATEGORIES].map(c=>`<option value="${c}" ${(d.categorie??"")==c?"selected":""}>${c||"Non précisé"}</option>`).join("")}</select></label>
 <label class="ligne"><input type="checkbox" data-f="vegetarien" ${d.vegetarien?"checked":""}><span>Végétarien</span></label>
 <h2>Ingrédients</h2>`+d.ingredients.map((x,i)=>x.retire?retire(x,"ingredients",i,"Ingrédient sans nom"):`<div class="fiche">${champ("Ingrédient",`ingredients.${i}.nom`,x.nom,'placeholder="Ex : Farine"')}
 <div class="rang"><input class="court" data-f="ingredients.${i}.qte" value="${esc(num(x.qte))}" inputmode="decimal" aria-label="Quantité"><input data-f="ingredients.${i}.unite" value="${esc(x.unite)}" placeholder="g, ml, gousse…" aria-label="Unité"></div>
 <div class="rang"><select data-f="ingredients.${i}.rayon" aria-label="Rayon">${["",...RAYONS].map(t=>`<option value="${t}" ${(x.rayon??"")==t?"selected":""}>${t||"Pas dans les courses"}</option>`).join("")}</select><button data-suppr="ingredients.${i}">Supprimer</button></div></div>`).join("")
 +`<p><button data-ajout="ingredients">${I.plus}Ajouter un ingrédient</button></p>`+etapes("preparation","À préparer avant")+etapes("etapes","Étapes de cuisson")
 +(lire("recette."+d.id,null)?`<p><button data-original>${neuve?"Supprimer cette recette":"Revenir à la recette en ligne"}</button></p>`:"")
 +`</div><div class="pied"><button class="fort" data-enregistrer>Enregistrer</button></div>`;
}

/* ---------- admin ---------- */
async function admin(){
 if(!session){
  $("view").innerHTML=`<div class="page"><div class="entete"><a class="btn rond" href="#/" aria-label="Retour">${I.retour}</a><h1>Espace admin</h1></div><form id="connexion">
  <label class="champ">Adresse e-mail<input name="email" type="email" required autocomplete="username"></label><label class="champ">Mot de passe<input name="mdp" type="password" required autocomplete="current-password"></label><p><button class="fort">Se connecter</button></p><p id="erreur" role="alert"></p></form></div>`;
  return;
 }
 let l;try{l=await toutes()}catch{$("view").innerHTML=`<div class="page"><p>Impossible de charger les propositions. Vérifie ta connexion puis recharge la page.</p></div>`;return}
 const bloc=p=>{const r=nettoyer(p.recette),o=RECETTES.find(x=>x.id==r.id);return `<div class="bloc">${r.photo?visuel(r):""}<div><h2>${esc(r.nom)}</h2>${o?`<p><b>Remplace « ${esc(o.nom)} »</b></p>`:""}
  <details><summary>Tout lire</summary><ul>${r.ingredients.map(i=>`<li>${esc(i.nom)} : ${esc(num(i.qte))} ${esc(i.unite)}</li>`).join("")}</ul>${[...r.preparation,...r.etapes].map(e=>`<p><b>${esc(e.titre)}</b><br>${esc(e.texte)}</p>${e.photo?visuel(e):""}`).join("")}</details>
  <p class="rang">${p.statut=="attente"?`<button class="fort" data-valider="${+p.id}">Valider</button><button data-refuser="${+p.id}">Refuser</button>`:`<button data-refuser="${+p.id}">Retirer du site</button>`}</p></div></div>`};
 const de=s=>l.filter(p=>p.statut==s).map(bloc).join("")||`<p class="gris">Rien ici.</p>`;
 $("view").innerHTML=`<div class="page"><div class="entete"><a class="btn rond" href="#/" aria-label="Retour">${I.retour}</a><h1>Espace admin</h1></div><h2>À vérifier</h2>${de("attente")}<h2>En ligne</h2>${de("validee")}</div>`;
}

/* ---------- navigation ---------- */
let ecran="";
function render(){
 const [,id,onglet]=location.hash.match(/^#\/r\/([\w-]+)(?:\/(\w+))?/)??[];
 if(onglet!="modifier"){brouillon=null;modifie=false}
 const r=id&&(brouillon?.id==id?brouillon:onglet=="modifier"?maVersion(id):recette(id));
 document.title=r?r.nom||"Nouvelle recette":"Ma cuisine";
 if(location.hash=="#/admin"&&SERVEUR)admin();
 else if(!r)accueil();
 else{
  etat=chargerEtat(r);
  if(onglet=="modifier"){brouillon??=traduire(structuredClone(r),true);$("view").innerHTML=formulaire()}
  else $("view").innerHTML=onglet=="recette"?cuisine(r):fiche(r,onglet);
 }
 if(ecran!=location.hash){ecran=location.hash;scrollTo(0,0)}
}
// l'écran reste allumé tant que l'appli est affichée
let verrou,enCours;
async function veille(){
 if(document.hidden||enCours||verrou&&!verrou.released)return;
 enCours=true;try{verrou=await navigator.wakeLock?.request("screen")}catch{}enCours=false;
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
const PLEIN="Impossible d'enregistrer : la mémoire du navigateur est pleine. Supprime des photos.";
function enregistrer(r){
 if(!ecrire("recette."+r.id,r)){alert(PLEIN);return false}
 return true;
}

function sauvegarder(){
 const recettes={};
 try{for(const k of Object.keys(localStorage))if(k.startsWith("recette."))recettes[k.slice(8)]=lire(k)}catch{}
 if(!Object.keys(recettes).length){alert("Rien à sauvegarder : tu n'as encore rien modifié.");return}
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify({recettes,mes:mes()})],{type:"application/json"}));
 a.download="mes-recettes.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
async function restaurer(input){
 let d;try{d=JSON.parse(await input.files[0].text());if(!d.recettes)throw 0}catch{alert("Ce fichier n'est pas une sauvegarde de Ma cuisine.");return}
 if(!confirm("Restaurer ? Les recettes du fichier remplacent celles du même nom sur cet appareil."))return;
 const l=Object.values(d.recettes).map(nettoyer);
 if(!l.every(enregistrer))return;
 ecrire("mesRecettes",[...new Set([...mes(),...l.filter(r=>d.mes?.includes(r.id)).map(r=>r.id)])]);
 redessiner();alert(`${l.length} recette(s) restaurée(s).`);
}

// photo réduite avant d'être gardée sur l'appareil
async function reduire(fichier){
 const img=await createImageBitmap(fichier),k=Math.min(1,900/Math.max(img.width,img.height)),c=document.createElement("canvas");
 c.width=img.width*k;c.height=img.height*k;c.getContext("2d").drawImage(img,0,0,c.width,c.height);
 return c.toDataURL("image/jpeg",.7);
}
async function ajouterPhoto(input){
 const f=input.files[0];if(!f)return;
 let photo;try{photo=await reduire(f)}catch{alert("Cette image ne s'ouvre pas. Essaie avec une autre photo.");return}
 etat.originale="";garder(); // une photo va toujours dans ma version
 const r=structuredClone(maVersion(idRoute())),[quoi,id]=input.dataset.photo.split(".");
 (quoi=="couverture"?r:r.etapes.find(e=>e.id==id)).photo=photo;
 if(enregistrer(r))redessiner();
}

document.addEventListener("click",async ev=>{
 const b=ev.target.closest("button,[data-fin],[data-voir],[data-onglet]");if(!b)return;const d=b.dataset;
 if("onglet"in d){ev.preventDefault();history.replaceState(null,"",b.getAttribute("href"));ecran=location.hash;redessiner();return}
 if("voir"in d){const [rid,eid]=d.voir.split("/"),r=recette(rid);if(!r){delete minuteurs[d.voir];ecrire("minuteurs",minuteurs);return}etat=chargerEtat(r);etat.pas=Math.max(0,r.etapes.findIndex(e=>e.id==eid));ecrire("etat."+rid,etat);if(location.hash==b.getAttribute("href"))redessiner();return}
 if("fin"in d){etat.pas=0;garder();return}
 if(d.filtre){filtre=d.filtre;redessiner();return}
 if("sauver"in d){sauvegarder();return}
 if("version"in d){etat.originale=d.version;garder()}
 else if(d.n){etat.n=Math.max(1,Math.min(20,etat.n+ +d.n));garder()}
 else if(d.pas){etat.pas+=+d.pas;garder();render();tick();scrollTo(0,0);return}
 else if(d.vider){etat[d.vider]={};garder()}
 else if(d.go){
  try{audio??=new AudioContext;audio.resume()}catch{}
  const r=recette(idRoute()),e=r.etapes.find(x=>r.id+"/"+x.id==d.go);
  sonnes[d.go]=false;
  if(!e)return;
  if(minuteurs[d.go])delete minuteurs[d.go];else minuteurs[d.go]={fin:Date.now()+e.secondes*1000,titre:e.titre,recette:r.id};
  ecrire("minuteurs",minuteurs);
 }
 else if("nouvelle"in d){
  const id="m"+Date.now().toString(36);
  brouillon={id,nom:"",source:"",duree:"",categorie:"",vegetarien:false,portions:2,ingredients:[{id:"i1",nom:"",qte:1,unite:"",rayon:"Épicerie"}],preparation:[],etapes:[{id:"e1",titre:"",texte:""}]};
  location.hash=`#/r/${id}/modifier`;return;
 }
 else if(d.ajout){modifie=true;const id="x"+Date.now().toString(36);brouillon[d.ajout].push(d.ajout=="ingredients"?{id,nom:"",qte:1,unite:"",rayon:"Épicerie"}:{id,titre:"",texte:""})}
 else if(d.suppr||d.rendre){modifie=true;const [k,i]=(d.suppr||d.rendre).split(".");brouillon[k][i].retire=!!d.suppr}
 else if(d.monter){modifie=true;const [k,i]=d.monter.split("."),l=brouillon[k];[l[i-1],l[i]]=[l[+i],l[i-1]]}
 else if(d.inserer){modifie=true;const [k,i,id]=d.inserer.split("."),e=brouillon[k][i],x=brouillon.ingredients.find(y=>y.id==id);e.texte=(e.texte?e.texte.trimEnd()+" ":"")+`{${unique(brouillon.ingredients,x)?x.nom:id}}`}
 else if("enregistrer"in d){
  if(!brouillon.nom.trim()){alert("Donne un nom à la recette.");document.querySelector('[data-f="nom"]').focus();return}
  const r=traduire(structuredClone(brouillon));
  r.ingredients=r.ingredients.filter(x=>!x.retire&&x.nom.trim());
  for(const k of ["preparation","etapes"])r[k]=r[k].filter(x=>!x.retire&&(x.titre.trim()||x.texte.trim()||x.photo));
  if(!enregistrer(r))return;
  navigator.storage?.persist?.();etat=chargerEtat(r);etat.originale="";ecrire("etat."+r.id,etat);
  if(!officielle(r.id))ecrire("mesRecettes",[...new Set([...mes(),r.id])]);
  modifie=false;brouillon=null;location.hash="#/r/"+r.id;return;
 }
 else if("original"in d){
  const neuve=!officielle(brouillon.id),id=brouillon.id;
  if(!confirm(neuve?"Supprimer définitivement cette recette ?":"Effacer tes changements et tes photos, et revenir à la recette en ligne ?"))return;
  oublier("recette."+id);if(neuve)ecrire("mesRecettes",mes().filter(x=>x!=id));
  modifie=false;brouillon=null;location.hash=neuve?"#/":"#/r/"+id;return;
 }
 else if(d.proposer){
  if(!confirm("Envoyer cette recette (avec ses photos) à l'admin ? Si elle est validée, tout le monde la verra."))return;
  b.disabled=true;
  try{await proposer(recette(d.proposer));alert("Envoyée. Elle apparaîtra quand l'admin l'aura validée.")}catch{alert("L'envoi a échoué. Vérifie ta connexion et réessaie.");b.disabled=false}
  return;
 }
 else if(d.valider||d.refuser){
  if(d.refuser&&!confirm("Effacer définitivement cette recette du serveur ?"))return;
  b.disabled=true;
  try{await(d.valider?valider(d.valider):retirer(d.refuser));await actualiser();admin()}catch{alert("L'action a échoué. Reconnecte-toi et réessaie.");b.disabled=false}
  return;
 }
 else return;
 redessiner();
});
document.addEventListener("submit",async ev=>{
 ev.preventDefault();const f=ev.target;if(f.id!="connexion")return;
 try{await connexion(f.email.value,f.mdp.value);admin()}catch{$("erreur").textContent="Adresse ou mot de passe incorrect."}
});
document.addEventListener("input",ev=>{
 const t=ev.target;
 if(t.id=="cherche"){recherche=t.value;return liste()}
 const f=t.dataset.f;if(!f)return;
 modifie=true;
 const chemin=f.split("."),cle=chemin.pop(),o=chemin.reduce((a,k)=>a[k],brouillon),v=t.type=="checkbox"?t.checked:t.value,n=Math.max(0,parseFloat(String(v).replace(",","."))||0);
 if(cle=="minutes")o.secondes=Math.round(n*60);
 else o[cle]=cle=="qte"?n:cle=="portions"?Math.max(1,Math.round(n)):cle=="rayon"?v||null:v;
});
document.addEventListener("change",ev=>{
 const t=ev.target,d=t.dataset;
 if(d.photo)ajouterPhoto(t);
 else if("restaurer"in d)restaurer(t);
 else if(d.f?.startsWith("ingredients."))document.querySelectorAll("[data-puces]").forEach(e=>e.innerHTML=puces(...e.dataset.puces.split(".")));
 else if(d.g){etat[d.g][d.k]=t.checked;garder();redessiner()}
});
let dernier=location.hash;
addEventListener("hashchange",()=>{
 // ne pas perdre une saisie avec le bouton retour
 if(modifie&&dernier.endsWith("/modifier")&&!confirm("Quitter sans enregistrer ?")){history.pushState(null,"",dernier);return}
 dernier=location.hash;render();tick();
});
addEventListener("beforeunload",e=>{if(modifie)e.preventDefault()});
document.addEventListener("visibilitychange",veille);
document.addEventListener("click",veille); // certains téléphones exigent un premier toucher
veille();
setInterval(tick,500);render();tick();

async function actualiser(){
 if(!SERVEUR)return;
 const s=session;session=null; // lecture publique
 try{partagees=(await validees()).map(p=>p.recette);ecrire("partagees",partagees)}catch{}
 session=s;
}
actualiser().then(()=>{if(!brouillon&&location.hash!="#/admin")redessiner()});
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
