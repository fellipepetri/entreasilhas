import fs from "fs";
import path from "path";
import {
  INSTAGRAM_PROFILE,
  CURATED_INSTAGRAM_POSTS,
  type InstagramPost,
  type InstagramProfile
} from "@/data/instagram";
import { getSiteContent } from "@/lib/content-store";

interface MetaGraphMediaItem {
  id: string;
  caption?: string;
  media_type?: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url?: string;
  thumbnail_url?: string;
  permalink?: string;
  timestamp?: string;
  like_count?: number;
  comments_count?: number;
}

interface MetaGraphProfile {
  id?: string;
  username?: string;
  name?: string;
  followers_count?: number;
  media_count?: number;
  profile_picture_url?: string;
  biography?: string;
}

interface MetaErrorPayload {
  error?: {
    message?: string;
    type?: string;
    code?: number;
    error_subcode?: number;
  };
}

interface StoredInstagramAuth {
  accessToken?: string;
  updatedAt?: string;
  lastRefreshedAt?: string;
  igUserId?: string;
  username?: string;
  videoOverrides?: Record<string, string>;
}

export interface InstagramVideoPostInfo {
  id: string;
  permalink: string;
  caption: string;
  thumbnail: string;
  hasMetaVideo: boolean;
  overrideVideoUrl: string;
}

export interface InstagramFeedResult {
  profile: InstagramProfile;
  posts: InstagramPost[];
  videoPosts?: InstagramVideoPostInfo[];
  isLive: boolean;
  source: "live_meta_api" | "curated" | "curated_fallback";
  lastSyncAt: string;
  errorCode?: number;
  errorMessage?: string;
}

export interface InstagramStatusSummary {
  configured: boolean;
  tokenSource: "admin" | "env" | "none";
  isLive: boolean;
  postsCount: number;
  lastSyncAt: string | null;
  lastRefreshedAt: string | null;
  username: string;
  errorCode?: number;
  errorMessage?: string;
  isSessionInvalid: boolean;
  videoPosts: InstagramVideoPostInfo[];
}

const AUTH_FILE_PATH = path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "instagram-auth.json");
const FEED_CACHE_TTL_MS = 60_000; // 60 segundos para tempo real sem estourar rate limit da Meta
const FORCE_REFRESH_MIN_GAP_MS = 10_000;
const AUTO_REFRESH_AGE_MS = 15 * 24 * 60 * 60 * 1000; // 15 dias

let memoryCache: { data: InstagramFeedResult; fetchedAt: number } | null = null;

function formatRelativeDate(isoTimestamp?: string): string {
  if (!isoTimestamp) return "Recentemente";
  try {
    const postDate = new Date(isoTimestamp);
    if (isNaN(postDate.getTime())) return "Recentemente";
    const diffMs = Date.now() - postDate.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    if (diffMinutes < 60) {
      return diffMinutes <= 1 ? "Agora mesmo" : `Há ${diffMinutes} min`;
    }
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) {
      return diffHours === 1 ? "Há 1 hora" : `Há ${diffHours} horas`;
    }
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return "Ontem";
    if (diffDays < 7) return `Há ${diffDays} dias`;
    if (diffDays < 14) return "Há 1 semana";
    if (diffDays < 30) return `Há ${Math.floor(diffDays / 7)} semanas`;
    return postDate.toLocaleDateString("pt-BR", { day: "numeric", month: "short" });
  } catch {
    return "Recentemente";
  }
}

function detectLocationFromCaption(caption?: string): string {
  if (!caption) return "Baía de Todos-os-Santos, BA";
  const lower = caption.toLowerCase();
  if (lower.includes("ilha das vacas")) return "Ilha das Vacas, BA";
  if (lower.includes("maria guarda")) return "Ilha de Maria Guarda, BA";
  if (lower.includes("ilha dos frades") || lower.includes("guadalupe")) return "Ilha dos Frades, BA";
  if (lower.includes("bom jesus")) return "Bom Jesus dos Passos, BA";
  if (lower.includes("coroa do frade")) return "Coroa do Frade, BA";
  if (lower.includes("loreto")) return "Loreto, Ilha dos Frades";
  if (lower.includes("salvador")) return "Salvador, Bahia";
  return "Baía de Todos-os-Santos, BA";
}

function formatCompactCount(count: number): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1).replace(".", ",")} mi`;
  }
  if (count >= 10_000) {
    return `${Math.floor(count / 1000).toLocaleString("pt-BR")} mil`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(".", ",")} mil`;
  }
  return count.toLocaleString("pt-BR");
}

