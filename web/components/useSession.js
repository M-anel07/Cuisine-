"use client";
import {useEffect,useState} from "react";
import {supabase} from "@/lib/supabase";

// undefined : on ne sait pas encore ; null : pas connecté.
export function useSession(){
 const [session,setSession]=useState();
 useEffect(()=>{
  if(!supabase)return;
  const {data}=supabase.auth.onAuthStateChange((_,s)=>setSession(s));
  return()=>data.subscription.unsubscribe();
 },[]);
 return session;
}
export const connexion=()=>supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.href}});
