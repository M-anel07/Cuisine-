// Recettes partagées (Supabase, sans bibliothèque).
const SERVEUR=!!(SUPABASE.url&&SUPABASE.cle);
let session=null;

async function api(chemin,{method="GET",body,prefer}={}){
 const h={apikey:SUPABASE.cle,"Content-Type":"application/json"};
 if(session)h.Authorization="Bearer "+session;
 if(prefer)h.Prefer=prefer;
 const r=await fetch(SUPABASE.url+chemin,{method,headers:h,body:body&&JSON.stringify(body)});
 if(!r.ok)throw new Error(r.status);
 const t=await r.text();return t?JSON.parse(t):null;
}

const photoValide=p=>typeof p=="string"&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p)?p:undefined;
// Une recette venue d'ailleurs ne garde que des champs connus : jamais de dessin (HTML) d'un inconnu.
function nettoyer(r){
 const t=(v,n=2000)=>String(v??"").slice(0,n),id=v=>/^[\w-]{1,40}$/.test(v)?v:"x"+Math.random().toString(36).slice(2,8);
 const liste=v=>Array.isArray(v)?v.slice(0,80):[];
 const etape=e=>({id:id(e?.id),titre:t(e?.titre,120),texte:t(e?.texte),secondes:Math.max(0,+e?.secondes||0)||undefined,photo:photoValide(e?.photo)});
 return {id:id(r?.id),nom:t(r?.nom,120),source:t(r?.source,200),duree:t(r?.duree,40),categorie:t(r?.categorie,30),vegetarien:r?.vegetarien===true,portions:Math.min(20,Math.max(1,+r?.portions||2)),photo:photoValide(r?.photo),
  ingredients:liste(r?.ingredients).map(i=>({id:id(i?.id),nom:t(i?.nom,80),qte:Math.max(0,+i?.qte||0),unite:t(i?.unite,20),rayon:i?.rayon?t(i.rayon,40):null,dessin:t(i?.dessin,20)})),
  preparation:liste(r?.preparation).map(etape),etapes:liste(r?.etapes).map(etape)};
}

const proposer=recette=>api("/rest/v1/propositions",{method:"POST",body:{recette:nettoyer(recette)},prefer:"return=minimal"});
const validees=()=>api("/rest/v1/propositions?statut=eq.validee&select=recette&order=cree_le.asc");
const toutes=()=>api("/rest/v1/propositions?select=id,statut,recette&order=cree_le.desc");
const valider=id=>api("/rest/v1/propositions?id=eq."+id,{method:"PATCH",body:{statut:"validee"}});
const retirer=id=>api("/rest/v1/propositions?id=eq."+id,{method:"DELETE"});
async function connexion(email,password){session=null;session=(await api("/auth/v1/token?grant_type=password",{method:"POST",body:{email,password}})).access_token}
