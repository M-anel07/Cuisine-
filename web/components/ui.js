"use client";
import {photoValide} from "@/lib/outils";
import {svg,pot,steam,SOUP} from "@/lib/dessins";

const Icone=({d})=><svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>;
export const Retour=()=><Icone d="M15 5l-7 7 7 7"/>;
export const Suite=()=><Icone d="M9 5l7 7-7 7"/>;
export const Crayon=()=><Icone d="M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3"/>;
export const Appareil=()=><Icone d="M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.5 3.5 0 100 7 3.5 3.5 0 000-7z"/>;
export const Plus=()=><Icone d="M12 5v14M5 12h14"/>;

export const Visuel=({e,alt=""})=>photoValide(e.photo)
 ?<div className="visuel"><img src={e.photo} alt={alt}/></div>
 :<div className="visuel" dangerouslySetInnerHTML={{__html:e.couverture??e.dessin??svg(pot(SOUP)+steam,"")}}/>;

// photo réduite avant d'être gardée sur l'appareil
async function reduire(fichier){
 const img=await createImageBitmap(fichier),k=Math.min(1,900/Math.max(img.width,img.height)),c=document.createElement("canvas");
 c.width=img.width*k;c.height=img.height*k;c.getContext("2d").drawImage(img,0,0,c.width,c.height);
 return c.toDataURL("image/jpeg",.7);
}
export const BoutonPhoto=({libelle,onPhoto})=><label className="btn"><Appareil/>{libelle}<input className="cache" type="file" accept="image/*" onChange={async ev=>{
 const f=ev.target.files[0];ev.target.value="";if(!f)return;
 try{onPhoto(await reduire(f))}catch{alert("Cette image ne s'ouvre pas. Essaie avec une autre photo.")}
}}/></label>;
