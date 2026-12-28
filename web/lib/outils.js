import {RECETTES} from "./recettes";

export const CATEGORIES=["Entrée","Plat","Dessert","Petit-déj"];
export const RAYONS=["Frais","Légumes","Rayon asiatique","Épicerie","Facultatif"];
export const num=n=>n.toLocaleString("fr",{maximumFractionDigits:2,useGrouping:false});
export const lire=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
export const ecrire=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
export const oublier=k=>{try{localStorage.removeItem(k)}catch{}};

export function quantite(r,i,n){
 const entier=/^(gousse|pincée|tranche|feuille|sachet|verre)$/.test(i.unite);
 let q=i.qte*n/r.portions;
 if(!i.unite||entier)q=Math.ceil(q); // on n'achète pas un demi-œuf
 const u=q>=2&&entier?i.unite+"s":i.unite;
 return `${num(q)} ${u}`.trim();
}
export const texte=(r,t,n)=>t.replace(/\{([\w-]+)\}/g,(m,id)=>{const i=r.ingredients.find(x=>x.id==id);return i?quantite(r,i,n):m});
export const fmt=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
export const minutes=d=>{const h=/(\d+)\s*h\s*(\d*)/.exec(d);return h?h[1]*60+ +h[2]:parseInt(d)||Infinity};
export const simple=t=>t.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/œ/g,"oe");

export const photoValide=p=>typeof p=="string"&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p)?p:undefined;
// Une recette venue d'ailleurs ne garde que des champs connus : jamais de dessin (HTML) d'un inconnu.
export function nettoyer(r){
 const t=(v,n=2000)=>String(v??"").slice(0,n),id=v=>/^[\w-]{1,40}$/.test(v)?v:"x"+Math.random().toString(36).slice(2,8);
 const liste=v=>Array.isArray(v)?v.slice(0,80):[];
 const etape=e=>({id:id(e?.id),titre:t(e?.titre,120),texte:t(e?.texte),secondes:Math.max(0,+e?.secondes||0),photo:photoValide(e?.photo)});
 return {id:id(r?.id),nom:t(r?.nom,120),source:t(r?.source,200),duree:t(r?.duree,40),categorie:t(r?.categorie,30),vegetarien:r?.vegetarien===true,auteur:r?.auteur?t(r.auteur,30):undefined,portions:Math.min(20,Math.max(1,+r?.portions||2)),photo:photoValide(r?.photo),
  ingredients:liste(r?.ingredients).map(i=>({id:id(i?.id),nom:t(i?.nom,80),qte:Math.max(0,+i?.qte||0),unite:t(i?.unite,20),rayon:i?.rayon?t(i.rayon,40):null,dessin:t(i?.dessin,20)})),
  preparation:liste(r?.preparation).map(etape),etapes:liste(r?.etapes).map(etape)};
}
// les dessins viennent toujours du site, y compris pour une version modifiée
export function rattacher(r){
 const o=RECETTES.find(x=>x.id==r.id);
 if(!o)return r;
 return {...r,couverture:o.couverture,...Object.fromEntries(["preparation","etapes"].map(k=>[k,r[k].map(e=>({...e,dessin:o[k].find(x=>x.id==e.id)?.dessin}))]))};
}
// Les recettes validées par l'admin s'ajoutent à celles du site, ou les remplacent (même id).
export function officielles(validees){
 const m=new Map(RECETTES.map(r=>[r.id,r]));
 for(const v of validees){const r=rattacher(nettoyer({...v.recette,auteur:v.profils?.pseudo}));m.set(r.id,r)}
 return [...m.values()];
}
