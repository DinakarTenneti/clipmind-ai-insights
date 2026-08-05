import React from "react";

export function HighlightText({ text = "", query = "" }: { text?: string; query?: string }) {
  if (!text) return null;
  if (!query || !query.trim()) return <>{text}</>;
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escapedQuery})`, "gi");
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, index) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <mark key={index} className="bg-purple-600/50 text-white px-1 rounded font-bold border border-purple-400">
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </>
  );
}
