import { describe, expect, it } from "vitest";
import {
  analyzeText,
  composeMessage,
  countCharacters,
  createEmptyCards,
  emotions,
  limitCharacters,
} from "../src/client/domain";

describe("local card domain", () => {
  it("counts and limits Unicode code points without splitting surrogate pairs", () => {
    const text = "あ😀い";
    expect(countCharacters(text)).toBe(3);
    expect(limitCharacters(text, 2)).toBe("あ😀");
  });

  it("starts with four independent empty cards and composes only supplied fields", () => {
    const cards = createEmptyCards();
    expect(Object.keys(cards)).toEqual(emotions);
    expect(composeMessage({
      ...cards.sadness,
      situation: "次に会う日を決める時",
      feeling: "少し不安になる",
      request: "",
    })).toBe("次に会う日を決める時\n少し不安になる");
  });

  it("uses explicit keywords while preserving the original sentence", () => {
    const cards = analyzeText("返信が来ないと不安になる。昨日は楽しかった！");
    expect(cards.sadness.feeling).toBe("返信が来ないと不安になる。");
    expect(cards.fun.feeling).toBe("昨日は楽しかった！");
    expect(cards.joy.feeling).toBe("");
  });

  it("does not invent a card when no supported emotion keyword is present", () => {
    const cards = analyzeText("土曜日に会う予定です。");
    expect(Object.values(cards).every((card) => card.feeling === "")).toBe(true);
  });
});
