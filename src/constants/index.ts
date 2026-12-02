export const PROJECT_NAME = "VEYRA - AI SaaS WorkSpace";

export const AVATAR_BUCKET = "saas-workspace-avatars";
export const MAX_AVATAR_SIZE_BYTES = 2 * 1024 * 1024;

export const ALLOWED_AVATAR_TYPES = ["Image/Jpeg", "Image/Png", "Image/Webp"];

export const PROMPT_CATEGORIES = [
    "GENERAL",
    "Coding",
    "Writing",
    "Marketing",
    "Productivity",
] as const;

export const PLAN_TIER_ORDER: Record<string, number> = {
    Free: 0,
    Pro: 1,
    Pro_Plus: 2,
    Enterprise: 3,
};

export const CREDITS_CONSUMED_EVENT = "credits:consumed";
