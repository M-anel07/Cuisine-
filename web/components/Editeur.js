"use client";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useEffect,useState} from "react";
import {CATEGORIES,RAYONS,num,lire,ecrire,oublier} from "@/lib/outils";
import {Retour,Plus} from "./ui";
import {mes,maVersion,etatDe,enregistrer} from "./local";

// L'éditeur montre {Lait} ; la recette enregistre {identifiant}, qui survit à un renommage.
const unique=(l,x)=>l.filter(y=>y.nom==x.nom).length==1&&!/[{}]/.test(x.nom);
function traduire(r,versNom){
 const l=r.ingredients.filter(x=>!x.retire&&x.nom&&unique(r.ingredients,x));
 for(const k of ["preparation","etapes"])r[k].forEach(e=>l.forEach(x=>e.texte=e.texte.replaceAll(`{${versNom?x.id:x.nom}}`,`{${versNom?x.nom:x.id}}`)));
 return r;
}
const nouvelle=id=>({id,nom:"",source:"",duree:"",categorie:"",vegetarien:false,portions:2,ingredients:[{id:"i1",nom:"",qte:1,unite:"",rayon:"Épicerie"}],preparation:[],etapes:[{id:"e1",titre:"",texte:""}]});
const nombre=v=>Math.max(0,parseFloat(String(v).replace(",","."))||0);
// champs numériques gardés tels que tapés, convertis à l'enregistrement
const enTexte=r=>({...r,portions:String(r.portions),ingredients:r.ingredients.map(i=>({...i,qte:num(i.qte)})),etapes:r.etapes.map(e=>({...e,minutes:e.secondes?num(e.secondes/60):""}))});

