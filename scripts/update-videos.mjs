// 유튜브 채널의 공개 RSS에서 최신 영상을 읽어 videos.json을 갱신합니다.
// API 키가 필요 없습니다. GitHub Actions가 정해진 시간마다 실행합니다.
import { readFile, writeFile } from "node:fs/promises";

const CHANNEL_ID = "UCoBF31a-MMfWuARZ-SDl_dw";
const FILE = new URL("../videos.json", import.meta.url);
const KEEP = 60;

const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");

const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`);
if (!res.ok) throw new Error(`유튜브 RSS를 읽지 못했습니다 (${res.status})`);
const xml = await res.text();

const fresh = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
  id: e.match(/<yt:videoId>(.*?)<\/yt:videoId>/)?.[1],
  title: decode(e.match(/<title>(.*?)<\/title>/)?.[1] ?? ""),
  published: e.match(/<published>(.*?)<\/published>/)?.[1] ?? "",
})).filter((v) => v.id);

if (!fresh.length) throw new Error("RSS에 영상이 없습니다. 파일을 바꾸지 않습니다.");

let old = [];
try { old = JSON.parse(await readFile(FILE, "utf8")).videos ?? []; } catch {}

const seen = new Set(fresh.map((v) => v.id));
const videos = [...fresh, ...old.filter((v) => !seen.has(v.id))]
  .sort((a, b) => String(b.published).localeCompare(String(a.published)))
  .slice(0, KEEP);

const before = JSON.stringify(old);
if (JSON.stringify(videos) === before) {
  console.log("새 영상이 없습니다.");
} else {
  await writeFile(FILE, JSON.stringify({ updated: new Date().toISOString(), videos }, null, 2) + "\n");
  console.log(`videos.json 갱신: ${videos.length}개 (최신: ${videos[0].title})`);
}
