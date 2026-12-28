"use client";
import Link from "next/link";
import {useSearchParams} from "next/navigation";
import {useEffect} from "react";
import {ecrire,fmt,texte} from "@/lib/outils";
import {Visuel,BoutonPhoto,Retour,Suite} from "./ui";
import {usePret} from "./usePret";
import {maVersion,etatDe,enregistrer} from "./local";
import {Alertes,useMinuteurs,reste} from "./Minuteurs";

export default function Cuisine({id,officielle}){
 const [pret,rafraichir]=usePret();
 const {liste,basculer}=useMinuteurs();
 const recherche=useSearchParams();
 const mienne=pret?maVersion(id,officielle):officielle;
 const etat=mienne&&(pret?etatDe(mienne):{n:mienne.portions,pas:0});
 const r=etat?.originale&&officielle?officielle:mienne;
 const changer=c=>{ecrire("etat."+id,{...etatDe(mienne),...c});rafraichir()};

 // un minuteur touché depuis un autre écran ramène à son étape
 useEffect(()=>{
  const voulue=recherche.get("etape"),i=r?.etapes.findIndex(e=>e.id==voulue);
  if(pret&&i>=0){changer({pas:i});history.replaceState(null,"",location.pathname)}
 },[pret,recherche]);

 if(!r)return <div className="page">{pret&&<Link className="btn" href="/">Voir les recettes</Link>}</div>;
 const n=r.etapes.length,p=Math.max(0,Math.min(etat.pas,n-1)),e=r.etapes[p],cle=e&&id+"/"+e.id,m=liste[cle];
 const aller=d=>{changer({pas:p+d});scrollTo(0,0)};
 return <>
  <header className="barre"><Link className="btn rond" href={`/recette/${id}`} aria-label="Quitter la recette"><Retour/></Link>
   <div><span>{n?`Étape ${p+1} sur ${n}`:r.nom}</span>{!!n&&<div className="avance"><i style={{transform:`scaleX(${(p+1)/n})`}}/></div>}</div></header>
  {!e?<div className="page"><p>Cette recette n'a pas encore d'étapes. Touche « Modifier » sur la fiche pour en ajouter.</p></div>:<>
  <div className="page"><Alertes ici={cle}/><article className="etape">
   <div className="affiche"><Visuel e={e} alt={e.titre}/><div className="sur bas"><BoutonPhoto libelle={e.photo?"Changer":"Ma photo"} onPhoto={photo=>{
     if(enregistrer({...mienne,etapes:mienne.etapes.map(x=>x.id==e.id?{...x,photo}:x)}))changer({originale:false});
   }}/></div></div>
   <div><h2>{e.titre}</h2><p>{texte(r,e.texte,etat.n)}</p>
    {!!e.secondes&&<div className={"minuteur"+(m&&!reste(m)?" fini":"")}><span className="time">{m?(reste(m)?fmt(reste(m)):"Terminé"):fmt(e.secondes)}</span>
     <button className="fort" onClick={()=>basculer(cle,{fin:Date.now()+e.secondes*1000,titre:e.titre,recette:id,etape:e.id})}>{m?"Arrêter":"Démarrer"}</button></div>}</div>
  </article></div>
  <div className="pied"><button disabled={!p} onClick={()=>aller(-1)}><Retour/>Avant</button>
   {p<n-1?<button className="fort" onClick={()=>aller(1)}>Suivant<Suite/></button>:<Link className="btn fort" href="/" onClick={()=>changer({pas:0})}>C'est prêt !</Link>}</div>
  </>}
 </>;
}
