import "./globals.css";
import Minuteurs from "@/components/Minuteurs";

export const metadata={title:{default:"Ma cuisine",template:"%s · Ma cuisine"},description:"Des recettes simples expliquées pas à pas, même si tu n'as jamais cuisiné.",
 icons:{icon:"/icon.svg",apple:"/icon-180.png"},appleWebApp:{capable:true,title:"Ma cuisine"}};
export const viewport={themeColor:"#14563f",viewportFit:"cover"};

export default function Racine({children}){
 return <html lang="fr"><body>
  {/* dégradés qui donnent le relief aux dessins */}
  <svg width="0" height="0" style={{position:"absolute"}} aria-hidden="true"><defs>
   <radialGradient id="vol" cx=".35" cy=".28" r=".85"><stop offset="0" stopColor="#fff" stopOpacity=".65"/><stop offset=".45" stopColor="#fff" stopOpacity="0"/><stop offset="1" stopColor="#000" stopOpacity=".3"/></radialGradient>
   <radialGradient id="ombre"><stop offset="0" stopColor="#000" stopOpacity=".3"/><stop offset="1" stopColor="#000" stopOpacity="0"/></radialGradient>
  </defs></svg>
  <main><Minuteurs>{children}</Minuteurs></main>
 </body></html>;
}
