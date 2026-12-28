"use client";
import Link from "next/link";
import {createContext,useContext,useEffect,useRef,useState} from "react";
import {lire,ecrire,fmt} from "@/lib/outils";

const Contexte=createContext();
export const useMinuteurs=()=>useContext(Contexte);
export const reste=m=>Math.max(0,Math.ceil((m.fin-Date.now())/1000));

// Minuteurs partagés par tous les écrans, et écran allumé tant que l'appli est affichée.
export default function Minuteurs({children}){
 const [liste,setListe]=useState({}),[,setTic]=useState(0);
 const audio=useRef(),sonnes=useRef({});
 useEffect(()=>{
  setListe(lire("minuteurs",{}));
  let verrou,enCours;
  const veille=async()=>{
   if(document.hidden||enCours||verrou&&!verrou.released)return;
   enCours=true;try{verrou=await navigator.wakeLock?.request("screen")}catch{}enCours=false;
  };
  veille();document.addEventListener("visibilitychange",veille);document.addEventListener("click",veille);
  if("serviceWorker"in navigator&&process.env.NODE_ENV=="production")navigator.serviceWorker.register("/sw.js").catch(()=>{});
  return()=>{document.removeEventListener("visibilitychange",veille);document.removeEventListener("click",veille);verrou?.release()};
 },[]);
 useEffect(()=>{
  const t=setInterval(()=>{
   setTic(x=>x+1);
   for(const [k,m] of Object.entries(liste))if(!reste(m)&&!sonnes.current[k]){
    sonnes.current[k]=true;navigator.vibrate?.([300,150,300]);
    const a=audio.current;
    if(a)[0,.4,.8].forEach(d=>{const o=a.createOscillator();o.connect(a.destination);o.frequency.value=880;o.start(a.currentTime+d);o.stop(a.currentTime+d+.25)});
   }
  },500);
  return()=>clearInterval(t);
 },[liste]);
 const basculer=(cle,m)=>{
  try{audio.current??=new AudioContext;audio.current.resume()}catch{}
  sonnes.current[cle]=false;
  const l={...liste};
  if(l[cle])delete l[cle];else l[cle]=m;
  setListe(l);ecrire("minuteurs",l);
 };
 return <Contexte.Provider value={{liste,basculer}}>{children}</Contexte.Provider>;
}

export function Alertes({ici}){
 const {liste}=useMinuteurs();
 return Object.entries(liste).filter(([k])=>k!=ici).map(([k,m])=><Link key={k} className="alerte" href={`/recette/${m.recette}/cuisine?etape=${m.etape}`}><span>{m.titre}</span><b>{reste(m)?fmt(reste(m)):"Terminé"}</b></Link>);
}
