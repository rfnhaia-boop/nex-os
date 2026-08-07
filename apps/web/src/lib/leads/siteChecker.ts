import 'server-only';

export interface SiteCheckResult {
  url: string;
  reachable: boolean;
  statusCode: number | null;
  title: string | null;
}

function extractTitle(html: string): string | null {
  const match = html.match(/<title[^>]*>([^<]*)<\/title>/i);
  return match ? match[1].trim().slice(0, 200) : null;
}

// Verificação HTTP direta — mesmo princípio do scraper de Instagram: dado real
// por checagem própria, não por a IA "achar" que existe. Nunca lança (retorna
// reachable:false) pra não travar a geração da análise se o site cair ou
// bloquear o fetch.
export async function checkSiteExists(url: string): Promise<SiteCheckResult> {
  const normalizedUrl = /^https?:\/\//.test(url) ? url : `https://${url}`;

  try {
    const res = await fetch(normalizedUrl, {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(10_000),
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; NEXCoreBot/1.0)' },
    });

    if (!res.ok) {
      return { url: normalizedUrl, reachable: false, statusCode: res.status, title: null };
    }

    const html = await res.text();
    return { url: normalizedUrl, reachable: true, statusCode: res.status, title: extractTitle(html) };
  } catch {
    return { url: normalizedUrl, reachable: false, statusCode: null, title: null };
  }
}

export function formatSiteCheckForPrompt(result: SiteCheckResult): string {
  if (!result.reachable) {
    return `[DADOS REAIS DO SITE — verificação HTTP direta, 100% confiável]\nO endereço ${result.url} foi checado diretamente e NÃO respondeu (site fora do ar, domínio incorreto ou inexistente). Trate como "site não confirmado" — não presuma que existe.`;
  }

  return `[DADOS REAIS DO SITE — verificação HTTP direta, 100% confiável, pode ser reportado como fato]\nURL: ${result.url}\nStatus: respondeu com sucesso (HTTP ${result.statusCode}).\nTítulo da página: ${result.title || '(não encontrado)'}\nNota: isso confirma que o site existe e está no ar — não confirma conteúdo além do título. Não invente galeria, formulário ou outras seções que você não viu na busca de verdade.`;
}
