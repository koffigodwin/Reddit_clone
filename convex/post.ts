import { mutation, query, QueryCtx } from "../convex/_generated/server";
import { ConvexError, v } from "convex/values";
import { getCurrentUserOrThrow } from "./users";
import { Doc, Id } from "./_generated/dataModel";

type EnrichedPost = Omit<Doc<"posts">, "subredditId"> & {
    author: { username: string } | undefined;
    subreddit:
    | {
        _id: Id<"subreddits">;
        name: string;
    }
    | undefined;
    imageUrl?: string;
};

const ERROR_MESSAGES = {
    POST_NOT_FOUND: "Post not found",
    SUBREDDIT_NOT_FOUND: "Subreddit not found",
    UNAUTHORIZED_DELETE: "You can't delete this post",
} as const;

export const create = mutation({
    args: {
        subject: v.string(),
        content: v.string(),
        subredditId: v.id("subreddits"),
        storage: v.optional(v.id("_storage")),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUserOrThrow(ctx);
        const postId = await ctx.db.insert("posts", {
            subject: args.subject,
            content: args.content,
            subredditId: args.subredditId,
            authorId: user._id,
            image: args.storage || undefined,
        });
        return postId;
    },
});

async function getEnrichedPost(
    ctx: QueryCtx,
    post : Doc<"posts">
): Promise<EnrichedPost> {
    const [author, subreddit] = await Promise.all([
        ctx.db.get(post.authorId),
        ctx.db.get(post.subredditId),
    ]);
    const image = post.image && await ctx.storage.getUrl(post.image);
    return {
        ...post,
        author: author ? { username: author.username } : undefined,
        subreddit: subreddit
            ? { _id: subreddit._id, name: subreddit.name }
            : undefined,
        imageUrl: image ?? undefined,
    }
}

export async function getEnrichedPosts(ctx: QueryCtx, posts: Doc<"posts">[]): 
Promise<EnrichedPost[]> {
    return Promise.all(posts.map(post => getEnrichedPost(ctx, post)));
}

export const getPost = query({
    args: { id: v.id("posts")},
    handler: async (ctx, args) => {
        const post = await ctx.db.get(args.id);
        if (!post) return null;
        return getEnrichedPost(ctx, post);
    }
})

export const getSubredditPosts = query({
    args: {subredditName: v.string()},
    handler: async (ctx, args) : Promise<EnrichedPost[]> => {
        const subreddit = await ctx.db.query("subreddits")
        .filter((q) => q.eq(q.field("name"), args.subredditName))
        .unique()

        if(!subreddit) return [];

        const posts = await ctx.db.query("posts")
        .withIndex("bySubreddit", (q) => q.eq("subredditId", subreddit._id)).collect();

        return getEnrichedPosts(ctx, posts);
    }
})

export const userPosts = query({
    args: {authorUserName: v.string()},
    handler: async (ctx, args) : Promise<EnrichedPost[]> => {
        const user = await ctx.db.query("users")
        .filter((q) => q.eq(q.field("username"), args.authorUserName)).unique();

        if (!user) return [];

        const posts = await ctx.db.query("posts")
        .filter((q) => q.eq(q.field("authorId"), user._id))
        .collect();

        return getEnrichedPosts(ctx, posts);
    }
})

export const deletePost = mutation({
    args: {id : v.id("posts")},
    handler : async (ctx , args) => {
        const post = await ctx.db.get(args.id);
        if(!post) throw new ConvexError({ message: ERROR_MESSAGES.POST_NOT_FOUND });

        const user = await getCurrentUserOrThrow(ctx);
        if( post.authorId !== user._id){
            throw new ConvexError({message: ERROR_MESSAGES.UNAUTHORIZED_DELETE})
        }
        await ctx.db.delete(args.id);
    }
})