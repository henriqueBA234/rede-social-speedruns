export function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const millis = ms % 1000;

  if (hours > 0) {
    return `${hours}h ${minutes.toString().padStart(2, "0")}m ${seconds.toString().padStart(2, "0")}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds.toString().padStart(2, "0")}s ${millis.toString().padStart(3, "0")}ms`;
  }
  return `${seconds}s ${millis.toString().padStart(3, "0")}ms`;
}

export function timeAgo(date: string): string {
  const now = new Date();
  const d = new Date(date);
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffH = Math.floor(diffMin / 60);
  const diffD = Math.floor(diffH / 24);

  if (diffMin < 1) return "agora";
  if (diffMin < 60) return `${diffMin}min`;
  if (diffH < 24) return `${diffH}h`;
  if (diffD < 30) return `${diffD}d`;
  return d.toLocaleDateString("pt-BR");
}

export function extractVideoId(url: string): { platform: string; id: string } | null {
  // YouTube
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch) return { platform: "youtube", id: ytMatch[1] };

  // Twitch clips
  const twitchClip = url.match(/clips\.twitch\.tv\/([a-zA-Z0-9_-]+)/);
  if (twitchClip) return { platform: "twitch", id: twitchClip[1] };

  return null;
}

export function getVideoEmbedUrl(url: string): string | null {
  const info = extractVideoId(url);
  if (!info) return null;
  if (info.platform === "youtube") return `https://www.youtube.com/embed/${info.id}`;
  return null;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}
