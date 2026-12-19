import { NextResponse } from "next/server";
import { isRequestAuthenticated } from "@/lib/admin-auth";
import {
  clearStoredInstagramAuth,
  getInstagramStatus,
  refreshStoredInstagramToken,
  saveAndValidateInstagramToken,
  saveInstagramVideoOverride
} from "@/lib/instagram-service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isRequestAuthenticated(request)) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const forceRefresh = searchParams.get("refresh") === "1";
  const status = await getInstagramStatus({ forceRefresh });
  return NextResponse.json(status);
}

export async function POST(request: Request) {
  if (!isRequestAuthenticated(request)) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { action, token, postId, videoUrl } = body as {
      action?: string;
      token?: string;
      postId?: string;
      videoUrl?: string;
    };

    if (action === "save-token") {
      if (!token) {
        return NextResponse.json(
          { error: "Informe o Access Token antes de salvar." },
          { status: 400 }
        );
      }
      const result = await saveAndValidateInstagramToken(token);
      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      return NextResponse.json({
        success: true,
        message: "Token validado e conectado com sucesso ao Instagram!",
        status: result.status
      });
    }

    if (action === "refresh-token") {
      const result = await refreshStoredInstagramToken();
      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      return NextResponse.json({
        success: true,
        message: "Token renovado por mais 60 dias com sucesso!",
        status: result.status
      });
    }

    if (action === "test-sync") {
      const status = await getInstagramStatus({ forceRefresh: true });
      return NextResponse.json({
        success: status.isLive,
        message: status.isLive
          ? `Sincronização concluída: ${status.postsCount} publicações carregadas em tempo real.`
          : status.errorMessage || "Não foi possível carregar posts ao vivo.",
        status
      });
    }

    if (action === "clear-token") {
      clearStoredInstagramAuth();
      const status = await getInstagramStatus({ forceRefresh: true });
      return NextResponse.json({
        success: true,
        message: "Token salvo no painel removido. O sistema usará a variável de ambiente se configurada.",
        status
      });
    }

    if (action === "save-video-override") {
      if (!postId) {
        return NextResponse.json(
          { error: "Informe o identificador do post de vídeo." },
          { status: 400 }
        );
      }
      const result = await saveInstagramVideoOverride(postId, videoUrl || "");
      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      return NextResponse.json({
        success: true,
        message: videoUrl
          ? "Vídeo MP4 vinculado com sucesso ao Reel!"
          : "Vídeo personalizado removido com sucesso.",
        status: result.status
      });
    }

    return NextResponse.json({ error: "Ação inválida." }, { status: 400 });
  } catch {
    return NextResponse.json(
      { error: "Erro ao processar solicitação da integração Instagram." },
      { status: 500 }
    );
  }
}