export default function Editeur({id,officielle}){
 const router=useRouter();
 const [d,setD]=useState(null),[modifie,setModifie]=useState(false);
 // la saisie est gardée en brouillon : un retour en arrière ne la perd pas
 useEffect(()=>{
  const b=lire("brouillon."+id,null);
  setD(b??traduire(enTexte(structuredClone(maVersion(id,officielle)??nouvelle(id))),true));
  setModifie(!!b);
 },[id]);
 if(!d)return null;
 const existe=!!lire("recette."+id,null),neuve=!officielle;
 const changer=f=>{const c=structuredClone(d);f(c);setD(c);setModifie(true);ecrire("brouillon."+id,c)};
 const quitter=vers=>{oublier("brouillon."+id);router.push(vers)};

 const champ=(label,valeur,poser,props)=><label className="champ">{label}<input value={valeur??""} onChange={e=>changer(c=>poser(c,e.target.value))} {...props}/></label>;
 const retire=(x,k,i,defaut)=><div className="retire" key={x.id}><s>{x.nom||x.titre||defaut}</s><button className="fort" onClick={()=>changer(c=>c[k][i].retire=false)}>Récupérer</button></div>;
 const etapes=(k,titre)=><><h2>{titre}</h2>{d[k].map((e,i)=>e.retire?retire(e,k,i,"Étape sans titre"):<div className="fiche" key={e.id}>
  {champ(`Étape ${i+1}`,e.titre,(c,v)=>c[k][i].titre=v,{placeholder:"Ex : Couper les oignons"})}
  <label className="champ">Explication<textarea value={e.texte} onChange={ev=>changer(c=>c[k][i].texte=ev.target.value)}/></label>
  {d.ingredients.some(x=>!x.retire&&x.nom)&&<div className="rang"><span className="gris">Insérer la quantité de :</span>{d.ingredients.filter(x=>!x.retire&&x.nom).map(x=><button className="puce" key={x.id} onClick={()=>changer(c=>{const t=c[k][i];t.texte=(t.texte?t.texte.trimEnd()+" ":"")+`{${unique(c.ingredients,x)?x.nom:x.id}}`})}>{x.nom}</button>)}</div>}
  {k=="etapes"&&champ("Minuteur en minutes (vide = aucun)",e.minutes,(c,v)=>c[k][i].minutes=v,{inputMode:"decimal"})}
  <div className="rang">{!!i&&<button onClick={()=>changer(c=>{[c[k][i-1],c[k][i]]=[c[k][i],c[k][i-1]]})}>Monter</button>}<button onClick={()=>changer(c=>c[k][i].retire=true)}>Supprimer</button></div>
 </div>)}<p><button onClick={()=>changer(c=>c[k].push({id:"x"+Date.now().toString(36),titre:"",texte:""}))}><Plus/>Ajouter une étape</button></p></>;

 function valider(){
  if(!d.nom.trim()){alert("Donne un nom à la recette.");return}
  const r=traduire(structuredClone(d));
  r.portions=Math.min(20,Math.max(1,Math.round(nombre(r.portions))||2));
  r.ingredients=r.ingredients.filter(x=>!x.retire&&x.nom.trim()).map(x=>({...x,qte:nombre(x.qte)}));
  for(const k of ["preparation","etapes"])r[k]=r[k].filter(x=>!x.retire&&(x.titre.trim()||x.texte.trim()||x.photo)).map(({minutes,...e})=>k=="etapes"?{...e,secondes:Math.round(nombre(minutes)*60)}:e);
  delete r.auteur;
  if(!enregistrer(r))return;
  ecrire("etat."+id,{...etatDe(r),originale:false});
  if(neuve)ecrire("mesRecettes",[...new Set([...mes(),id])]);
  quitter(`/recette/${id}`);
 }
 function effacer(){
  if(!confirm(neuve?"Supprimer définitivement cette recette ?":"Effacer tes changements et tes photos, et revenir à la recette en ligne ?"))return;
  oublier("recette."+id);if(neuve)ecrire("mesRecettes",mes().filter(x=>x!=id));
  quitter(neuve?"/":`/recette/${id}`);
 }

 return <>
  <div className="page">
   <div className="entete"><button className="rond" aria-label="Annuler" onClick={()=>{if(!modifie||confirm("Quitter sans enregistrer ?"))quitter(neuve&&!existe?"/":`/recette/${id}`)}}><Retour/></button><h1>{neuve?"Ma recette":"Modifier chez toi"}</h1></div>
   <p className="gris">{neuve?"Elle reste sur ton appareil.":"Tes changements restent sur ton appareil. La recette en ligne ne bouge pas."}</p>
   {champ("Nom de la recette",d.nom,(c,v)=>c.nom=v,{placeholder:"Ex : Crêpes"})}
   {champ("Durée",d.duree,(c,v)=>c.duree=v,{placeholder:"Ex : 20 min"})}
   {champ("Les quantités sont pour combien de personnes ?",d.portions,(c,v)=>c.portions=v,{inputMode:"numeric"})}
   <label className="champ">Type de plat<select value={d.categorie??""} onChange={e=>changer(c=>c.categorie=e.target.value)}><option value="">Non précisé</option>{CATEGORIES.map(x=><option key={x}>{x}</option>)}</select></label>
   <label className="ligne"><input type="checkbox" checked={!!d.vegetarien} onChange={e=>changer(c=>c.vegetarien=e.target.checked)}/><span>Végétarien</span></label>
   <h2>Ingrédients</h2>
   {d.ingredients.map((x,i)=>x.retire?retire(x,"ingredients",i,"Ingrédient sans nom"):<div className="fiche" key={x.id}>
    {champ("Ingrédient",x.nom,(c,v)=>c.ingredients[i].nom=v,{placeholder:"Ex : Farine"})}
    <div className="rang"><input className="court" value={x.qte} inputMode="decimal" aria-label="Quantité" onChange={e=>changer(c=>c.ingredients[i].qte=e.target.value)}/><input value={x.unite} placeholder="g, ml, gousse…" aria-label="Unité" onChange={e=>changer(c=>c.ingredients[i].unite=e.target.value)}/></div>
    <div className="rang"><select value={x.rayon??""} aria-label="Rayon" onChange={e=>changer(c=>c.ingredients[i].rayon=e.target.value||null)}><option value="">Pas dans les courses</option>{RAYONS.map(t=><option key={t}>{t}</option>)}</select><button onClick={()=>changer(c=>c.ingredients[i].retire=true)}>Supprimer</button></div>
   </div>)}
   <p><button onClick={()=>changer(c=>c.ingredients.push({id:"x"+Date.now().toString(36),nom:"",qte:"1",unite:"",rayon:"Épicerie"}))}><Plus/>Ajouter un ingrédient</button></p>
   {etapes("preparation","À préparer avant")}
   {etapes("etapes","Étapes de cuisson")}
   {existe&&<p><button onClick={effacer}>{neuve?"Supprimer cette recette":"Revenir à la recette en ligne"}</button></p>}
  </div>
  <div className="pied"><button className="fort" onClick={valider}>Enregistrer</button></div>
 </>;
}
