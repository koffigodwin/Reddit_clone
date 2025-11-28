import {mutation, query} from "../convex/_generated/server";
//import { Query } from "convex/server";
import {ConvexError, v } from "convex/values";
import { getCurrentUserOrThrow } from "./users";
import {getEnrichedPosts} from  "./post"


export const create = mutation({
    args: {
        name: v.string(),
        description: v.optional(v.string()),
    },
    handler: async (ctx, args) =>{
        const user = await getCurrentUserOrThrow(ctx);
        const subreddit = await ctx.db.query("subreddits").collect();
        if(subreddit.some(s => s.name === args.name)) {
            throw new ConvexError("Subreddit already exists");
        }
        await ctx.db.insert("subreddits", {
            name: args.name,
            description: args.description,
            authorId: user._id
        });
    }
})

export const get = query({
    args:{ name : v.string()},
    handler: async (ctx, args) =>{
      const subredditsdisplay = await ctx.db.query("subreddits")
      .filter((q) => q.eq(q.field("name"), args.name))
      .unique();
      if (!subredditsdisplay) {
        return null;
      }

      const posts = await ctx.db.query("posts")
      .withIndex("bySubreddit", (q) => q.eq("subredditId", subredditsdisplay._id)).collect();
       
      const enrichedPosts = await getEnrichedPosts(ctx, posts);
      
        return { ...subredditsdisplay, posts: enrichedPosts};
    }
})