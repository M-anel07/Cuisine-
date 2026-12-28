// Pour ajouter une recette : copie ce fichier sous recettes/nom.js, remplis-le,
// puis ajoute <script src="recettes/nom.js"></script> dans index.html.
// Les dessins sont facultatifs (voir dessins.js).
RECETTES.push({
 id:"crepes",                 // unique, sans espace ni accent
 nom:"Crêpes",
 source:"",
 categorie:"Dessert",           // Entrée, Plat, Dessert, Petit-déj
 vegetarien:true,
 duree:"20 min",
 portions:4,                  // les quantités ci-dessous sont pour ce nombre de personnes
 ingredients:[
  // rayon : "Frais", "Légumes", "Rayon asiatique", "Épicerie", "Facultatif" ou null (pas dans les courses)
  {id:"farine", nom:"Farine", qte:250, unite:"g", rayon:"Épicerie"},
  {id:"lait", nom:"Lait", qte:500, unite:"ml", rayon:"Frais"},
  {id:"oeufs", nom:"Œufs", qte:3, unite:"", rayon:"Frais", dessin:"eggs"}
 ],
 preparation:[
  {titre:"Sortir les œufs", texte:"Sors {oeufs} œufs du frigo."}
 ],
 etapes:[
  {titre:"Mélanger", texte:"Mélange {farine} de farine, les œufs et {lait} de lait."},
  {titre:"Laisser reposer", texte:"Lance le minuteur.", secondes:600}
 ]
});
