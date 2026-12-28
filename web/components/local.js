"use client";
import {lire,ecrire,rattacher} from "@/lib/outils";

export const mes=()=>lire("mesRecettes",[]);
export const maVersion=(id,officielle)=>{const l=lire("recette."+id,null);return l?rattacher(l):officielle};
export const etatDe=r=>({n:r.portions,pas:0,have:{},prep:{},...lire("etat."+r.id,{})});
export const etiquette=id=>mes().includes(id)?"Ma recette":lire("recette."+id,null)?"Modifiée chez toi":"";
export function enregistrer(r){
 const {couverture,...sansDessin}=r;
 if(!ecrire("recette."+r.id,sansDessin)){alert("Impossible d'enregistrer : la mémoire du navigateur est pleine. Supprime des photos.");return false}
 navigator.storage?.persist?.();
 return true;
}
