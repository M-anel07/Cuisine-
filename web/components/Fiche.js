"use client";
import Link from "next/link";
import {useState} from "react";
import {RAYONS,ecrire,lire,quantite,texte} from "@/lib/outils";
import {box,icons} from "@/lib/dessins";
import {supabase} from "@/lib/supabase";
import {Visuel,BoutonPhoto,Retour,Suite,Crayon} from "./ui";
import {usePret} from "./usePret";
import {maVersion,etatDe,etiquette,enregistrer} from "./local";
import {Alertes} from "./Minuteurs";

function Courses({r,etat,changer}){
 const lignes={};
 r.ingredients.filter(i=>i.rayon).forEach(i=>{const k=i.nom+"|"+i.unite;lignes[k]?lignes[k].qte+=i.qte:lignes[k]={...i,cle:k}});
 const tout=Object.values(lignes),pris=tout.filter(i=>etat.have[i.cle]);
 const manque=tout.filter(i=>i.rayon!="Facultatif"&&!etat.have[i.cle]).length;
 const ligne=i=><label className="ligne" key={i.cle}><input type="checkbox" checked={!!etat.have[i.cle]} onChange={e=>changer({have:{...etat.have,[i.cle]:e.target.checked}})}/>
  {Object.hasOwn(icons,i.dessin??"")&&<span dangerouslySetInnerHTML={{__html:box(icons[i.dessin])}}/>}
  <span className="txt">{i.nom}</span><b>{quantite(r,i,etat.n)}</b><a className="info" target="_blank" rel="noopener" aria-label={`Voir des photos : ${i.nom}`} href={`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(i.nom)}`}><span>i</span></a></label>;
 return <>
  <p><b>{manque?`Encore ${manque} à acheter`:"Tu as tout"}</b></p><p className="gris">Coche ce que tu as déjà. « i » montre des photos.</p>
  {[...new Set([...RAYONS,...tout.map(i=>i.rayon)])].map(t=>{const l=tout.filter(i=>i.rayon==t&&!etat.have[i.cle]);return l.length?<section key={t}><h2>{t}</h2>{l.map(ligne)}</section>:null})}
  {!!pris.length&&<section><h2>Déjà pris</h2>{pris.map(ligne)}<p><button onClick={()=>changer({have:{}})}>Tout décocher</button></p></section>}
 </>;
}

export default function Fiche({id,officielle}){
 const [pret,rafraichir]=usePret();
 const [onglet,setOnglet]=useState("courses");
 const mienne=pret?maVersion(id,officielle):officielle;
 if(!mienne)return <div className="page">{pret&&<><p>Cette recette n'existe pas (ou plus).</p><Link className="btn" href="/">Voir les recettes</Link></>}</div>;
 const etat=pret?etatDe(mienne):{n:mienne.portions,pas:0,have:{},prep:{}};
 const r=etat.originale&&officielle?officielle:mienne,marque=pret?etiquette(id):"";
 const changer=c=>{ecrire("etat."+id,{...etat,...c});rafraichir()};
 const photo=p=>{if(enregistrer({...mienne,photo:p})){changer({originale:false})}};

 return <>
  <div className="affiche"><Visuel e={r} alt={r.nom}/>
   <div className="sur haut"><Link className="btn" href="/"><Retour/>Recettes</Link><Link className="btn" href={`/recette/${id}/modifier`}><Crayon/>Modifier</Link></div>
   <div className="sur bas"><BoutonPhoto libelle={r.photo?"Changer la photo":"Ma photo"} onPhoto={photo}/></div></div>
  <div className="page">
   <div className="titre"><h1>{r.nom}</h1><p className="gris">{[r.duree,r.source,r.auteur&&"par "+r.auteur].filter(Boolean).join(" · ")}{marque&&<> <span className="badge">{marque}</span></>}</p></div>
   {officielle&&pret&&lire("recette."+id,null)&&<div className="choix" role="group" aria-label="Version de la recette">{[[false,"Ma version"],[true,"Originale"]].map(([v,t])=><button key={t} aria-pressed={v==!!etat.originale} onClick={()=>changer({originale:v})}>{t}</button>)}</div>}
   <div className="personnes"><span>Pour combien ?</span><button className="rond" aria-label="Une personne de moins" onClick={()=>changer({n:Math.max(1,etat.n-1)})}>−</button><b>{etat.n}</b><button className="rond" aria-label="Une personne de plus" onClick={()=>changer({n:Math.min(20,etat.n+1)})}>+</button></div>
   <Alertes/>
   <div className="onglets">{[["courses","Ingrédients"],["preparation","Préparer"]].map(([k,t])=><button key={k} aria-pressed={k==onglet} onClick={()=>setOnglet(k)}>{t}</button>)}</div>
   {onglet=="courses"?<Courses r={r} etat={etat} changer={changer}/>
    :r.preparation.length?r.preparation.map((e,i)=><div className="bloc" key={e.id}>{(e.photo||e.dessin)&&<Visuel e={e} alt={e.titre}/>}<div><h2>{i+1}. {e.titre}</h2><p>{texte(r,e.texte,etat.n)}</p><label className="ligne"><input type="checkbox" checked={!!etat.prep[e.id]} onChange={ev=>changer({prep:{...etat.prep,[e.id]:ev.target.checked}})}/><span className="txt">C'est fait</span></label></div></div>)
    :<p className="gris">Rien à préparer à l'avance.</p>}
   {supabase&&marque&&!etat.originale&&<p><Link className="btn" href={`/compte?proposer=${id}`}>Proposer à tout le monde</Link></p>}
  </div>
  <div className="pied"><Link className="btn fort" href={`/recette/${id}/cuisine`}>{etat.pas?"Reprendre la recette":"Cuisiner"}<Suite/></Link></div>
 </>;
}
