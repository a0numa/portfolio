import { DurableObject } from "cloudflare:workers";

/** 以前は 776 から数え始めていた。その分は本当のアクセスではないので引く */
const OLD_START = 776;

/**
 * アクセスカウンター。0 から数えた本当の数。
 * 1つのインスタンスだけで数えるので、キリ番がちゃんと1人にだけ出る。
 * リロードでも回る（平成の伝統）。
 */
export class Counter extends DurableObject {
  async hit(): Promise<number> {
    const n = ((await this.ctx.storage.get<number>("hits")) ?? (await this.oldHits())) + 1;
    await this.ctx.storage.put("hits", n);
    return n;
  }

  /** 前の版が "n" に保存していた数から、水増し分を引いたもの（最初の1回だけ使う） */
  private async oldHits(): Promise<number> {
    const old = await this.ctx.storage.get<number>("n");
    return old === undefined ? 0 : Math.max(0, old - OLD_START);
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
