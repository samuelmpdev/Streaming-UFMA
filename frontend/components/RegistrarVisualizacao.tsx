"use client"

import { useEffect, useRef } from "react";

export default function RegistrarVisualizacao({ midiaId }: { midiaId: string }) {
  const registradoParaRef = useRef<string | null>(null);

  useEffect(() => {
    if (registradoParaRef.current === midiaId) return;
    registradoParaRef.current = midiaId;

    fetch(`/api/contents/${encodeURIComponent(midiaId)}/views`, {
      method: "POST",
    }).catch(() => {});
  }, [midiaId]);

  return null;
}
