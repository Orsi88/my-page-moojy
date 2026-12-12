// Busca a versão mais recente de um projeto no GitHub Releases, na hora do build.
// Se a busca falhar (sem internet, limite da API), a página mostra só o link dos Releases.

// kind: o rótulo vem de src/i18n/ui.ts (projects.downloads.<kind>), no idioma da página.
export type DownloadKind = 'windows' | 'mac' | 'linux' | 'vsix';
export type Download = { kind: DownloadKind; file: string; url: string; size: string };
export type Release = { version: string; url: string; date: Date; downloads: Download[] };

// Tipo do arquivo conforme a extensão; arquivos fora da lista não aparecem.
const kinds: [RegExp, DownloadKind][] = [
  [/\.exe$/i, 'windows'],
  [/\.dmg$/i, 'mac'],
  [/\.AppImage$/i, 'linux'],
  [/\.vsix$/i, 'vsix'],
];

const formatSize = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

// Uma busca por repositório no build inteiro: cada página existe em vários idiomas, e a API do
// GitHub sem token aceita só 60 pedidos por hora.
const cache = new Map<string, Promise<Release | null>>();
export const latestRelease = (repo: string) => {
  if (!cache.has(repo)) cache.set(repo, fetchLatest(repo));
  return cache.get(repo)!;
};

async function fetchLatest(repo: string): Promise<Release | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'static-site-build' },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const downloads: Download[] = [];
    for (const asset of data.assets ?? []) {
      const kind = kinds.find(([re]) => re.test(asset.name));
      if (kind) {
        downloads.push({
          kind: kind[1],
          file: asset.name,
          url: asset.browser_download_url,
          size: formatSize(asset.size),
        });
      }
    }
    // mesma ordem da lista `kinds` (Windows antes da extensão, por exemplo)
    downloads.sort(
      (a, b) =>
        kinds.findIndex(([, k]) => k === a.kind) - kinds.findIndex(([, k]) => k === b.kind),
    );
    return {
      version: data.tag_name,
      url: data.html_url,
      date: new Date(data.published_at),
      downloads,
    };
  } catch {
    return null;
  }
}
