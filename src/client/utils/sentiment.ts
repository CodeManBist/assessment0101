import Sentiment from "sentiment";

const sentiment = new Sentiment();

export type SentimentLabel = "positive" | "negative" | "neutral";

export type SentimentResult = {
  score: number;
  label: SentimentLabel;
};

export const analyzeSentiment = (
  title: string
): SentimentResult => {
  const result = sentiment.analyze(title);

  let label: SentimentLabel = "neutral";

  if (result.score > 0) {
    label = "positive";
  } else if (result.score < 0) {
    label = "negative";
  }

  return {
    score: result.score,
    label,
  };
};