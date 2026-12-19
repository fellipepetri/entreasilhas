"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  INSTAGRAM_PROFILE,
  CURATED_INSTAGRAM_POSTS,
  type InstagramPost,
  type InstagramProfile
} from "@/data/instagram";
import { InstagramModal } from "@/components/home/instagram-modal";
import {
  ArrowUpRightIcon,
  CheckIcon,
  FilmIcon,
  InstagramIcon,
  MapPinIcon
} from "@/components/ui/icons";

function HeartIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </svg>
  );
}

function CommentIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M21.99 4c0-1.1-.89-2-1.99-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4-.01-18z" />
    </svg>
  );
}

function VerifiedBadge() {
  return (
    <span
      className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-brand-sea text-white"
      title="Perfil Oficial Entre as Ilhas"
      aria-label="Verificado"
    >
      <CheckIcon className="w-2.5 h-2.5" />
    </span>
  );
}

function renderCaptionWithHashtags(caption: string) {
  const parts = caption.split(/(\s+)/);
  return parts.map((part, i) => {
    if (part.startsWith("#") || part.startsWith("@")) {
      return (
        <span key={i} className="text-brand-tide font-semibold">
          {part}
        </span>
      );
    }
    return part;
  });
}

interface InstagramPostCardProps {
  post: InstagramPost;
  username: string;
  isModalOpen: boolean;
  hasFailedVideo: boolean;
  onVideoError: (id: string) => void;
  onOpenModal: () => void;
}

