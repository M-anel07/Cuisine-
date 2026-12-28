"use client";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useState} from "react";
import {CATEGORIES,lire,ecrire,minutes,simple,nettoyer} from "@/lib/outils";
import {supabase} from "@/lib/supabase";
import {Visuel,Plus} from "./ui";
import {usePret} from "./usePret";
import {mes,maVersion,etiquette,enregistrer} from "./local";
import {Alertes} from "./Minuteurs";

const FILTRES={"Tout":()=>true,"30 min max":r=>minutes(r.duree)<=30,...Object.fromEntries(CATEGORIES.map(c=>[c,r=>r.categorie==c])),"Végétarien":r=>r.vegetarien,"Les miennes":(r,e)=>!!e};

export default function Accueil({officielles}){
 const router=useRouter();
 const [pret,rafraichir]=usePret();
 const [filtre,setFiltre]=useState("Tout"),[q,setQ]=useState("");
 const toutes=pret?[...new Set([...officielles.map(r=>r.id),...mes()])].map(id=>maVersion(id,officielles.find(r=>r.id==id))).filter(Boolean):officielles;
 const liste=toutes.map(r=>[r,pret?etiquette(r.id):""]).filter(([r,e])=>FILTRES[filtre](r,e)&&simple([r.nom,...r.ingredients.map(i=>i.nom)].join(" ")).includes(simple(q.trim())));

 function sauvegarder(){
  const recettes={};
  try{for(const k of Object.keys(localStorage))if(k.startsWith("recette."))recettes[k.slice(8)]=lire(k)}catch{}
  if(!Object.keys(recettes).length){alert("Rien à sauvegarder : tu n'as encore rien modifié.");return}
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify({recettes,mes:mes()})],{type:"application/json"}));
  a.download="mes-recettes.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 }
 async function restaurer(ev){
  let d;try{d=JSON.parse(await ev.target.files[0].text());if(!d.recettes)throw 0}catch{alert("Ce fichier n'est pas une sauvegarde de Ma cuisine.");return}
  ev.target.value="";
  if(!confirm("Restaurer ? Les recettes du fichier remplacent celles du même nom sur cet appareil."))return;
  const l=Object.values(d.recettes).map(nettoyer);
  if(!l.every(enregistrer))return;
  ecrire("mesRecettes",[...new Set([...mes(),...l.filter(r=>d.mes?.includes(r.id)).map(r=>r.id)])]);
  rafraichir();alert(`${l.length} recette(s) restaurée(s).`);
 }

 return <>
  <header className="tete"><h1>Ma cuisine</h1><p>Qu'est-ce qu'on mange ?</p><input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Un plat, un ingrédient…" aria-label="Chercher une recette"/></header>
  <div className="page">
   <Alertes/>
   <div className="filtres" role="group" aria-label="Filtrer les recettes">{Object.keys(FILTRES).map(f=><button key={f} aria-pressed={f==filtre} onClick={()=>setFiltre(f)}>{f}</button>)}</div>
   <div className="grille">{liste.map(([r,e])=><Link key={r.id} className="tuile" href={`/recette/${r.id}`}><Visuel e={r}/><div><b>{r.nom}</b><span className="gris">{r.duree}</span>{e&&<> <span className="badge">{e}</span></>}{r.auteur&&<span className="gris"> · {r.auteur}</span>}</div></Link>)}</div>
   {!liste.length&&<p className="gris">{q?`Aucune recette avec « ${q} » ici. Essaie un autre mot ou le filtre « Tout ».`:"Aucune recette dans ce filtre pour l'instant."}</p>}
   <h2>Mes changements</h2><p className="gris">Ils sont gardés sur cet appareil. Fais une copie avant de changer de téléphone.</p>
   <p className="rang"><button onClick={sauvegarder}>Sauvegarder</button><label className="btn">Restaurer<input className="cache" type="file" accept=".json,application/json" onChange={restaurer}/></label></p>
   <p className="rang">{supabase&&<Link className="btn" href="/compte">Mon compte</Link>}<Link className="gris" href="/confidentialite">Confidentialité</Link></p>
  </div>
  <div className="pied"><button className="fort" onClick={()=>router.push(`/recette/m${Date.now().toString(36)}/modifier`)}><Plus/>Ajouter une recette</button></div>
 </>;
}
