import { createServerFn } from "@tanstack/react-start";

export const getPublicSiteData = createServerFn({ method: "GET" }).handler(async () => {
  const { getPublicSiteData: loadSiteData } = await import("./site.server");
  return loadSiteData();
});
