import { DurableObject } from "cloudflare:workers";

/**
 * アクセスカウンター。
 * 1つのインスタンスだけで数えるので、キリ番がちゃんと1人にだけ出る。
 * リロードでも回る（平成の伝統）。
 */
export class Counter extends DurableObject {
  async hit(): Promise<number> {
    const n = ((await this.ctx.storage.get<number>("n")) ?? 776) + 1;
    await this.ctx.storage.put("n", n);
    return n;
  }
}

/** キリ番か？ 100の倍数、ゾロ目（777, 1111…）、連番（1234, 12345…） */
export function isKiriban(n: number): boolean {
  const s = String(n);
  if (n % 100 === 0) return true;
  if (s.length >= 3 && /^(\d)\1+$/.test(s)) return true;
  if (s.length >= 4 && "1234567890".includes(s)) return true;
  return false;
}
