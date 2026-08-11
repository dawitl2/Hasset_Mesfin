"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { defaultCmsContent, type CmsContent } from "../data/site";

type ContentContextValue = { content: CmsContent; source: "bundled" | "cms" };

const ContentContext = createContext<ContentContextValue>({ content: defaultCmsContent, source: "bundled" });

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mergeSafe<T>(fallback: T, incoming: unknown): T {
  if (Array.isArray(fallback)) return (Array.isArray(incoming) ? incoming : fallback) as T;
  if (!isRecord(fallback) || !isRecord(incoming)) return (typeof incoming === typeof fallback ? incoming : fallback) as T;
  const output: Record<string, unknown> = { ...fallback };
  for (const [key, value] of Object.entries(incoming)) {
    if (!(key in fallback)) continue;
    output[key] = mergeSafe((fallback as Record<string, unknown>)[key], value);
  }
  return output as T;
}

function updateDocumentMetadata(content: CmsContent) {
  const path = window.location.pathname;
  const page = path.startsWith("/about") ? "about" : path.startsWith("/portfolio") ? "portfolio" : path.startsWith("/contact") ? "contact" : "home";
  const titleKey = `${page}Title` as keyof typeof content.seo;
  const descriptionKey = `${page}Description` as keyof typeof content.seo;
  const title = content.seo[titleKey];
  const description = content.seo[descriptionKey];
  if (typeof title === "string" && title) document.title = title;
  if (typeof description === "string" && description) {
    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!meta) { meta = document.createElement("meta"); meta.name = "description"; document.head.appendChild(meta); }
    meta.content = description;
  }
  const upsertProperty = (property: string, value: string) => {
    let meta = document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
    if (!meta) { meta = document.createElement("meta"); meta.setAttribute("property", property); document.head.appendChild(meta); }
    meta.content = value;
  };
  if (typeof title === "string" && title) upsertProperty("og:title", title);
  if (typeof description === "string" && description) upsertProperty("og:description", description);
  if (content.seo.openGraphImage) upsertProperty("og:image", new URL(content.seo.openGraphImage, window.location.origin).href);
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<CmsContent>(defaultCmsContent);
  const [source, setSource] = useState<"bundled" | "cms">("bundled");

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    fetch("/api/content.php", { credentials: "same-origin", headers: { Accept: "application/json" }, signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error("Content API unavailable"); return response.json(); })
      .then((payload: unknown) => {
        const candidate = isRecord(payload) && "content" in payload ? payload.content : payload;
        const merged = mergeSafe(defaultCmsContent, candidate);
        setContent(merged);
        setSource("cms");
        updateDocumentMetadata(merged);
      })
      .catch(() => updateDocumentMetadata(defaultCmsContent))
      .finally(() => window.clearTimeout(timer));
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, []);

  const value = useMemo(() => ({ content, source }), [content, source]);
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  return useContext(ContentContext);
}
