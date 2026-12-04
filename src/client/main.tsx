import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { cardFits, downloadCardPng, renderCardSvg } from "./card";
import {
  analyzeText,
  composeMessage,
  countCharacters,
  createEmptyCards,
  emotions,
  examples,
  limitCharacters,
  type Emotion,
  type EmotionCardData,
} from "./domain";
import "./styles.css";

type GuideStep = "write" | "make" | "edit";

const guideSteps: { id: GuideStep; label: string; title: string; description: string }[] = [
  {
    id: "write",
    label: "書く",
    title: "本音をそのまま書き出そう",
    description: "まとまっていなくても大丈夫。まずは今の気持ちを書いてみましょう。",
  },
  {
    id: "make",
    label: "作る",
    title: "気持ちをカードにしよう",
    description: "書いた言葉の中から、喜・怒・哀・楽の気持ちを簡易整理します。",
  },
  {
    id: "edit",
    label: "整える",
    title: "自分の言葉に整えよう",
    description: "内容を自由に編集して、気持ちが伝わるカードに仕上げましょう。",
  },
];

const emotionNames: Record<Emotion, string> = {
  joy: "喜",
  anger: "怒",
  sadness: "哀",
  fun: "楽",
};

function CardArtwork({
  card,
  label,
  className = "",
}: {
  card: EmotionCardData;
  label: string;
  className?: string;
}) {
  return (
    <div
      className={`card-artwork ${className}`}
      role="img"
      aria-label={label}
      dangerouslySetInnerHTML={{ __html: renderCardSvg(card) }}
    />
  );
}

function sampleCard(emotion: Emotion): EmotionCardData {
  const card = createEmptyCards()[emotion];
  return {
    ...card,
    title: `${emotionNames[emotion]}の気持ち`,
    feeling: "ここにあなたの気持ちが入ります。",
    message: "ここにあなたの気持ちが入ります。",
  };
}

