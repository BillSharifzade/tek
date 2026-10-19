import { cn } from "@/lib/cn";

/** id ролика YouTube из ссылки любого вида (watch?v=, youtu.be/, /embed/, /shorts/, /live/); не YouTube — null. */
export function youtubeId(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtu.be") return u.pathname.slice(1).split("/")[0] || null;
    if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
      if (u.searchParams.get("v")) return u.searchParams.get("v");
      const m = u.pathname.match(/^\/(?:embed|shorts|live|v)\/([\w-]{6,})/);
      return m ? m[1] : null;
    }
  } catch {
    /* not a URL */
  }
  return null;
}

function YoutubeEmbed({ id, title }: { id: string; title: string }) {
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-[10px] bg-black">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0`}
        title={title}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        className="absolute inset-0 h-full w-full border-0"
      />
    </div>
  );
}

/**
 * Видео проекта / новости: ролики YouTube — плеером (один — на всю ширину, несколько — по два в ряд),
 * остальные ссылки — кнопками «Смотреть видео».
 */
export function VideoList({ urls, title, className }: { urls: string[]; title: string; className?: string }) {
  const embeds = urls.map((url) => ({ url, id: youtubeId(url) })).filter((v): v is { url: string; id: string } => v.id !== null);
  const links = urls.filter((url) => youtubeId(url) === null);
  if (embeds.length + links.length === 0) return null;
  return (
    <div className={cn("flex flex-col gap-[20px]", className)}>
      {embeds.length > 0 ? (
        <div className={cn("grid grid-cols-1 gap-[20px]", embeds.length > 1 && "md:grid-cols-2")}>
          {embeds.map((v, i) => (
            <YoutubeEmbed key={v.url} id={v.id} title={embeds.length > 1 ? `Видео ${i + 1}: ${title}` : `Видео: ${title}`} />
          ))}
        </div>
      ) : null}
      {links.length > 0 ? (
        <div className="flex flex-wrap gap-[12px]">
          {links.map((url, i) => (
            <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="inline-flex h-[54px] items-center rounded-[7px] bg-brand px-[24px] text-[16px] font-medium leading-[24px] transition-colors hover:bg-brand-hover">
              {links.length > 1 ? `Смотреть видео ${i + 1}` : "Смотреть видео"}
            </a>
          ))}
        </div>
      ) : null}
    </div>
  );
}
