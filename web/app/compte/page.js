"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {supabase} from "@/lib/supabase";
import {RECETTES} from "@/lib/recettes";
import {lire,nettoyer} from "@/lib/outils";
import {Retour} from "@/components/ui";
import {useSession,connexion} from "@/components/useSession";

const STATUTS={attente:"En attente de validation",validee:"En ligne"};

export default function Compte(){
 const session=useSession();
 const [profil,setProfil]=useState(),[mesEnvois,setEnvois]=useState([]),[message,setMessage]=useState(""),[aProposer,setAProposer]=useState(null),[admin,setAdmin]=useState(false),[occupe,setOccupe]=useState(false);
 const uid=session?.user.id;

 async function charger(){
  const [p,r,a]=await Promise.all([
   supabase.from("profils").select("pseudo").eq("id",uid).maybeSingle(),
   supabase.from("recettes").select("id,statut,recette").eq("auteur",uid).order("cree_le",{ascending:false}),
   supabase.from("admins").select("id").eq("id",uid)]);
  if(p.error){setMessage("Impossible de charger ton compte. Vérifie ta connexion et recharge la page.");return}
  setProfil(p.data);setEnvois(r.data??[]);setAdmin(!!a.data?.length);
 }
 useEffect(()=>{if(uid)charger()},[uid]);
 useEffect(()=>{
  const id=new URLSearchParams(location.search).get("proposer");
  if(id)setAProposer(lire("recette."+id,null)??RECETTES.find(r=>r.id==id)??null);
 },[]);

 async function creer(ev){
  ev.preventDefault();const f=ev.target;
  const {error}=await supabase.from("profils").insert({id:uid,pseudo:f.pseudo.value.trim(),majeur:f.majeur.checked});
  if(error){setMessage(error.code=="23505"?"Ce nom est déjà pris, choisis-en un autre.":"Ce nom n'est pas accepté : 3 à 20 lettres, chiffres, - ou _.");return}
  setMessage("");charger();
 }
 async function envoyer(){
  setOccupe(true);
  const {error}=await supabase.from("recettes").insert({recette:nettoyer(aProposer)});
  setOccupe(false);
  if(error){setMessage("L'envoi a échoué. Tu as peut-être déjà 5 recettes en attente : patiente, puis réessaie.");return}
  setAProposer(null);history.replaceState(null,"","/compte");setMessage("Envoyée. Elle apparaîtra quand elle sera validée.");charger();
 }
 async function retirer(id){
  if(!confirm("Retirer cette recette du site ?"))return;
  const {error}=await supabase.from("recettes").delete().eq("id",id);
  if(error)setMessage("La suppression a échoué.");else charger();
 }
 async function supprimerCompte(){
  if(!confirm("Supprimer définitivement ton compte et toutes tes recettes publiées ?"))return;
  const {error}=await supabase.rpc("supprimer_mon_compte");
  if(error){setMessage("La suppression a échoué. Réessaie.");return}
  await supabase.auth.signOut();setProfil(undefined);setMessage("Compte supprimé.");
 }

 let contenu;
 if(!supabase)contenu=<p>Les comptes ne sont pas encore activés.</p>;
 else if(session===undefined)contenu=<p className="gris">Un instant…</p>;
 else if(!session)contenu=<><p>Un compte sert seulement à publier tes recettes. Pas besoin de compte pour lire et cuisiner.</p><p><button className="fort" onClick={connexion}>Se connecter avec Google</button></p></>;
 else if(profil===undefined)contenu=<p className="gris">Un instant…</p>;
 else if(!profil)contenu=<form onSubmit={creer}>
   <label className="champ">Nom d'utilisateur (visible par tous)<input name="pseudo" required minLength={3} maxLength={20} pattern="[A-Za-z0-9_\-]+" autoComplete="nickname"/></label>
   <label className="ligne"><input type="checkbox" name="majeur" required/><span>J'ai 18 ans ou plus</span></label>
   <p><button className="fort">Créer mon compte</button></p>
  </form>;
 else contenu=<>
   <p>Connecté en tant que <b>{profil.pseudo}</b></p>
   {aProposer&&<div className="bloc"><div><h2>{aProposer.nom}</h2><p>Elle sera vérifiée avant d'être visible, avec tes photos et ton nom d'utilisateur.</p><p className="rang"><button className="fort" disabled={occupe} onClick={envoyer}>Envoyer pour validation</button></p></div></div>}
   <h2>Mes envois</h2>
   {mesEnvois.length?mesEnvois.map(x=><div className="ligne" key={x.id}><span className="txt">{x.recette.nom}<br/><span className="gris">{STATUTS[x.statut]}</span></span><button onClick={()=>retirer(x.id)}>Retirer</button></div>):<p className="gris">Aucun. Ouvre une de tes recettes et touche « Proposer à tout le monde ».</p>}
   <p className="rang">{admin&&<Link className="btn fort" href="/admin">Valider les recettes</Link>}<button onClick={()=>supabase.auth.signOut()}>Se déconnecter</button></p>
   <p><button onClick={supprimerCompte}>Supprimer mon compte</button></p>
  </>;

 return <div className="page"><div className="entete"><Link className="btn rond" href="/" aria-label="Retour"><Retour/></Link><h1>Mon compte</h1></div>{contenu}<p role="status">{message}</p></div>;
}
