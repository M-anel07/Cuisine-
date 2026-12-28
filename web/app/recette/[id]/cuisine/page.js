import Cuisine from "@/components/Cuisine";
import {trouver} from "@/lib/page";

export default async function Page({params}){
 return <Cuisine {...await trouver(params)}/>;
}
