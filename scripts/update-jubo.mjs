// jubo 폴더의 PDF를 읽어 jubo/list.json(주보 목록)을 다시 만듭니다.
// 파일 이름에 날짜 여섯 자리(예: 261025 = 2026년 10월 25일)가 들어 있어야 합니다.
import { readdir, readFile, writeFile } from "node:fs/promises";

const DIR = new URL("../jubo/", import.meta.url);
const items = [];
// 이미 적어 둔 시작 쪽(page)은 그대로 둡니다
let old = [];
try { old = JSON.parse(await readFile(new URL("list.json", DIR), "utf8")).items ?? []; } catch {}
const pageOf = Object.fromEntries(old.filter((o) => o.page).map((o) => [o.file, o.page]));
for (const file of await readdir(DIR)) {
  if (!/\.pdf$/i.test(file)) continue;
  const m = file.match(/(\d{2})(\d{2})(\d{2})(?!\d)/);
  if (!m) { console.log(`날짜를 못 읽어 건너뜀: ${file}`); continue; }
  items.push({ file, date: `20${m[1]}-${m[2]}-${m[3]}`, ...(pageOf[file] ? { page: pageOf[file] } : {}) });
}
items.sort((a, b) => b.date.localeCompare(a.date));
await writeFile(new URL("list.json", DIR), JSON.stringify({ items }, null, 2) + "\n");
console.log(`주보 ${items.length}개 목록을 만들었습니다.`);
