import { definePluginEntry } from "openclaw/plugin-sdk/core";
import {
  createPluginBackedWebSearchProvider,
  getTopLevelCredentialValue,
  setTopLevelCredentialValue,
} from "openclaw/plugin-sdk/provider-web-search";

export default definePluginEntry({
  id: "searxng",
  name: "SearXNG Plugin",
  description: "Bundled SearXNG plugin",
  register(api) {
    api.registerWebSearchProvider(
      createPluginBackedWebSearchProvider({
        id: "searxng",
        label: "SearXNG",
        hint: "selt-hosted, privacy-respecting metasearch engine",
        envVars: ["SEARXNG_URL"],
        placeholder: "http://localhost:8080",
        signupUrl: "https://docs.searxng.org",
        docsUrl: "https://docs.openclaw.ai/searxng",
        autoDetectOrder: 60,
        getCredentialValue: (searchConfigTarget) => {
          const scoped = searchConfigTarget?.searxng;
          if (!scoped || typeof scoped !== "object" || Array.isArray(scoped)) {
            return undefined;
          }
          return (scoped as Record<string, unknown>).url;
        },
        setCredentialValue: (searchConfigTarget, value) => {
          const scoped = searchConfigTarget?.searxng;
          if (!scoped || typeof scoped !== "object" || Array.isArray(scoped)) {
            searchConfigTarget.searxng = { url: value };
            return;
          }
          (scoped as Record<string, unknown>).url = value;
        },
      }),
    );
  },
});
