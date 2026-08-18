export type SentimentLabel = "positive" | "neutral" | "negative";

export type SentimentResult = {
  score: number;
  label: SentimentLabel;
};

export type RedditPost = {
  id: string;
  title: string;
  author: string | null;
  score: number;
  numComments: number;
  permalink: string;
};

export type AnalyzedPost = RedditPost & {
  sentiment: SentimentResult;
};

export type RedditPostsResponse = {
  success: true;
  subreddit: string;
  posts: RedditPost[];
};

export type RedditPostsErrorResponse = {
  success: false;
  message: string;
};

export type RedditApiResponse =
  | RedditPostsResponse
  | RedditPostsErrorResponse;