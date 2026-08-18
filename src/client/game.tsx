import "./index.css";

import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { AlertCircle, CircleCheck, X } from "lucide-react";

import { analyzeSentiment } from "./utils/sentiment";

import type {
  AnalyzedPost,
  RedditApiResponse,
  RedditPost,
} from "../shared/types";

export const App = () => {
  const [subreddit, setSubreddit] = useState("");
  const [posts, setPosts] = useState<AnalyzedPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSearch = async () => {
    const cleanSubreddit = subreddit.trim().replace(/^r\//, "");

    if (!cleanSubreddit) {
      setError("Please enter a subreddit name.");
      setSuccess("");
      return;
    }

    if (cleanSubreddit.includes(" ")) {
      setError("Subreddit names cannot contain spaces.");
      setSuccess("");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");
      setPosts([]);

      const response = await fetch(
        `/api/reddit/${encodeURIComponent(cleanSubreddit)}/hot`
      );

      const data: RedditApiResponse = await response.json();

      if (!response.ok) {
        throw new Error("Failed to fetch subreddit posts.");
      }

      if (!data.success) {
        throw new Error(data.message);
      }

      const analyzedPosts: AnalyzedPost[] = data.posts.map(
        (post: RedditPost) => {
          const sentiment = analyzeSentiment(post.title);

          return {
            ...post,
            sentiment,
          };
        }
      );

      setPosts(analyzedPosts);

      setSuccess(
        `Successfully analyzed ${analyzedPosts.length} posts from r/${cleanSubreddit}.`
      );
    } catch (error) {
      console.error("Failed to fetch subreddit:", error);

      setSuccess("");

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const positiveCount = posts.filter(
    (post) => post.sentiment.label === "positive"
  ).length;

  const neutralCount = posts.filter(
    (post) => post.sentiment.label === "neutral"
  ).length;

  const negativeCount = posts.filter(
    (post) => post.sentiment.label === "negative"
  ).length;

  return (
    <main className="min-h-screen w-full bg-black text-white">

      {/* Error Toast */}
      {error && (
        <div className="fixed left-1/2 top-4 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2">
          <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-zinc-900 px-4 py-3 shadow-2xl">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />

            <p className="flex-1 text-sm leading-5 text-red-300">
              {error}
            </p>

            <button
              type="button"
              onClick={() => setError("")}
              className="shrink-0 text-zinc-500 transition hover:text-white"
              aria-label="Dismiss error"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Success Toast */}
      {success && (
        <div className="fixed left-1/2 top-4 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2">
          <div className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-zinc-900 px-4 py-3 shadow-2xl">
            <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />

            <p className="flex-1 text-sm leading-5 text-emerald-300">
              {success}
            </p>

            <button
              type="button"
              onClick={() => setSuccess("")}
              className="shrink-0 text-zinc-500 transition hover:text-white"
              aria-label="Dismiss success message"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 py-10 sm:px-6 sm:py-14 lg:px-8">

        {/* Header */}
        <div className="mx-auto w-full max-w-2xl text-center">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-zinc-500 sm:text-sm">
            Reddit Analytics
          </p>

          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl">
            The Subreddit Vibe Check
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-zinc-400 sm:text-base">
            Analyze the mood of the 50 hottest posts from any subreddit.
          </p>
        </div>

        {/* Search */}
        <div className="mx-auto mt-8 w-full max-w-2xl sm:mt-10">
          <label
            htmlFor="subreddit"
            className="mb-2 block w-full text-center text-sm font-medium text-zinc-300"
          >
            Enter a subreddit
          </label>

          <div className="flex w-full flex-col gap-2 sm:flex-row sm:gap-0">
            <input
              id="subreddit"
              value={subreddit}
              onChange={(event) => setSubreddit(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !loading) {
                  handleSearch();
                }
              }}
              placeholder="e.g. javascript"
              disabled={loading}
              className="min-w-0 flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-500 transition focus:border-zinc-500 disabled:cursor-not-allowed disabled:opacity-60 sm:rounded-r-none"
            />

            <button
              onClick={handleSearch}
              type="button"
              disabled={loading}
              className="w-full shrink-0 rounded-lg bg-white px-6 py-3 text-sm font-medium text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:rounded-l-none"
            >
              {loading ? "Analyzing..." : "Check Vibe"}
            </button>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="mx-auto mt-10 w-full max-w-2xl">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 text-center">
              <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-white" />

              <p className="text-sm font-medium text-white">
                Checking the subreddit vibe...
              </p>

              <p className="mt-1 text-xs text-zinc-500">
                Fetching and analyzing the hottest posts.
              </p>
            </div>
          </div>
        )}

        {/* Dashboard / Results */}
        {!loading && posts.length > 0 && (
          <section className="mx-auto mt-10 w-full max-w-4xl">

            <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-500">
                  Vibe Check
                </p>

                <h2 className="mt-1 text-xl font-semibold sm:text-2xl">
                  r/{subreddit.replace(/^r\//, "")}
                </h2>
              </div>

              <p className="text-sm text-zinc-500">
                {posts.length} posts analyzed
              </p>
            </div>

            {/* Sentiment Summary */}
            <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">

              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4">
                <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">
                  Positive
                </p>

                <p className="mt-1 text-2xl font-semibold text-emerald-300">
                  {positiveCount}
                </p>

                <p className="mt-1 text-xs text-emerald-400/60">
                  posts
                </p>
              </div>

              <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-4">
                <p className="text-xs font-medium uppercase tracking-wider text-amber-400">
                  Neutral
                </p>

                <p className="mt-1 text-2xl font-semibold text-amber-300">
                  {neutralCount}
                </p>

                <p className="mt-1 text-xs text-amber-400/60">
                  posts
                </p>
              </div>

              <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4">
                <p className="text-xs font-medium uppercase tracking-wider text-red-400">
                  Negative
                </p>

                <p className="mt-1 text-2xl font-semibold text-red-300">
                  {negativeCount}
                </p>

                <p className="mt-1 text-xs text-red-400/60">
                  posts
                </p>
              </div>

            </div>

            {/* Posts */}
            <div className="space-y-3">
              {posts.map((post) => {
                const sentimentClass =
                  post.sentiment.label === "positive"
                    ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-400"
                    : post.sentiment.label === "negative"
                      ? "border-red-500/20 bg-red-500/5 text-red-400"
                      : "border-amber-500/20 bg-amber-500/5 text-amber-400";

                return (
                  <article
                    key={post.id}
                    className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 transition hover:border-zinc-700 sm:p-5"
                  >
                    <a
                      href={post.permalink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-sm font-medium leading-6 text-white transition hover:text-zinc-300 sm:text-base"
                    >
                      {post.title}
                    </a>

                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500">
                      <span>
                        u/{post.author ?? "unknown"}
                      </span>

                      <span>•</span>

                      <span>
                        {post.score} points
                      </span>

                      <span>•</span>

                      <span>
                        {post.numComments} comments
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${sentimentClass}`}
                      >
                        {post.sentiment.label}
                      </span>

                      <span className="text-xs text-zinc-600">
                        Sentiment score: {post.sentiment.score}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>

          </section>
        )}
      </div>
    </main>
  );
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);