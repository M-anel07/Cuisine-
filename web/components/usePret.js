"use client";
import {useCallback,useEffect,useState} from "react";

// Le serveur ne connaît pas le stockage local : on le lit après le premier affichage.
export function usePret(){
 const [version,setVersion]=useState(0);
 useEffect(()=>setVersion(1),[]);
 return [version>0,useCallback(()=>setVersion(v=>v+1),[])];
}
