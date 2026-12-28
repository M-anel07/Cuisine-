// Briques de dessin partagées par toutes les recettes.
export const svg=(c,label)=>`<svg viewBox="0 0 300 150" role="img" aria-label="${label}">${c}</svg>`;
export const T=(x,y,t)=>`<text x="${x}" y="${y}" text-anchor="middle">${t}</text>`;
// Le relief vient d'un reflet et d'une ombre (dégradé #vol, défini dans index.html) posés sur chaque forme pleine.
export const trait=(f,w)=>`fill="${f}" stroke="currentColor" stroke-opacity="${f=="none"?1:.45}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
export const P=(d,f="none",w=3)=>`<path d="${d}" ${trait(f,w)}/>`+(f=="none"?"":`<path d="${d}" fill="url(#vol)"/>`);
export const E=(x,y,rx,ry,f)=>{const g=`cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"`;return `<ellipse ${g} ${trait(f,2)}/>`+(f=="none"?"":`<ellipse ${g} fill="url(#vol)"/>`)};
export const ombre=(x,y,rx)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx/9}" fill="url(#ombre)"/>`;
export const WATER="#8ec9e8",EGG="#fff3d6",YOLK="#f4a62a",CHICK="#f2b8a8",GOLD="#c9772f",SOUP="#d99a3d",GREEN="#6fae4f",NOODLE="#f3d47a";
export const pot=(liquid,inside="")=>P("M75 65H55M225 65h20","none",9)+P("M75 55h150v55q0 18-18 18H93q-18 0-18-18z","#cdd5da")+E(150,55,75,10,"#8b969d")+P("M79 70h142v40q0 14-14 14H93q-14 0-14-14z",liquid,0)+E(150,70,71,6,liquid)+inside+`<path d="M87 60v58" stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round"/>`;
export const bubbles=[100,135,170,200].map((x,i)=>E(x,80+i%2*8,4,4,"none")).join("");
export const steam=P("M120 45q-10-12 0-24M150 45q-10-12 0-24M180 45q-10-12 0-24");
export const flame=x=>P(`M${x} 148q-12-8 0-18q2 7 7 9q4 7-7 9z`,"#f4761c",1)+P(`M${x} 147q-6-4 0-9q5 5 0 9z`,"#ffd23f",0);
export const fire=n=>[120,150,180].slice(0,n).map(flame).join("");
export const eggs=E(125,105,17,13,EGG)+E(175,105,17,13,EGG);
export const pan=inside=>ombre(140,132,105)+P("M230 92l58-22","none",11)+E(140,100,95,35,"#2f3336")+E(140,93,95,34,"#6d747a")+E(140,95,84,28,"#3d4247")+inside;
export const strips=f=>[80,108,136,164,192].map((x,i)=>E(x,88+i%2*12,11,19,f)).join("");

// dessins des courses
export const box=(c)=>`<svg class="ico" viewBox="0 0 60 60" aria-hidden="true">${c}</svg>`;
export const bottle=(c,t)=>P("M24 6h12v10l6 8v30H18V24l6-8z",c,2)+`<rect x="20" y="30" width="20" height="14" fill="#fff"/><text x="30" y="40" text-anchor="middle" style="fill:#222;font-size:8px">${t}</text>`;
export const jar=(c,t)=>P("M18 10h24v8H18z","#b9b2a6",2)+P("M14 18h32v36H14z",c,2)+`<rect x="17" y="30" width="26" height="14" fill="#fff"/><text x="30" y="40" text-anchor="middle" style="fill:#222;font-size:8px">${t}</text>`;
export const icons={
noodles:P("M8 14h44v34H8z","#fff",2)+[22,30,38].map(y=>P(`M14 ${y}q5-6 10 0t10 0t10 0`,"none",3).replace("currentColor","#d9a521")).join(""),
water:P("M17 8h26l-4 46H21z","#fff",2)+P("M19 26h22l-3 26H22z",WATER,0),
cube:P("M14 22l16-8 16 8v20l-16 9-16-9z","#e8c35a",2)+P("M14 22l16 8 16-8M30 30v21","none",2),
soy:bottle("#4a2418","SOJA"),sesameoil:bottle("#b9772a","SÉSAME"),oil:bottle("#f1d560","HUILE"),
miso:P("M10 22h40l-4 30H14z","#c99a5b",2)+P("M8 16h44v6H8z","#fff",2)+`<text x="30" y="40" text-anchor="middle" style="fill:#222;font-size:9px">MISO</text>`,
sugar:P("M16 12h28v42H16z","#cfe3f5",2)+`<text x="30" y="37" text-anchor="middle" style="fill:#222;font-size:8px">SUCRE</text>`,
garlic:P("M30 8q0 10 14 20t-2 24H18Q2 42 16 28T30 8z","#f7f0e4",2)+P("M30 22q-10 14-4 30M30 22q10 14 4 30","none",1),
ginger:jar("#e5c58a","GINGEM."),garlicpowder:jar("#efe6cf","AIL"),chili:jar("#c8402c","PIMENT"),seeds:jar("#e9d9ae","SÉSAME"),
honey:jar("#eda521","MIEL"),
chicken:P("M10 34q4-20 28-20 16 2 12 18-10 18-28 16T10 34z",CHICK,2),
eggs:E(20,32,12,17,EGG)+E(41,34,12,17,EGG),
onion:[20,30,40].map((x,i)=>P(`M${x} 54V${14+i*4}`,"none",6).replace("currentColor",GREEN)+P(`M${x} 54v-12`,"none",6).replace("currentColor","#f1efd9")).join(""),
nori:P("M14 10h32v40H14z","#24402c",2)};

export const bowl=c=>svg(ombre(150,138,80)+P("M70 50h160q-8 85-80 85T70 50z","#eef6f2")+E(150,50,80,9,"#b9d3c8")+c,"bol");
export const meat=[110,135,165,190].map(x=>E(x,80,13,20,CHICK)).join("");
export const spoon=c=>P("M215 15l-45 40",undefined,6)+E(162,62,17,11,c)+P("M158 76v12","none",4).replace("currentColor",c);
export const pour=c=>bowl(meat+spoon(c));
export const inPot=(c,t,f=2)=>svg(pot(c)+`<rect x="110" y="8" width="80" height="24" rx="6" fill="#fff" stroke="currentColor"/><text x="150" y="25" text-anchor="middle" style="fill:#222">${t}</text>`+P("M150 36v24M142 52l8 9 8-9")+fire(f),t+" dans la casserole");