function App() {
  const [rawText, setRawText] = useState("");
  const [cards, setCards] = useState(createEmptyCards);
  const [selectedEmotion, setSelectedEmotion] = useState<Emotion>("sadness");
  const [guideStep, setGuideStep] = useState<GuideStep>("write");
  const [age, setAge] = useState("");
  const [occupation, setOccupation] = useState("回答しない");
  const [feedback, setFeedback] = useState("");
  const [request, setRequest] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [savingEmotion, setSavingEmotion] = useState<Emotion | null>(null);
  const [fontReady, setFontReady] = useState(false);
  const composing = useRef(false);
  const rawInput = useRef<HTMLTextAreaElement>(null);
  const cardEditor = useRef<HTMLElement>(null);
  const selectedCard = cards[selectedEmotion];
  const activeGuide = guideSteps.find((step) => step.id === guideStep)!;

  useEffect(() => {
    let active = true;
    void document.fonts.ready.then(() => {
      if (active) setFontReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const setExample = (value: string) => {
    if (rawText.trim() && !window.confirm("入力中の文章を例文で置き換えますか？")) return;
    setRawText(value);
    setError("");
    rawInput.current?.focus();
  };

  const startWriting = () => {
    rawInput.current?.focus();
    rawInput.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const updateRawText = (value: string) => {
    setRawText(composing.current ? value : limitCharacters(value, 1000));
    setError("");
  };

  const organizeText = () => {
    if (!rawText.trim()) {
      setError("本音を書いてから整理してください。");
      return;
    }
    const hasCards = emotions.some((emotion) => {
      const card = cards[emotion];
      return card.title || card.situation || card.feeling || card.request || card.message;
    });
    if (hasCards && !window.confirm("今あるカードを入力内容で置き換えますか？")) return;

    const nextCards = analyzeText(rawText);
    const firstCandidate = emotions.find((emotion) => nextCards[emotion].feeling);
    if (!firstCandidate) {
      setError("気持ちを分類できる言葉が見つかりませんでした。右側でカードを手入力できます。");
      setNotice("");
      return;
    }
    setCards(nextCards);
    setSelectedEmotion(firstCandidate);
    setError("");
    setNotice("キーワードによる簡易整理ができました。内容を確認して、自分の言葉に編集してください。");
    cardEditor.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const updateCard = (field: keyof EmotionCardData, value: string) => {
    setCards((current) => {
      const card = current[selectedEmotion];
      const next = { ...card, [field]: value };
      if (field !== "message" && card.messageMode === "auto") {
        next.message = composeMessage(next);
      }
      if (field === "message") next.messageMode = "manual";
      return { ...current, [selectedEmotion]: next };
    });
    setNotice("");
    setError("");
  };

  const rebuildMessage = () => {
    setCards((current) => {
      const card = current[selectedEmotion];
      return {
        ...current,
        [selectedEmotion]: {
          ...card,
          message: composeMessage(card),
          messageMode: "auto",
        },
      };
    });
    setError("");
  };

  const saveCard = async (card: EmotionCardData) => {
    setSavingEmotion(card.emotion);
    setError("");
    setNotice("");
    try {
      await downloadCardPng(card);
      setNotice(`${emotionNames[card.emotion]}のカード画像を作成しました。`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "カード画像を保存できませんでした。");
    } finally {
      setSavingEmotion(null);
    }
  };

  const ageNumber = age.trim() === "" ? null : Number(age);
  const ageIsValid =
    ageNumber === null || (Number.isInteger(ageNumber) && ageNumber >= 0 && ageNumber <= 120);

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <a className="brand" href="#top" aria-label="真剣愛 マジラブ ホーム">
            <span className="brand-mark" aria-hidden="true">♥</span>
            <span><strong>真剣愛</strong><small>マジラブ</small></span>
          </a>
          <a className="outline-button" href="#creation">カードを作る</a>
        </div>
      </header>

      <main id="top" data-font-ready={fontReady}>
        <div className="container">
          <section className="howto panel" aria-labelledby="howto-heading">
            <div className="howto-copy">
              <h2 id="howto-heading">使い方</h2>
              <h3>{activeGuide.title}</h3>
              <p>{activeGuide.description}</p>
              <button className="text-link" type="button" onClick={() => setExample(examples.main)}>
                この例で試す
              </button>
            </div>
            <div className="howto-side">
              <div className="step-tabs" role="group" aria-label="使い方のステップ">
                {guideSteps.map((step) => (
                  <button
                    className={guideStep === step.id ? "selected" : ""}
                    key={step.id}
                    type="button"
                    aria-pressed={guideStep === step.id}
                    onClick={() => setGuideStep(step.id)}
                  >
                    {step.label}
                  </button>
                ))}
              </div>
              <div className="note-illustration" aria-hidden="true">
                <span>本音</span><i /><b>✎</b>
              </div>
            </div>
          </section>

          <section className="hero" aria-labelledby="hero-heading">
            <div className="hero-copy">
              <p className="eyebrow">真剣な気持ちを、楽しく伝えるために</p>
              <h1 id="hero-heading">本音は真剣に。<br /><span>伝え方は楽しく。</span></h1>
              <p>言いにくい本音も、まずはそのまま。<br />気持ちとお願いを、恋人に伝えるカードに。</p>
              <button className="primary-button" type="button" onClick={startWriting}>
                本音を書いてみる
              </button>
            </div>
            <div className="hero-cards" aria-label="喜怒哀楽のカードの例">
              {(["joy", "sadness", "fun"] as const).map((emotion, index) => (
                <CardArtwork
                  key={emotion}
                  card={sampleCard(emotion)}
                  label={`${emotionNames[emotion]}のカードの例`}
                  className={`hero-card hero-card-${index + 1}`}
                />
              ))}
              <span className="hero-sparkle sparkle-one" aria-hidden="true">✦</span>
              <span className="hero-sparkle sparkle-two" aria-hidden="true">✦</span>
            </div>
          </section>

          <section className="creation" id="creation" aria-labelledby="creation-heading">
            <div className="section-heading">
              <div>
                <p className="eyebrow">WRITE · MAKE · EDIT · SAVE</p>
                <h2 id="creation-heading">気持ちをカードにする</h2>
              </div>
              <ol className="progress-list" aria-label="作成の流れ">
                {["本音", "分析", "編集", "保存"].map((label, index) => (
                  <li className={index === 0 ? "current" : ""} key={label}>{label}</li>
                ))}
              </ol>
            </div>

            {error && <p className="notice error" role="alert">{error}</p>}
            {notice && <p className="notice success" role="status" aria-live="polite">{notice}</p>}

            <div className="editor-grid">
              <section className="panel raw-panel" aria-labelledby="raw-heading">
                <h3 id="raw-heading">あなたの本音を書きなぐってみて</h3>
                <p className="panel-description">文章の中の感情を、キーワードで簡易整理します。心理診断ではありません。</p>
                <div className="example-actions">
                  <button className="secondary-button" type="button" onClick={() => setExample(examples.main)}>
                    入力例を使う
                  </button>
                  <button className="secondary-button" type="button" onClick={() => setExample(examples.reply)}>
                    返信を待つ例を使う
                  </button>
                </div>
                <label className="field-label" htmlFor="raw-text">本音</label>
                <textarea
                  ref={rawInput}
                  id="raw-text"
                  className="raw-input"
                  value={rawText}
                  onChange={(event) => updateRawText(event.target.value)}
                  onCompositionStart={() => { composing.current = true; }}
                  onCompositionEnd={(event) => {
                    composing.current = false;
                    setRawText(limitCharacters(event.currentTarget.value, 1000));
                  }}
                  placeholder="言葉が荒くても、まとまっていなくても大丈夫。まずはここに書いてみて。"
                  aria-describedby="raw-count privacy-note"
                />
                <div className="raw-meta">
                  <span id="raw-count">{countCharacters(rawText)} / 1,000字</span>
                  <button className="primary-button" type="button" onClick={organizeText}>
                    喜怒哀楽に整理する
                  </button>
                </div>
                <button
                  className="text-link manual-link"
                  type="button"
                  onClick={() => {
                    setSelectedEmotion("sadness");
                    setError("");
                    cardEditor.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                >
                  自分でカードを書く
                </button>
                <p className="privacy-note" id="privacy-note">
                  入力した本音やカードはこの画面内だけで扱い、送信・保存しません。再読み込みで消えます。
                </p>
              </section>

              <section
                className="panel editor-panel"
                aria-labelledby="editor-heading"
                ref={cardEditor}
              >
                <h3 id="editor-heading">カードを編集</h3>
                <p className="panel-description">喜・怒・哀・楽を切り替えて、それぞれのカードを編集できます。</p>
                <fieldset className="emotion-fieldset">
                  <legend>編集するカード</legend>
                  <div className="emotion-tabs">
                    {emotions.map((emotion) => (
                      <button
                        key={emotion}
                        type="button"
                        className={`emotion-tab ${emotion} ${selectedEmotion === emotion ? "selected" : ""}`}
                        aria-pressed={selectedEmotion === emotion}
                        onClick={() => setSelectedEmotion(emotion)}
                      >
                        {emotionNames[emotion]}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <label className="field-label" htmlFor="card-title">タイトル</label>
                <input
                  id="card-title"
                  value={selectedCard.title}
                  onChange={(event) => updateCard("title", event.target.value)}
                  placeholder="例　ちょっとさみしかった"
                />

                <label className="field-label" htmlFor="card-situation">どんな時？</label>
                <input
                  id="card-situation"
                  value={selectedCard.situation}
                  onChange={(event) => updateCard("situation", event.target.value)}
                  placeholder="例　次に会う日を決める時"
                />

                <label className="field-label" htmlFor="card-feeling">その時、私はどんな状態？</label>
                <textarea
                  id="card-feeling"
                  value={selectedCard.feeling}
                  onChange={(event) => updateCard("feeling", event.target.value)}
                  placeholder="例　いつも私から聞くと、私だけが会いたいのかなって不安になる"
                  rows={3}
                />

                <label className="field-label" htmlFor="card-request">相手がどうしたら、そう感じる？</label>
                <textarea
                  id="card-request"
                  value={selectedCard.request}
                  onChange={(event) => updateCard("request", event.target.value)}
                  placeholder="例　あなたから「土曜空いてる？」って聞いてくれたら"
                  rows={3}
                />
                {selectedEmotion === "sadness" && <p className="emotion-hint">哀の結び「欲しい」</p>}

                <div className="message-heading">
                  <label className="field-label" htmlFor="card-message">カードの文章</label>
                  <button className="text-link" type="button" onClick={rebuildMessage}>
                    入力項目から作り直す
                  </button>
                </div>
                <textarea
                  id="card-message"
                  className="message-input"
                  value={selectedCard.message}
                  onChange={(event) => updateCard("message", event.target.value)}
                  placeholder="上の3項目からカードの文章を作ります。"
                  rows={4}
                />
                {selectedCard.messageMode === "manual" && (
                  <p className="helper-text">手動編集した文章は、入力項目を変更してもそのまま保持されます。</p>
                )}

                <div className="preview-panel">
                  <CardArtwork
                    card={selectedCard}
                    label={`${emotionNames[selectedEmotion]}のカードプレビュー`}
                    className="preview-card"
                  />
                </div>
                {!cardFits(selectedCard) && (
                  <p className="helper-text" role="status">
                    タイトルと文章を入力し、カードに収まる長さに調整してください。
                  </p>
                )}
                <button
                  className="primary-button save-button"
                  type="button"
                  disabled={!cardFits(selectedCard) || savingEmotion !== null}
                  onClick={() => void saveCard(selectedCard)}
                >
                  {savingEmotion === selectedEmotion ? "画像を作成中..." : "カードを画像で保存"}
                </button>
              </section>
            </div>
          </section>

          <section className="collection panel" aria-labelledby="collection-heading">
            <h2 id="collection-heading">喜・怒・哀・楽のカード一覧</h2>
            <p className="panel-description">カードごとに内容を確認・編集して、画像で保存できます。</p>
            <div className="collection-grid">
              {emotions.map((emotion) => {
                const card = cards[emotion];
                const created = Boolean(card.title.trim() && card.message.trim());
                const fits = cardFits(card);
                return (
                  <article className="collection-card" key={emotion}>
                    <h3>{emotionNames[emotion]}のカード</h3>
                    <CardArtwork card={card} label={`${emotionNames[emotion]}のカード`} />
                    <p className="card-status">{created ? (fits ? "作成済み" : "文章を調整してください") : "未作成"}</p>
                    <div className="collection-actions">
                      <button
                        className="text-link"
                        type="button"
                        onClick={() => {
                          setSelectedEmotion(emotion);
                          cardEditor.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                        }}
                      >
                        編集
                      </button>
                      <button
                        className="secondary-button"
                        type="button"
                        disabled={!fits || savingEmotion !== null}
                        onClick={() => void saveCard(card)}
                      >
                        {savingEmotion === emotion ? "作成中..." : "画像保存"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="feedback panel" aria-labelledby="feedback-heading">
            <h2 id="feedback-heading">使ってみた感想を聞かせて</h2>
            <p className="panel-description">今後の改善に使います。名前や連絡先は必要ありません。</p>
            <div className="feedback-fields">
              <div className="feedback-meta">
                <label>
                  年齢 <span className="optional">任意</span>
                  <span className="age-input">
                    <input
                      type="number"
                      min="0"
                      max="120"
                      step="1"
                      value={age}
                      aria-invalid={!ageIsValid}
                      onChange={(event) => setAge(event.target.value)}
                    />
                    <span>歳</span>
                  </span>
                </label>
                <label>
                  学生・社会人など <span className="optional">任意</span>
                  <select value={occupation} onChange={(event) => setOccupation(event.target.value)}>
                    {["回答しない", "学生", "社会人", "その他"].map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label>
                感想
                <textarea
                  rows={3}
                  value={feedback}
                  onChange={(event) => setFeedback(event.target.value)}
                  placeholder="使ってみてどう感じた？"
                />
              </label>
              <label>
                要望
                <textarea
                  rows={3}
                  value={request}
                  onChange={(event) => setRequest(event.target.value)}
                  placeholder="こうだったらもっと使いやすい、など"
                />
              </label>
              <p className="feedback-note" role="status">
                回答の送信機能は未接続です。入力内容は送信・保存されません。
              </p>
              {!ageIsValid && <p className="field-error" role="alert">年齢は0〜120の整数で入力してください。</p>}
              <button className="primary-button" type="button" disabled>
                回答を送る（未接続）
              </button>
            </div>
          </section>
        </div>
      </main>

      <footer className="site-footer">
        <p><span aria-hidden="true">♥</span> 真剣愛（マジラブ）</p>
        <p className="footer-note">本音やカードはこの端末の画面内だけで扱います。</p>
      </footer>
    </>
  );
}

document.title = "真剣愛（マジラブ） | 本音をカードに";
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
