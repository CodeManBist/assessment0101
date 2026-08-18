import { Hono } from "hono";
import { reddit } from "@devvit/web/server";

export const api = new Hono();

api.get("/reddit/:subreddit/hot", async (c) => {
  try {
    const subreddit = c.req.param("subreddit");

    if (!subreddit) {
      return c.json(
        {
          success: false,
          message: "Subreddit is required",
        },
        400
      );
    }

    const posts = await reddit
      .getHotPosts({
        subredditName: subreddit,
        limit: 50,
      })
      .all();

    const formattedPosts = posts.map((post) => ({
      id: post.id,
      title: post.title,
      author: post.authorName,
      score: post.score,
      numComments: post.numberOfComments,
      permalink: post.permalink,
    }));

    return c.json({
      success: true,
      subreddit,
      posts: formattedPosts,
    });
  } catch (error) {
    console.error("Reddit API error:", error);

    return c.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch Reddit posts",
      },
      500
    );
  }
});