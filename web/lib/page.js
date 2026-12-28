import {officielles} from "./outils";
import {validees} from "./serveur";

// La recette en ligne, ou undefined pour une recette qui n'existe que sur l'appareil.
export const trouver=async params=>{const {id}=await params;return {id,officielle:officielles(await validees()).find(r=>r.id==id)}};
