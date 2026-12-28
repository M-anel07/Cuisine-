import Editeur from "@/components/Editeur";
import {trouver} from "@/lib/page";

export default async function Page({params}){
 return <Editeur {...await trouver(params)}/>;
}
