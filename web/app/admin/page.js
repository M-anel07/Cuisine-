"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {supabase} from "@/lib/supabase";
import {RECETTES} from "@/lib/recettes";
import {nettoyer,num} from "@/lib/outils";
import {Retour,Visuel} from "@/components/ui";
import {useSession} from "@/components/useSession";

// Les droits sont vérifiés par la base (RLS) : un non-admin ne voit et ne change rien ici.
export default function Admin(){
 const uid=useSession()?.user.id;
 const [liste,setListe]=useState(),[message,setMessage]=useState("");
 async function charger(){
  const a=await supabase.from("admins").select("id").eq("id",uid);
  if(!a.data?.length){setListe(null);return}
  const {data,error}=await supabase.from("recettes").select("id,statut,recette,profils(pseudo)").order("cree_le",{ascending:false});
  if(error)setMessage("Impossible de charger les recettes.");else setListe(data);
 }
 useEffect(()=>{if(uid)charger()},[uid]);

 async function agir(requete){
  const {error}=await requete;
  if(error)setMessage("L'action a échoué. Reconnecte-toi et réessaie.");else{setMessage("");charger()}
 }
 const bloc=p=>{const r=nettoyer(p.recette),o=RECETTES.find(x=>x.id==r.id);return <div className="bloc" key={p.id}>{r.photo&&<Visuel e={r}/>}<div>
  <h2>{r.nom}</h2><p className="gris">par {p.profils?.pseudo}</p>{o&&<p><b>Remplace « {o.nom} »</b></p>}
  <details><summary>Tout lire</summary><ul>{r.ingredients.map(i=><li key={i.id}>{i.nom} : {num(i.qte)} {i.unite}</li>)}</ul>{[...r.preparation,...r.etapes].map((e,i)=><div key={i}><p><b>{e.titre}</b><br/>{e.texte}</p>{e.photo&&<Visuel e={e}/>}</div>)}</details>
  <p className="rang">{p.statut=="attente"&&<button className="fort" onClick={()=>agir(supabase.from("recettes").update({statut:"validee"}).eq("id",p.id))}>Valider</button>}
   <button onClick={()=>{if(confirm("Effacer définitivement cette recette ?"))agir(supabase.from("recettes").delete().eq("id",p.id))}}>{p.statut=="attente"?"Refuser":"Retirer du site"}</button></p></div></div>};
 const de=s=>{const l=liste.filter(p=>p.statut==s);return l.length?l.map(bloc):<p className="gris">Rien ici.</p>};

 return <div className="page"><div className="entete"><Link className="btn rond" href="/compte" aria-label="Retour"><Retour/></Link><h1>Valider les recettes</h1></div>
  {!uid?<p><Link href="/compte">Connecte-toi d'abord.</Link></p>:liste===null?<p>Cette page est réservée à l'admin.</p>:liste&&<><h2>À vérifier</h2>{de("attente")}<h2>En ligne</h2>{de("validee")}</>}
  <p role="status">{message}</p></div>;
}
