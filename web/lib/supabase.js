import {createClient} from "@supabase/supabase-js";

const url=process.env.NEXT_PUBLIC_SUPABASE_URL,cle=process.env.NEXT_PUBLIC_SUPABASE_KEY;
// null tant que les variables ne sont pas remplies : le site marche alors sans comptes.
export const supabase=url&&cle?createClient(url,cle,{auth:{flowType:"pkce"}}):null;
