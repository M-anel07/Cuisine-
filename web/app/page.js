import Accueil from "@/components/Accueil";
import {officielles} from "@/lib/outils";
import {validees} from "@/lib/serveur";

export const revalidate=60;
export default async function Page(){
 return <Accueil officielles={officielles(await validees())}/>;
}