function readStoredAuth(): StoredInstagramAuth | null {
  try {
    if (!fs.existsSync(AUTH_FILE_PATH)) return null;
    const raw = fs.readFileSync(AUTH_FILE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as StoredInstagramAuth;
    if (parsed && typeof parsed === "object") {
      return {
        ...parsed,
        accessToken: typeof parsed.accessToken === "string" ? parsed.accessToken.trim() : undefined,
        videoOverrides:
          parsed.videoOverrides && typeof parsed.videoOverrides === "object"
            ? parsed.videoOverrides
            : undefined
      };
    }
    return null;
  } catch {
    return null;
  }
}

function writeStoredAuth(auth: StoredInstagramAuth): void {
  const dir = path.dirname(AUTH_FILE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(AUTH_FILE_PATH, JSON.stringify(auth, null, 2), "utf-8");
}

export function clearStoredInstagramAuth(): void {
  const stored = readStoredAuth();
  if (stored?.videoOverrides && Object.keys(stored.videoOverrides).length > 0) {
    writeStoredAuth({
      videoOverrides: stored.videoOverrides,
      updatedAt: new Date().toISOString()
    });
  } else {
    try {
      if (fs.existsSync(AUTH_FILE_PATH)) {
        fs.unlinkSync(AUTH_FILE_PATH);
      }
    } catch {
      // ignore
    }
  }
  memoryCache = null;
}

function resolveActiveToken(): {
  token: string | null;
  source: "admin" | "env" | "none";
  storedAuth: StoredInstagramAuth | null;
} {
  const stored = readStoredAuth();
  if (stored?.accessToken) {
    return { token: stored.accessToken, source: "admin", storedAuth: stored };
  }

  const envToken = (
    process.env.INSTAGRAM_ACCESS_TOKEN ||
    process.env.NEXT_PUBLIC_INSTAGRAM_TOKEN ||
    ""
  ).trim();

  if (envToken) {
    return { token: envToken, source: "env", storedAuth: stored };
  }

  return { token: null, source: "none", storedAuth: stored };
}

async function fetchJsonWithError(url: string): Promise<{
  ok: boolean;
  status: number;
  data: unknown;
  errorCode?: number;
  errorMessage?: string;
}> {
  const res = await fetch(url, {
    cache: "no-store"
  });

  const text = await res.text();
  let parsed: Record<string, unknown> = {};
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = {};
  }

  if (!res.ok) {
    const errObj = (parsed as MetaErrorPayload)?.error;
    return {
      ok: false,
      status: res.status,
      data: parsed,
      errorCode: errObj?.code,
      errorMessage: errObj?.message || `HTTP ${res.status}`
    };
  }

  return { ok: true, status: res.status, data: parsed };
}

async function fetchLiveFromMeta(token: string): Promise<{
  media: MetaGraphMediaItem[];
  profile: MetaGraphProfile | null;
  errorCode?: number;
  errorMessage?: string;
}> {
  const isFacebookToken = token.startsWith("EAA");
  const encodedToken = encodeURIComponent(token);

  if (isFacebookToken) {
    // Token Meta/Facebook Login for Business: localizar a conta Instagram vinculada
    const accountsUrl = `https://graph.facebook.com/v22.0/me/accounts?fields=instagram_business_account{id,username,name,followers_count,media_count,profile_picture_url,biography}&access_token=${encodedToken}`;
    const accRes = await fetchJsonWithError(accountsUrl);

    if (!accRes.ok) {
      return {
        media: [],
        profile: null,
        errorCode: accRes.errorCode,
        errorMessage: accRes.errorMessage
      };
    }

    const pages = (accRes.data as { data?: Array<{ instagram_business_account?: MetaGraphProfile }> })?.data || [];
    const igAccounts = pages
      .map((p) => p.instagram_business_account)
      .filter((acc): acc is MetaGraphProfile => Boolean(acc?.id));

    const targetAccount =
      igAccounts.find((acc) => acc.username?.toLowerCase() === "entreasilhas") || igAccounts[0];

    if (!targetAccount?.id) {
      return {
        media: [],
        profile: null,
        errorCode: 404,
        errorMessage: "Nenhuma conta Instagram Business vinculada foi encontrada neste token."
      };
    }

    const mediaUrl = `https://graph.facebook.com/v22.0/${targetAccount.id}/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count&limit=9&access_token=${encodedToken}`;
    let mediaRes = await fetchJsonWithError(mediaUrl);

    if (!mediaRes.ok && mediaRes.status === 400 && mediaRes.errorCode !== 190) {
      const basicMediaUrl = `https://graph.facebook.com/v22.0/${targetAccount.id}/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&limit=9&access_token=${encodedToken}`;
      mediaRes = await fetchJsonWithError(basicMediaUrl);
    }

    if (!mediaRes.ok) {
      return {
        media: [],
        profile: targetAccount,
        errorCode: mediaRes.errorCode,
        errorMessage: mediaRes.errorMessage
      };
    }

    const mediaItems = ((mediaRes.data as { data?: MetaGraphMediaItem[] })?.data || []).slice(0, 9);
    return { media: mediaItems, profile: targetAccount };
  }

  // Token Instagram API with Instagram Login (IGAA...)
  const fullMediaUrl = `https://graph.instagram.com/v22.0/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count&limit=9&access_token=${encodedToken}`;
  let mediaRes = await fetchJsonWithError(fullMediaUrl);

  // Caso o escopo do app nao permita like_count/comments_count, tenta campos basicos (exceto se erro de sessao/token)
  if (!mediaRes.ok && mediaRes.status === 400 && mediaRes.errorCode !== 190) {
    const basicMediaUrl = `https://graph.instagram.com/v22.0/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&limit=9&access_token=${encodedToken}`;
    mediaRes = await fetchJsonWithError(basicMediaUrl);
  }

  if (!mediaRes.ok) {
    return {
      media: [],
      profile: null,
      errorCode: mediaRes.errorCode,
      errorMessage: mediaRes.errorMessage
    };
  }

  const profileUrl = `https://graph.instagram.com/v22.0/me?fields=id,username,name,followers_count,media_count,profile_picture_url,biography&access_token=${encodedToken}`;
  let profileData: MetaGraphProfile | null = null;
  const profRes = await fetchJsonWithError(profileUrl);
  if (profRes.ok) {
    profileData = profRes.data as MetaGraphProfile;
  } else {
    const minProfRes = await fetchJsonWithError(
      `https://graph.instagram.com/v22.0/me?fields=id,username&access_token=${encodedToken}`
    );
    if (minProfRes.ok) {
      profileData = minProfRes.data as MetaGraphProfile;
    }
  }

  const mediaItems = ((mediaRes.data as { data?: MetaGraphMediaItem[] })?.data || []).slice(0, 9);
  return { media: mediaItems, profile: profileData };
}

async function maybeAutoRefreshStoredToken(stored: StoredInstagramAuth): Promise<void> {
  if (!stored.accessToken || stored.accessToken.startsWith("EAA")) return;
  const refDate = stored.lastRefreshedAt || stored.updatedAt;
  if (!refDate) return;
  const ageMs = Date.now() - new Date(refDate).getTime();
  if (isNaN(ageMs) || ageMs < AUTO_REFRESH_AGE_MS) return;

  try {
    const refreshUrl = `https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(
      stored.accessToken
    )}`;
    const res = await fetchJsonWithError(refreshUrl);
    if (res.ok) {
      const refreshedToken = (res.data as { access_token?: string })?.access_token;
      if (refreshedToken) {
        writeStoredAuth({
          ...stored,
          accessToken: refreshedToken,
          lastRefreshedAt: new Date().toISOString()
        });
      }
    }
  } catch {
    // silencioso
  }
}

export async function getInstagramFeed(options?: {
  forceRefresh?: boolean;
}): Promise<InstagramFeedResult> {
  const now = Date.now();
  const canUseCache =
    memoryCache &&
    (!options?.forceRefresh || now - memoryCache.fetchedAt < FORCE_REFRESH_MIN_GAP_MS) &&
    now - memoryCache.fetchedAt < FEED_CACHE_TTL_MS;

  if (canUseCache && memoryCache) {
    return memoryCache.data;
  }

  const siteContent = await getSiteContent().catch(() => null);
  const activeProfile = siteContent?.instagram?.profile || INSTAGRAM_PROFILE;
  const activePosts = (
    siteContent?.instagram?.curatedPosts?.length
      ? siteContent.instagram.curatedPosts
      : CURATED_INSTAGRAM_POSTS
  ).slice(0, 9);

  const { token, storedAuth } = resolveActiveToken();

  if (!token) {
    const result: InstagramFeedResult = {
      profile: activeProfile,
      posts: activePosts,
      isLive: false,
      source: "curated",
      lastSyncAt: new Date().toISOString(),
      errorMessage: "Token de acesso do Instagram não configurado."
    };
    memoryCache = { data: result, fetchedAt: now };
    return result;
  }

  try {
    if (storedAuth) {
      void maybeAutoRefreshStoredToken(storedAuth);
    }

    const meta = await fetchLiveFromMeta(token);

    if (meta.errorCode || meta.errorMessage) {
      const fallbackResult: InstagramFeedResult = {
        profile: activeProfile,
        posts: activePosts,
        isLive: false,
        source: "curated_fallback",
        lastSyncAt: new Date().toISOString(),
        errorCode: meta.errorCode,
        errorMessage: meta.errorMessage
      };
      memoryCache = { data: fallbackResult, fetchedAt: now };
      return fallbackResult;
    }

    const sortedMedia = [...meta.media]
      .sort((a, b) => {
        const ta = a.timestamp ? new Date(a.timestamp).getTime() : 0;
        const tb = b.timestamp ? new Date(b.timestamp).getTime() : 0;
        return tb - ta;
      })
      .slice(0, 9);

    if (sortedMedia.length === 0) {
      const emptyFallback: InstagramFeedResult = {
        profile: activeProfile,
        posts: activePosts,
        isLive: false,
        source: "curated_fallback",
        lastSyncAt: new Date().toISOString(),
        errorMessage: "Nenhuma publicação retornada pela API do Instagram."
      };
      memoryCache = { data: emptyFallback, fetchedAt: now };
      return emptyFallback;
    }

    const mergedProfile: InstagramProfile = {
      ...activeProfile,
      username: meta.profile?.username || activeProfile.username,
      name: meta.profile?.name || activeProfile.name,
      profileUrl: meta.profile?.username
        ? `https://www.instagram.com/${meta.profile.username}`
        : activeProfile.profileUrl,
      avatarUrl: meta.profile?.profile_picture_url || activeProfile.avatarUrl,
      followersCount:
        typeof meta.profile?.followers_count === "number"
          ? meta.profile.followers_count
          : activeProfile.followersCount,
      followers:
        typeof meta.profile?.followers_count === "number"
          ? formatCompactCount(meta.profile.followers_count)
          : activeProfile.followers,
      postsCount:
        typeof meta.profile?.media_count === "number"
          ? meta.profile.media_count.toLocaleString("pt-BR")
          : activeProfile.postsCount,
      bio: meta.profile?.biography || activeProfile.bio
    };

    const videoOverrides = storedAuth?.videoOverrides || {};
    const videoPosts: InstagramVideoPostInfo[] = [];

    const livePosts: InstagramPost[] = sortedMedia.map((item, index) => {
      const fallbackPost = activePosts[index % activePosts.length] || CURATED_INSTAGRAM_POSTS[0];
      const mediaType = item.media_type || "IMAGE";
      const imageUrl =
        mediaType === "VIDEO"
          ? item.thumbnail_url || item.media_url || fallbackPost.image
          : item.media_url || item.thumbnail_url || fallbackPost.image;

      const postId = item.id || `live-${index}`;
      const permalink = item.permalink || mergedProfile.profileUrl;
      const overrideVideoUrl = videoOverrides[postId] || "";
      const videoUrl =
        mediaType === "VIDEO" ? item.media_url || overrideVideoUrl || undefined : undefined;

      if (mediaType === "VIDEO") {
        videoPosts.push({
          id: postId,
          permalink,
          caption: item.caption || "",
          thumbnail: imageUrl,
          hasMetaVideo: Boolean(item.media_url),
          overrideVideoUrl
        });
      }

      return {
        id: postId,
        image: imageUrl,
        videoUrl,
        caption: item.caption || "",
        permalink,
        likes: typeof item.like_count === "number" ? item.like_count : 0,
        comments: typeof item.comments_count === "number" ? item.comments_count : 0,
        mediaType,
        date: formatRelativeDate(item.timestamp),
        location: detectLocationFromCaption(item.caption)
      };
    });

    const liveResult: InstagramFeedResult = {
      profile: mergedProfile,
      posts: livePosts,
      videoPosts,
      isLive: true,
      source: "live_meta_api",
      lastSyncAt: new Date().toISOString()
    };

    memoryCache = { data: liveResult, fetchedAt: now };
    return liveResult;
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : "Erro ao conectar com a API do Instagram.";
    const fallbackResult: InstagramFeedResult = {
      profile: activeProfile,
      posts: activePosts,
      isLive: false,
      source: "curated_fallback",
      lastSyncAt: new Date().toISOString(),
      errorMessage: errMsg
    };
    memoryCache = { data: fallbackResult, fetchedAt: now };
    return fallbackResult;
  }
}

export async function saveAndValidateInstagramToken(
  rawToken: string
): Promise<{ success: boolean; status?: InstagramStatusSummary; error?: string }> {
  const token = rawToken.trim();
  if (!token || token.length < 20) {
    return { success: false, error: "Informe um Access Token válido da API do Instagram / Meta." };
  }

  const meta = await fetchLiveFromMeta(token);
  if (meta.errorCode || meta.errorMessage) {
    return {
      success: false,
      error: `Token recusado pela Meta${meta.errorCode ? ` (código ${meta.errorCode})` : ""}: ${meta.errorMessage}`
    };
  }

  const existing = readStoredAuth();
  const nowIso = new Date().toISOString();
  writeStoredAuth({
    ...(existing || {}),
    accessToken: token,
    updatedAt: nowIso,
    lastRefreshedAt: nowIso,
    igUserId: meta.profile?.id,
    username: meta.profile?.username
  });

  memoryCache = null;
  const status = await getInstagramStatus({ forceRefresh: true });
  return { success: true, status };
}

export async function refreshStoredInstagramToken(): Promise<{
  success: boolean;
  status?: InstagramStatusSummary;
  error?: string;
}> {
  const { token, storedAuth } = resolveActiveToken();
  if (!token) {
    return { success: false, error: "Nenhum token configurado para renovar." };
  }
  if (token.startsWith("EAA")) {
    return {
      success: false,
      error: "Tokens EAA (Facebook System User/Page) não usam ig_refresh_token."
    };
  }

  const refreshUrl = `https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(
    token
  )}`;
  const res = await fetchJsonWithError(refreshUrl);

  if (!res.ok) {
    return {
      success: false,
      error: `Não foi possível renovar o token${res.errorCode ? ` (código ${res.errorCode})` : ""}: ${res.errorMessage}`
    };
  }

  const refreshedToken = (res.data as { access_token?: string })?.access_token;
  if (!refreshedToken) {
    return { success: false, error: "Resposta sem novo access_token da Meta." };
  }

  const nowIso = new Date().toISOString();
  writeStoredAuth({
    ...(storedAuth || {}),
    accessToken: refreshedToken,
    updatedAt: storedAuth?.updatedAt || nowIso,
    lastRefreshedAt: nowIso,
    igUserId: storedAuth?.igUserId,
    username: storedAuth?.username
  });

  memoryCache = null;
  const status = await getInstagramStatus({ forceRefresh: true });
  return { success: true, status };
}

export async function saveInstagramVideoOverride(
  postId: string,
  videoUrl: string
): Promise<{ success: boolean; status?: InstagramStatusSummary; error?: string }> {
  const cleanId = postId.trim();
  const cleanUrl = videoUrl.trim();
  if (!cleanId) {
    return { success: false, error: "Identificador da publicação inválido." };
  }

  const existing = readStoredAuth() || {};
  const nextOverrides = { ...(existing.videoOverrides || {}) };
  if (cleanUrl) {
    nextOverrides[cleanId] = cleanUrl;
  } else {
    delete nextOverrides[cleanId];
  }

  writeStoredAuth({
    ...existing,
    videoOverrides: nextOverrides
  });

  memoryCache = null;
  const status = await getInstagramStatus({ forceRefresh: true });
  return { success: true, status };
}

export async function getInstagramStatus(options?: {
  forceRefresh?: boolean;
}): Promise<InstagramStatusSummary> {
  const { token, source, storedAuth } = resolveActiveToken();
  const feed = await getInstagramFeed({ forceRefresh: options?.forceRefresh });

  return {
    configured: Boolean(token),
    tokenSource: source,
    isLive: feed.isLive,
    postsCount: feed.isLive ? feed.posts.length : 0,
    lastSyncAt: feed.lastSyncAt,
    lastRefreshedAt: storedAuth?.lastRefreshedAt || storedAuth?.updatedAt || null,
    username: feed.profile.username,
    errorCode: feed.errorCode,
    errorMessage: feed.errorMessage,
    isSessionInvalid: feed.errorCode === 190,
    videoPosts: feed.videoPosts || []
  };
}
