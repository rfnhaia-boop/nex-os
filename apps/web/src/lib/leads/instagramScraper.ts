import 'server-only';

const ACTOR = 'apify~instagram-profile-scraper';

export interface InstagramProfileData {
  username: string;
  fullName: string;
  biography: string;
  followersCount: number;
  followsCount: number;
  postsCount: number;
  isPrivate: boolean;
  isVerified: boolean;
}

function extractUsername(url: string): string | null {
  const match = url.match(/instagram\.com\/([a-zA-Z0-9._]+)\/?/);
  return match ? match[1] : null;
}

function normalize(item: Record<string, unknown>): InstagramProfileData {
  return {
    username: String(item.username ?? ''),
    fullName: String(item.fullName ?? ''),
    biography: String(item.biography ?? ''),
    followersCount: Number(item.followersCount ?? 0),
    followsCount: Number(item.followsCount ?? 0),
    postsCount: Number(item.postsCount ?? 0),
    isPrivate: Boolean(item.private ?? false),
    isVerified: Boolean(item.verified ?? false),
  };
}

// Busca dado real de perfil do Instagram via Apify — a pesquisa por Google Search
// (usada em generateAnalysis.ts) não consegue trazer seguidores/posts/bio porque o
// Instagram não expõe esses números pra crawlers de busca. Retorna null (nunca lança)
// pra não travar a geração da análise se o Apify falhar ou o perfil não existir/for privado.
export async function fetchInstagramProfile(instagramUrl: string): Promise<InstagramProfileData | null> {
  const token = process.env.APIFY_TOKEN;
  if (!token) return null;

  const username = extractUsername(instagramUrl);
  if (!username) return null;

  try {
    const res = await fetch(
      `https://api.apify.com/v2/acts/${ACTOR}/run-sync-get-dataset-items?token=${token}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usernames: [username] }),
        signal: AbortSignal.timeout(30_000),
      }
    );
    if (!res.ok) return null;

    const items = (await res.json()) as Record<string, unknown>[];
    if (!Array.isArray(items) || !items[0] || items[0].error) return null;

    return normalize(items[0]);
  } catch {
    return null;
  }
}

export function formatInstagramProfileForPrompt(profile: InstagramProfileData): string {
  if (profile.isPrivate) {
    return `[DADOS REAIS DO INSTAGRAM — via scraping oficial, não pesquisa, 100% confiável]\nPerfil @${profile.username} é PRIVADO — não é possível ver seguidores, posts ou bio publicamente. Isso em si já é um dado relevante: um perfil comercial privado prejudica descoberta e conversão de novos clientes.`;
  }

  return `[DADOS REAIS DO INSTAGRAM — via scraping oficial, não pesquisa, 100% confiável, pode ser reportado como fato]
Usuário: @${profile.username}${profile.isVerified ? ' (verificado)' : ''}
Nome exibido: ${profile.fullName || '(não informado)'}
Seguidores: ${profile.followersCount}
Seguindo: ${profile.followsCount}
Publicações: ${profile.postsCount}
Bio: ${profile.biography || '(vazia)'}`;
}
