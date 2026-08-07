import 'server-only';

const ACTOR = 'apify~instagram-profile-scraper';

export interface InstagramPostData {
  caption: string;
  hashtags: string[];
  type: string;
}

export interface InstagramProfileData {
  username: string;
  fullName: string;
  biography: string;
  followersCount: number;
  followsCount: number;
  postsCount: number;
  isPrivate: boolean;
  isVerified: boolean;
  isBusinessAccount: boolean;
  businessCategoryName: string | null;
  latestPosts: InstagramPostData[];
}

function extractUsername(url: string): string | null {
  const match = url.match(/instagram\.com\/([a-zA-Z0-9._]+)\/?/);
  return match ? match[1] : null;
}

function normalizePost(post: Record<string, unknown>): InstagramPostData {
  return {
    caption: String(post.caption ?? '').trim(),
    hashtags: Array.isArray(post.hashtags) ? post.hashtags.map(String) : [],
    type: String(post.type ?? ''),
  };
}

function normalize(item: Record<string, unknown>): InstagramProfileData {
  const rawPosts = Array.isArray(item.latestPosts) ? item.latestPosts : [];
  return {
    username: String(item.username ?? ''),
    fullName: String(item.fullName ?? ''),
    biography: String(item.biography ?? ''),
    followersCount: Number(item.followersCount ?? 0),
    followsCount: Number(item.followsCount ?? 0),
    postsCount: Number(item.postsCount ?? 0),
    isPrivate: Boolean(item.private ?? false),
    isVerified: Boolean(item.verified ?? false),
    isBusinessAccount: Boolean(item.isBusinessAccount ?? false),
    businessCategoryName: item.businessCategoryName ? String(item.businessCategoryName) : null,
    latestPosts: rawPosts
      .filter((p): p is Record<string, unknown> => typeof p === 'object' && p !== null)
      .map(normalizePost)
      .filter((p) => p.caption.length > 0)
      .slice(0, 8),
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
        // O actor roda de verdade (não é cache) e costuma levar 30-40s —
        // 30s estava cortando a resposta antes de terminar, fazendo a
        // análise reportar "não retornado" mesmo com o scraper funcionando.
        signal: AbortSignal.timeout(70_000),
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

  const postsBlock = profile.latestPosts.length > 0
    ? profile.latestPosts
        .map((p, i) => {
          const caption = p.caption.length > 300 ? `${p.caption.slice(0, 300)}...` : p.caption;
          const tags = p.hashtags.length > 0 ? ` [hashtags: ${p.hashtags.slice(0, 8).join(', ')}]` : '';
          return `  ${i + 1}. (${p.type || 'post'}) "${caption}"${tags}`;
        })
        .join('\n')
    : '  (nenhuma legenda de post disponível pra leitura)';

  return `[DADOS REAIS DO INSTAGRAM — via scraping oficial, não pesquisa, 100% confiável, pode ser reportado como fato]
Usuário: @${profile.username}${profile.isVerified ? ' (verificado)' : ''}
Nome exibido: ${profile.fullName || '(não informado)'}
Seguidores: ${profile.followersCount}
Seguindo: ${profile.followsCount}
Publicações: ${profile.postsCount}
Conta comercial: ${profile.isBusinessAccount ? `sim${profile.businessCategoryName ? ` (categoria: ${profile.businessCategoryName})` : ''}` : 'não'}
Bio: ${profile.biography || '(vazia)'}

Legendas reais dos posts mais recentes (leia o conteúdo, não só a existência — isso mostra o tipo de conteúdo, tom de voz e temas que a empresa realmente posta):
${postsBlock}

Use essas legendas pra avaliar de verdade o critério Instagram e Comunicação: que tipo de conteúdo é (produto pronto? bastidor? depoimento?), qual o tom (institucional? pessoal?), se usa hashtag estratégica, se tem call-to-action. Não invente conteúdo que não está nas legendas acima.`;
}
