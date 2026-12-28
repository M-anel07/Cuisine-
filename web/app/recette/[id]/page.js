import Fiche from "@/components/Fiche";
import {trouver} from "@/lib/page";

export async function generateMetadata({params}){
 const {officielle:r}=await trouver(params);
 return r?{title:r.nom,description:`Recette expliquée pas à pas : ${r.ingredients.map(i=>i.nom).slice(0,8).join(", ")}.`}:{title:"Ma recette"};
}
export default async function Page({params}){
 return <Fiche {...await trouver(params)}/>;
}
