"use client";

import { useEffect, useState } from "react";
import type { InstagramPost, InstagramProfile } from "@/lib/content-types";
import {
  AlertTriangleIcon,
  CheckIcon,
  CloseIcon,
  EyeIcon,
  EyeOffIcon,
  InstagramIcon,
  RotateCwIcon
} from "@/components/ui/icons";
import { ImageUploader } from "./image-uploader";

interface InstagramVideoPostInfo {
  id: string;
  permalink: string;
  caption: string;
  thumbnail: string;
  hasMetaVideo: boolean;
  overrideVideoUrl: string;
}

interface InstagramLiveStatus {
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
  videoPosts?: InstagramVideoPostInfo[];
}

interface TabInstagramProps {
  profile: InstagramProfile;
  posts: InstagramPost[];
  onChangeProfile: (profile: InstagramProfile) => void;
  onChangePosts: (posts: InstagramPost[]) => void;
  isEnabled?: boolean;
  onToggleEnabled?: (enabled: boolean) => void;
}

export function TabInstagram({
  profile,
  posts,
  onChangeProfile,
  onChangePosts,
  isEnabled,
  onToggleEnabled
}: TabInstagramProps) {
  const [subTab, setSubTab] = useState<"live" | "profile" | "posts">("live");
  const [selectedPostIndex, setSelectedPostIndex] = useState(0);

  const [liveStatus, setLiveStatus] = useState<InstagramLiveStatus | null>(null);
  const [isLoadingStatus, setIsLoadingStatus] = useState(false);
  const [tokenInput, setTokenInput] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [isSubmittingToken, setIsSubmittingToken] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const currentPost = posts[selectedPostIndex] || posts[0];

  useEffect(() => {
    let active = true;
    async function loadStatus() {
      try {
        const res = await fetch("/api/admin/instagram", { cache: "no-store" });
        if (res.ok && active) {
          const data = (await res.json()) as InstagramLiveStatus;
          setLiveStatus(data);
        }
      } catch {
        // silencioso
      }
    }
    loadStatus();
    return () => {
      active = false;
    };
  }, []);

  const handleSyncNow = async () => {
    setIsLoadingStatus(true);
    setActionFeedback(null);
    try {
      const res = await fetch("/api/admin/instagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "test-sync" })
      });
      const data = await res.json();
      if (data.status) {
        setLiveStatus(data.status);
      }
      setActionFeedback({
        type: data.success ? "success" : "error",
        text: data.message || "Falha ao sincronizar."
      });
    } catch {
      setActionFeedback({ type: "error", text: "Erro de rede ao testar sincronização." });
    } finally {
      setIsLoadingStatus(false);
    }
  };

  const handleSaveToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenInput.trim()) return;
    setIsSubmittingToken(true);
    setActionFeedback(null);
    try {
      const res = await fetch("/api/admin/instagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save-token", token: tokenInput })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setLiveStatus(data.status);
        setTokenInput("");
        setActionFeedback({ type: "success", text: data.message });
      } else {
        setActionFeedback({ type: "error", text: data.error || "Token inválido." });
      }
    } catch {
      setActionFeedback({ type: "error", text: "Erro ao salvar e validar o token." });
    } finally {
      setIsSubmittingToken(false);
    }
  };

  const handleRefreshToken = async () => {
    setIsSubmittingToken(true);
    setActionFeedback(null);
    try {
      const res = await fetch("/api/admin/instagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "refresh-token" })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setLiveStatus(data.status);
        setActionFeedback({ type: "success", text: data.message });
      } else {
        setActionFeedback({ type: "error", text: data.error || "Erro ao renovar token." });
      }
    } catch {
      setActionFeedback({ type: "error", text: "Erro de conexão ao renovar token." });
    } finally {
      setIsSubmittingToken(false);
    }
  };

  const handleSaveVideoOverride = async (postId: string, videoUrl: string) => {
    setIsSubmittingToken(true);
    setActionFeedback(null);
    try {
      const res = await fetch("/api/admin/instagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save-video-override", postId, videoUrl })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setLiveStatus(data.status);
        setActionFeedback({ type: "success", text: data.message });
      } else {
        setActionFeedback({ type: "error", text: data.error || "Erro ao vincular vídeo." });
      }
    } catch {
      setActionFeedback({ type: "error", text: "Erro de conexão ao salvar vídeo do Reel." });
    } finally {
      setIsSubmittingToken(false);
    }
  };

  const handleUpdateProfile = (field: keyof InstagramProfile, value: unknown) => {
    onChangeProfile({
      ...profile,
      [field]: value
    });
  };

  const handleUpdatePost = (field: keyof InstagramPost, value: unknown) => {
    const updated = [...posts];
    updated[selectedPostIndex] = {
      ...updated[selectedPostIndex],
      [field]: value
    };
    onChangePosts(updated);
  };

  const handleAddPost = () => {
    const newPost: InstagramPost = {
      id: `post-${Date.now()}`,
      image: "/images/instagram/post-1.jpg",
      caption: "Novo post navegando pelas águas calmas da Baía de Todos-os-Santos. #entreasilhas",
      permalink: "https://www.instagram.com/entreasilhas",
      likes: 1200,
      comments: 45,
      mediaType: "IMAGE",
      date: "Há 1 dia",
      location: "Baía de Todos-os-Santos, BA"
    };
    const nextList = [...posts, newPost];
    onChangePosts(nextList);
    setSelectedPostIndex(nextList.length - 1);
  };

  const handleDeletePost = (idx: number) => {
    if (posts.length <= 1) {
      alert("Mantenha pelo menos um post cadastrado.");
      return;
    }
    if (confirm("Remover este post do feed?")) {
      const nextList = posts.filter((_, i) => i !== idx);
      onChangePosts(nextList);
      setSelectedPostIndex(Math.max(0, idx - 1));
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner de Ativação / Desativação da Funcionalidade */}
      {onToggleEnabled && (
        <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl border transition-all ${
          isEnabled !== false ? "border-emerald-200 bg-emerald-50/70" : "border-slate-200 bg-slate-100"
        }`}>
          <div className="flex items-center gap-3">
            <InstagramIcon className="h-5 w-5 text-brand-deep shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-bold text-slate-900">
                Status do Feed do Instagram no Site:{" "}
                <strong className={isEnabled !== false ? "text-emerald-700" : "text-slate-600"}>
                  {isEnabled !== false ? "ATIVADO (Visível na página e no menu)" : "DESATIVADO (Oculto no site)"}
                </strong>
              </p>
              <p className="text-[11px] text-slate-500">
                {isEnabled !== false
                  ? "As fotos, legendas e o perfil do Instagram estão sendo exibidos na página inicial e no menu."
                  : "O feed do Instagram está oculto para o público e o item foi removido do menu de navegação."}
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isEnabled !== false}
            onClick={() => onToggleEnabled(!isEnabled)}
            className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none self-end sm:self-center ${
              isEnabled !== false ? "bg-emerald-500 ring-2 ring-emerald-300" : "bg-slate-300"
            }`}
            title={isEnabled !== false ? "Clique para desativar o feed do Instagram" : "Clique para ativar o feed do Instagram"}
          >
            <span
              className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition duration-200 ease-in-out ${
                isEnabled !== false ? "translate-x-7" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      )}

      {/* Topo da Aba */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Instagram & Mídias Sociais
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure o perfil oficial e a grade de publicações destacadas no rodapé.
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200 self-start sm:self-auto text-xs font-semibold flex-wrap">
          <button
            type="button"
            onClick={() => setSubTab("live")}
            className={[
              "px-3 py-1.5 rounded-lg transition cursor-pointer",
              subTab === "live"
                ? "bg-white text-brand-deep shadow-sm font-bold"
                : "text-slate-600 hover:text-slate-900"
            ].join(" ")}
          >
            Tempo Real (API)
          </button>
          <button
            type="button"
            onClick={() => setSubTab("profile")}
            className={[
              "px-3 py-1.5 rounded-lg transition cursor-pointer",
              subTab === "profile"
                ? "bg-white text-brand-deep shadow-sm font-bold"
                : "text-slate-600 hover:text-slate-900"
            ].join(" ")}
          >
            Perfil (@{profile.username})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("posts")}
            className={[
              "px-3 py-1.5 rounded-lg transition cursor-pointer",
              subTab === "posts"
                ? "bg-white text-brand-deep shadow-sm font-bold"
                : "text-slate-600 hover:text-slate-900"
            ].join(" ")}
          >
            Posts Curados ({posts.length})
          </button>
        </div>
      </div>

      {/* SUB-ABA 0: INTEGRAÇÃO EM TEMPO REAL */}
      {subTab === "live" && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-6 max-w-3xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Conexão em Tempo Real com @{profile.username}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Exibe automaticamente as 9 publicações mais recentes da conta oficial via Instagram Graph API.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSyncNow}
              disabled={isLoadingStatus}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition cursor-pointer self-start sm:self-center"
            >
              <RotateCwIcon className={`h-3.5 w-3.5 ${isLoadingStatus ? "animate-spin" : ""}`} />
              <span>{isLoadingStatus ? "Sincronizando..." : "Sincronizar Agora"}</span>
            </button>
          </div>

          {liveStatus && (
            <div
              className={`rounded-2xl border p-4 text-xs space-y-2 ${
                liveStatus.isLive
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border-amber-200 bg-amber-50 text-amber-900"
              }`}
            >
              <div className="flex items-center gap-2 font-bold">
                {liveStatus.isLive ? (
                  <CheckIcon className="h-4 w-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertTriangleIcon className="h-4 w-4 text-amber-600 shrink-0" />
                )}
                <span>
                  {liveStatus.isLive
                    ? `Conectado ao vivo (${liveStatus.postsCount} publicações sincronizadas)`
                    : "Feed ao vivo indisponível — exibindo posts de reserva cadastrados"}
                </span>
              </div>

              <div className="text-[11px] opacity-90 space-y-1 pl-6">
                <p>
                  Origem do token:{" "}
                  <strong>
                    {liveStatus.tokenSource === "admin"
                      ? "Painel Administrativo"
                      : liveStatus.tokenSource === "env"
                      ? "Variável de Ambiente (.env)"
                      : "Não configurado"}
                  </strong>
                  {liveStatus.lastSyncAt && (
                    <>
                      {" • "}Última verificação:{" "}
                      {new Date(liveStatus.lastSyncAt).toLocaleString("pt-BR")}
                    </>
                  )}
                </p>
                {!liveStatus.isLive && liveStatus.errorMessage && (
                  <p className="font-mono text-[11px] bg-white/70 border border-amber-200 rounded-lg p-2 mt-1">
                    {liveStatus.errorCode ? `[Meta ${liveStatus.errorCode}] ` : ""}
                    {liveStatus.errorMessage}
                  </p>
                )}
                {liveStatus.isSessionInvalid && (
                  <p className="pt-1 font-medium">
                    A sessão do token atual foi invalidada pela Meta (ex.: troca de senha ou expiração de segurança). Gere um novo token no Meta for Developers e cole abaixo.
                  </p>
                )}
              </div>
            </div>
          )}

          {actionFeedback && (
            <div
              className={`rounded-2xl border p-3.5 text-xs font-medium flex items-center gap-2 ${
                actionFeedback.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-rose-200 bg-rose-50 text-rose-800"
              }`}
            >
              {actionFeedback.type === "success" ? (
                <CheckIcon className="h-4 w-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertTriangleIcon className="h-4 w-4 text-rose-600 shrink-0" />
              )}
              <span>{actionFeedback.text}</span>
            </div>
          )}

          <form onSubmit={handleSaveToken} className="space-y-3 pt-2 border-t border-slate-100">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
              Atualizar Access Token do Instagram (IGAA ou EAA)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <input
                  type={showToken ? "text" : "password"}
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  placeholder="Cole aqui o novo Access Token gerado no Meta for Developers..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 pr-10 text-xs font-mono text-slate-900 focus:border-brand-sea focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowToken(!showToken)}
                  aria-label={showToken ? "Ocultar token" : "Exibir token"}
                  className="absolute right-2.5 top-2 text-slate-500 hover:text-slate-700 p-1 cursor-pointer"
                >
                  {showToken ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                </button>
              </div>
              <button
                type="submit"
                disabled={isSubmittingToken || !tokenInput.trim()}
                className="px-5 py-2.5 rounded-xl bg-brand-deep hover:bg-brand-tide disabled:opacity-50 text-white text-xs font-bold transition cursor-pointer shrink-0"
              >
                {isSubmittingToken ? "Validando..." : "Testar e Conectar"}
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
              <span>
                O token é validado imediatamente na Meta API e salvo com segurança apenas no servidor.
              </span>
              {liveStatus?.isLive && (
                <button
                  type="button"
                  onClick={handleRefreshToken}
                  disabled={isSubmittingToken}
                  className="font-semibold text-brand-sea hover:underline cursor-pointer"
                >
                  Estender validade (+60 dias)
                </button>
              )}
            </div>
          </form>

          {liveStatus?.isLive && liveStatus.videoPosts && liveStatus.videoPosts.length > 0 && (
            <div className="pt-5 border-t border-slate-100 space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  Reels & Vídeos das 9 Últimas Postagens ({liveStatus.videoPosts.length})
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Reels com áudio original já reproduzem automaticamente no hover e no modal. Nos Reels em que a Meta omite o arquivo por conter música licenciada, você pode anexar o MP4 abaixo para ativar a reprodução no site.
                </p>
              </div>

              <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl overflow-hidden">
                {liveStatus.videoPosts.map((vp) => (
                  <div key={vp.id} className="p-4 bg-white space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {vp.caption ? vp.caption.slice(0, 75) : `Reel ${vp.id}`}
                        </p>
                        <a
                          href={vp.permalink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] font-mono text-brand-sea hover:underline break-all"
                        >
                          {vp.permalink}
                        </a>
                      </div>

                      <span
                        className={`text-[11px] font-semibold shrink-0 ${
                          vp.hasMetaVideo || vp.overrideVideoUrl
                            ? "text-emerald-700"
                            : "text-amber-700"
                        }`}
                      >
                        {vp.hasMetaVideo
                          ? "Liberado via Meta API"
                          : vp.overrideVideoUrl
                          ? "MP4 manual vinculado"
                          : "Sem vídeo na Meta (áudio licenciado)"}
                      </span>
                    </div>

                    {!vp.hasMetaVideo && (
                      <ImageUploader
                        label="Arquivo MP4 do Reel (opcional)"
                        value={vp.overrideVideoUrl}
                        onChange={(url) => void handleSaveVideoOverride(vp.id, url)}
                        placeholder="/uploads/reel.mp4 ou https://..."
                        helperText="Envie o MP4 sem precisar de áudio externo para reproduzir no hover e no player do modal."
                        previewHeightClass="h-36"
                        videoOnly
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUB-ABA 1: PERFIL */}
      {subTab === "profile" && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5 max-w-3xl">
          <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
            Informações do Perfil do Instagram
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Nome de Usuário (@)
              </label>
              <input
                type="text"
                value={profile.username}
                onChange={(e) => handleUpdateProfile("username", e.target.value)}
                placeholder="entreasilhas"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-sea focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Nome de Exibição
              </label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => handleUpdateProfile("name", e.target.value)}
                placeholder="E N T R E   A S   I L H A S"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-sea focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Contador de Seguidores (Texto)
              </label>
              <input
                type="text"
                value={profile.followers}
                onChange={(e) => handleUpdateProfile("followers", e.target.value)}
                placeholder="108 mil"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-sea focus:outline-none font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Contador de Publicações
              </label>
              <input
                type="text"
                value={profile.postsCount}
                onChange={(e) => handleUpdateProfile("postsCount", e.target.value)}
                placeholder="2.500+"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-sea focus:outline-none font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Biografia do Instagram
            </label>
            <textarea
              rows={3}
              value={profile.bio}
              onChange={(e) => handleUpdateProfile("bio", e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-sea focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Localização
            </label>
            <input
              type="text"
              value={profile.location}
              onChange={(e) => handleUpdateProfile("location", e.target.value)}
              placeholder="Salvador / Baía de Todos-os-Santos, BA"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-sea focus:outline-none"
            />
          </div>

          <ImageUploader
            label="Avatar / Foto do Perfil"
            value={profile.avatarUrl}
            onChange={(url) => handleUpdateProfile("avatarUrl", url)}
            previewHeightClass="h-28 w-28"
          />
        </div>
      )}

      {/* SUB-ABA 2: POSTS CURADOS */}
      {subTab === "posts" && (
        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Posts ({posts.length})
              </span>
              <button
                type="button"
                onClick={handleAddPost}
                className="text-xs text-brand-sea hover:underline font-bold"
              >
                + Novo Post
              </button>
            </div>

            <div className="space-y-2">
              {posts.map((post, idx) => {
                const isSelected = idx === selectedPostIndex;
                return (
                  <div
                    key={post.id || idx}
                    onClick={() => setSelectedPostIndex(idx)}
                    className={[
                      "flex items-center justify-between gap-2 p-3 rounded-2xl border transition cursor-pointer",
                      isSelected
                        ? "bg-cyan-50/80 border-cyan-400 shadow-sm"
                        : "bg-white border-slate-200 hover:border-slate-300"
                    ].join(" ")}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-800 truncate">
                        Post #{idx + 1}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {post.caption}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeletePost(idx);
                      }}
                      aria-label="Excluir post"
                      className="p-1 text-rose-400 hover:text-rose-600 shrink-0 cursor-pointer"
                    >
                      <CloseIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {currentPost && (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
              <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
                Editando Post #{selectedPostIndex + 1}
              </h3>

              <ImageUploader
                label="Imagem do Post"
                value={currentPost.image}
                onChange={(url) => handleUpdatePost("image", url)}
                helperText="Imagem quadrada (1:1) com boa definição."
                previewHeightClass="h-48"
              />

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                  Legenda do Post
                </label>
                <textarea
                  rows={4}
                  value={currentPost.caption}
                  onChange={(e) => handleUpdatePost("caption", e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-sea focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                    Curtidas (Número)
                  </label>
                  <input
                    type="number"
                    value={currentPost.likes}
                    onChange={(e) => handleUpdatePost("likes", Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                    Comentários (Número)
                  </label>
                  <input
                    type="number"
                    value={currentPost.comments}
                    onChange={(e) => handleUpdatePost("comments", Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                    Data Relativa
                  </label>
                  <input
                    type="text"
                    value={currentPost.date}
                    onChange={(e) => handleUpdatePost("date", e.target.value)}
                    placeholder="Ex: Há 2 dias"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                    Localização da Foto
                  </label>
                  <input
                    type="text"
                    value={currentPost.location}
                    onChange={(e) => handleUpdatePost("location", e.target.value)}
                    placeholder="Ilha dos Frades, Bahia"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
