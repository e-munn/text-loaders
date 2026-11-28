"use client";
import { useEffect, useRef } from "react";
export default function Film() {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      if (preference.matches) video.current?.pause();
      else void video.current?.play().catch(() => {});
    };
    update(); preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  return <main style={{height:"100dvh",display:"grid",placeItems:"center",background:"black"}}>
    <video ref={video} loop muted playsInline controls aria-label="Inkling: vapor and text loader showcase" style={{width:"100%",height:"100%",objectFit:"contain"}} src="../films/inkling-vapor-sequence.mp4" />
  </main>;
}
