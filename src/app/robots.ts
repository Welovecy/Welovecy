import type { MetadataRoute } from "next";
import { absolute } from "@/lib/site";

// Crawlers that copy pages to train AI models are asked to stay out (and the same names are refused in vercel.json).
// Search engines, link previews and AI search or assistant fetchers (OAI-SearchBot, ChatGPT-User, PerplexityBot,
// Claude-User) stay welcome: they send visitors. Google-Extended only controls Gemini training, never Google Search.
const AI_TRAINING = ["GPTBot", "CCBot", "Google-Extended", "Applebot-Extended", "Bytespider", "ClaudeBot", "anthropic-ai", "meta-externalagent", "Amazonbot", "Diffbot", "ImagesiftBot", "omgili", "PetalBot", "Timpibot", "img2dataset", "cohere-training-data-crawler"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/saved", "/offline"] },
      { userAgent: AI_TRAINING, disallow: "/" },
    ],
    sitemap: absolute("/sitemap.xml"),
  };
}