function InstagramPostCard({
  post,
  username,
  isModalOpen,
  hasFailedVideo,
  onVideoError,
  onOpenModal
}: InstagramPostCardProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const hasPlayableVideo = post.mediaType === "VIDEO" && Boolean(post.videoUrl) && !hasFailedVideo;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !hasPlayableVideo) return;

    if (isHovered && !isModalOpen) {
      video.muted = true;
      video.defaultMuted = true;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // navegador bloqueou ou stream ainda carregando
        });
      }
    } else {
      video.pause();
      if (video.readyState > 0) {
        try {
          video.currentTime = 0;
        } catch {
          // ignore
        }
      }
    }
  }, [hasPlayableVideo, isHovered, isModalOpen]);

  return (
    <article
      onClick={() => {
        setIsHovered(false);
        onOpenModal();
      }}
      onMouseEnter={() => {
        if (hasPlayableVideo) {
          setIsHovered(true);
          const video = videoRef.current;
          if (video && !isModalOpen) {
            video.muted = true;
            video.defaultMuted = true;
            void video.play().catch(() => {});
          }
        }
      }}
      onMouseMove={() => {
        if (hasPlayableVideo && !isHovered) {
          setIsHovered(true);
        }
      }}
      onMouseLeave={() => {
        setIsHovered(false);
      }}
      className="group flex flex-col justify-between cursor-pointer"
    >
      {/* Moldura da Mídia */}
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-slate-100 border border-slate-200/70">
        <Image
          src={post.image}
          alt={post.caption ? post.caption.slice(0, 80) : `Publicação de @${username}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {hasPlayableVideo && (
          <video
            ref={videoRef}
            src={post.videoUrl}
            poster={post.image}
            muted
            loop
            playsInline
            preload="auto"
            onError={() => onVideoError(post.id)}
            className={`absolute inset-0 z-[5] w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-105 pointer-events-none ${
              isHovered && !isModalOpen ? "opacity-100" : "opacity-0"
            }`}
          />
        )}

        {/* Indicador discreto apenas quando for vídeo */}
        {post.mediaType === "VIDEO" && (
          <div className="absolute top-3 right-3 z-10 flex items-center gap-1 rounded-full bg-slate-950/70 px-2.5 py-1 text-[11px] font-semibold text-white">
            <FilmIcon className="w-3.5 h-3.5" />
            <span>Reels</span>
          </div>
        )}

        {/* Overlay ao passar o mouse */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5 text-white z-20">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-4 font-semibold text-sm">
              <span className="flex items-center gap-1.5 text-white">
                <HeartIcon className="w-4 h-4" />
                {post.likes.toLocaleString("pt-BR")}
              </span>
              <span className="flex items-center gap-1.5 text-cyan-200">
                <CommentIcon className="w-4 h-4" />
                {post.comments.toLocaleString("pt-BR")}
              </span>
            </div>

            <a
              href={post.permalink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition"
              title="Abrir no Instagram"
              aria-label="Abrir no Instagram"
            >
              <ArrowUpRightIcon className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Informações e Legenda */}
      <div className="mt-4 flex flex-col justify-between flex-1">
        <div>
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span className="font-semibold text-brand-deep">@{username}</span>
            <span className="text-[11px] text-slate-500">{post.date}</span>
          </div>

          <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed line-clamp-3">
            {renderCaptionWithHashtags(post.caption)}
          </p>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 truncate max-w-[175px]">
            <MapPinIcon className="w-3.5 h-3.5 text-brand-sea shrink-0" />
            <span className="truncate">{post.location}</span>
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsHovered(false);
              onOpenModal();
            }}
            className="font-bold text-brand-sea hover:text-brand-deep transition cursor-pointer"
          >
            Ver publicação
          </button>
        </div>
      </div>
    </article>
  );
}

interface InstagramSectionProps {
  data?: {
    profile?: InstagramProfile;
    curatedPosts?: InstagramPost[];
  };
}

export function InstagramSection({ data }: InstagramSectionProps = {}) {
  const [liveFeed, setLiveFeed] = useState<{
    profile?: InstagramProfile;
    posts?: InstagramPost[];
  } | null>(null);
  const [selectedPostIndex, setSelectedPostIndex] = useState<number | null>(null);
  const [failedVideoIds, setFailedVideoIds] = useState<Record<string, boolean>>({});

  const profile = liveFeed?.profile || data?.profile || INSTAGRAM_PROFILE;
  const visiblePosts = (
    liveFeed?.posts && liveFeed.posts.length > 0
      ? liveFeed.posts
      : data?.curatedPosts && data.curatedPosts.length > 0
      ? data.curatedPosts
      : CURATED_INSTAGRAM_POSTS
  ).slice(0, 9);

  const handleCloseModal = () => setSelectedPostIndex(null);
  const handlePrevModal = () => {
    setSelectedPostIndex((prev) =>
      prev !== null && prev > 0 ? prev - 1 : visiblePosts.length - 1
    );
  };
  const handleNextModal = () => {
    setSelectedPostIndex((prev) =>
      prev !== null && prev < visiblePosts.length - 1 ? prev + 1 : 0
    );
  };

  useEffect(() => {
    let active = true;
    let lastLoadedAt = 0;

    async function loadFeed() {
      try {
        const res = await fetch("/api/instagram", { cache: "no-store" });
        if (res.ok && active) {
          const feedData = await res.json();
          lastLoadedAt = Date.now();
          if (
            (feedData.posts && Array.isArray(feedData.posts) && feedData.posts.length > 0) ||
            feedData.profile
          ) {
            setLiveFeed({
              profile: feedData.profile,
              posts: Array.isArray(feedData.posts) ? feedData.posts.slice(0, 9) : undefined
            });
          }
        }
      } catch (err) {
        console.warn("Utilizando feed curado do Instagram:", err);
      }
    }

    loadFeed();

    const handleVisibility = () => {
      if (document.visibilityState === "visible" && Date.now() - lastLoadedAt > 60_000) {
        loadFeed();
      }
    };

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        loadFeed();
      }
    }, 60_000);

    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return (
    <section id="instagram" className="scroll-mt-20 lg:scroll-mt-24 relative overflow-hidden bg-white py-24 sm:py-28">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
        {/* Cabeçalho da Seção */}
        <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between border-b border-slate-200/80 pb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-sea mb-3">
              Instagram Oficial
            </p>

            <h2 className="font-display text-[clamp(2.2rem,5.5vw,3.6rem)] font-bold tracking-tight text-brand-deep leading-[1.08]">
              Últimos posts de <span className="text-brand-sea">@{profile.username}</span>
            </h2>

            <p className="mt-3 max-w-2xl text-base sm:text-lg leading-relaxed text-slate-600">
              Acompanhe as saídas de lancha, condições de maré, enseadas e registros reais na Baía de Todos-os-Santos.
            </p>
          </div>

          {/* Perfil + Botão Seguir */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 border-t sm:border-t-0 sm:border-l border-slate-200 pt-4 sm:pt-0 sm:pl-6">
            <a
              href={profile.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3.5 group"
            >
              <div className="relative w-12 h-12 rounded-full overflow-hidden bg-slate-50 border border-slate-200 p-1">
                <Image
                  src={profile.avatarUrl}
                  alt={profile.name}
                  fill
                  sizes="48px"
                  className="object-contain p-1"
                />
              </div>

              <div>
                <div className="flex items-center gap-1.5">
                  <p className="font-bold text-sm text-brand-deep group-hover:text-brand-sea transition">
                    @{profile.username}
                  </p>
                  <VerifiedBadge />
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  {profile.followers} seguidores • {profile.postsCount} posts
                </p>
              </div>
            </a>

            <a
              href={profile.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-brand-deep hover:bg-brand-tide px-6 py-2.5 text-sm font-bold text-white transition"
            >
              <InstagramIcon className="w-4 h-4 text-white" />
              <span>Seguir perfil</span>
            </a>
          </div>
        </div>

        {/* Grid Responsivo de Publicações */}
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {visiblePosts.map((post, index) => (
            <InstagramPostCard
              key={post.id}
              post={post}
              username={profile.username}
              isModalOpen={selectedPostIndex !== null}
              hasFailedVideo={Boolean(failedVideoIds[post.id])}
              onVideoError={(id) =>
                setFailedVideoIds((prev) => ({ ...prev, [id]: true }))
              }
              onOpenModal={() => setSelectedPostIndex(index)}
            />
          ))}
        </div>

        {/* Faixa Inferior de Engajamento */}
        <div className="mt-14 rounded-3xl bg-brand-deep p-6 sm:p-8 text-white flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0 text-cyan-300">
              <InstagramIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg text-white">
                Vai navegar com a gente? Marque <span className="text-cyan-300">@entreasilhas</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-200 mt-0.5">
                Compartilhe suas fotos na Baía de Todos-os-Santos para aparecer em nossos destaques.
              </p>
            </div>
          </div>

          <a
            href={profile.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-white hover:bg-slate-100 text-brand-deep font-bold px-7 py-3 text-sm transition"
          >
            <InstagramIcon className="w-4 h-4 text-brand-deep" />
            <span>Acessar @entreasilhas</span>
            <ArrowUpRightIcon className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Modal Interativo */}
      {selectedPostIndex !== null && visiblePosts[selectedPostIndex] && (
        <InstagramModal
          post={visiblePosts[selectedPostIndex]}
          profile={profile}
          currentIndex={selectedPostIndex}
          totalPosts={visiblePosts.length}
          onClose={handleCloseModal}
          onPrev={handlePrevModal}
          onNext={handleNextModal}
        />
      )}
    </section>
  );
}
