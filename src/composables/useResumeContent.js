import { ref } from "vue";
import initialContent from "../data/content.json";

// Visitors read the published build. Secrets and draft edits are never persisted here.
export const resumeContent = ref(structuredClone(initialContent));
