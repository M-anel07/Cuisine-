import Link from "next/link";

export const metadata={title:"Confidentialité"};

export default function Confidentialite(){
 const contact=process.env.NEXT_PUBLIC_CONTACT;
 return <div className="page">
  <h1>Confidentialité</h1>
  <h2>Sans compte</h2><p>Rien n'est envoyé à notre serveur sur toi. Tes modifications, tes photos et tes cases cochées restent dans ton navigateur.</p>
  <h2>Avec un compte</h2><p>La connexion Google nous transmet ton adresse e-mail et les informations de base de ton profil Google (nom, photo). Nous gardons aussi ton nom d'utilisateur, ta déclaration d'avoir 18 ans ou plus, et les recettes que tu envoies. Seuls ton nom d'utilisateur et tes recettes validées sont publics.</p>
  <h2>Hébergement</h2><p>Les données sont stockées chez Supabase et le site est hébergé par Vercel. Le bouton « i » ouvre une recherche Google. Aucune publicité, aucun suivi.</p>
  <h2>Tes droits</h2><p>Sur la page « Mon compte », tu peux retirer une recette ou supprimer ton compte et tout ce qu'il contient.{contact&&<> Pour toute question : <a href={"mailto:"+contact}>{contact}</a>.</>}</p>
  <p><Link className="btn" href="/">Voir les recettes</Link></p>
 </div>;
}
