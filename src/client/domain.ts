export const emotions = ["joy", "anger", "sadness", "fun"] as const;
export type Emotion = (typeof emotions)[number];
export type MessageMode = "auto" | "manual";

export type EmotionCardData = {
  emotion: Emotion;
  title: string;
  situation: string;
  feeling: string;
  request: string;
  message: string;
  messageMode: MessageMode;
};

export const emotionDetails: Record<Emotion, { label: string; color: string }> = {
  joy: { label: "喜", color: "#d8a52d" },
  anger: { label: "怒", color: "#a92948" },
  sadness: { label: "哀", color: "#168c96" },
  fun: { label: "楽", color: "#62963f" },
};

export const examples = {
  main: "付き合ってまだ２週間なのに、もう私ばっかり好きみたいでしんどい。",
  reply:
    "返信が来ないと、忙しいのかなと思いつつ不安になる。遅くなる時は一言教えてもらえたらうれしい。",
};

const keywords: Record<Emotion, RegExp> = {
  joy: /うれし|嬉し|ありがとう|幸せ|よかった|喜ん/u,
  anger: /腹が立|イライラ|怒り|むかつ|許せな|腹立/u,
  sadness: /寂し|さみし|悲し|不安|つら|辛い|返信が来ない|返事が来ない|しんど/u,
  fun: /楽しい|楽しかっ|面白|おもしろ|わくわく|ワクワク|笑った/u,
};

export function countCharacters(value: string): number {
  return Array.from(value).length;
}

export function limitCharacters(value: string, limit: number): string {
  return Array.from(value).slice(0, limit).join("");
}

export function createEmptyCards(): Record<Emotion, EmotionCardData> {
  return Object.fromEntries(
    emotions.map((emotion) => [
      emotion,
      {
        emotion,
        title: "",
        situation: "",
        feeling: "",
        request: "",
        message: "",
        messageMode: "auto",
      },
    ]),
  ) as Record<Emotion, EmotionCardData>;
}

export function composeMessage(card: EmotionCardData): string {
  return [card.situation, card.feeling, card.request]
    .map((part) => part.trim())
    .filter(Boolean)
    .join("\n");
}

export function analyzeText(value: string): Record<Emotion, EmotionCardData> {
  const cards = createEmptyCards();
  const sentences = value
    .split(/(?<=[。！？!?])\s*|\r?\n+/u)
    .map((sentence) => sentence.trim())
    .filter(Boolean);

  for (const sentence of sentences) {
    for (const emotion of emotions) {
      if (keywords[emotion].test(sentence)) {
        cards[emotion].feeling = [cards[emotion].feeling, sentence]
          .filter(Boolean)
          .join("\n");
      }
    }
  }

  return cards;
}
