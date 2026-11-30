"use client";
import {useEffect,useState} from "react";
// Canonical HTTPS origin and existing isolated Playwright loopback harness only.
// All external requests in the harness are mocked or aborted.
export function backendAllowed(origin?:string):boolean{
 const value=origin??(typeof window==="undefined"?"":window.location.origin);
 return value==="https://multum.online"||value==="http://127.0.0.1:4173";
}
export function useBackendAllowed(){const [allowed,setAllowed]=useState(false);useEffect(()=>setAllowed(backendAllowed()),[]);return allowed;}
