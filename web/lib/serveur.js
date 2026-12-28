// Lecture publique, côté serveur, mise en cache 60 secondes.
export async function validees(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,cle=process.env.NEXT_PUBLIC_SUPABASE_KEY;
 if(!url||!cle)return [];
 try{
  const r=await fetch(url+"/rest/v1/recettes?statut=eq.validee&select=recette,profils(pseudo)&order=cree_le.asc",{headers:{apikey:cle},next:{revalidate:60}});
  return r.ok?await r.json():[];
 }catch{return []}
}
