import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getCurrentUserOrThrow } from "./users";

export const CreateComment = mutation({
    args: {
        content: v.string(),
        postId: v.id("posts"),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUserOrThrow(ctx);
        await ctx.db.insert("comments", {
            content: args.content,
            postId: args.postId,
            authorId: user._id,
        })
    }
})

export const getComment = query({
    args: {
        postId: v.id("posts"),
    },
    handler: async (ctx, args) => {
        const comment = await ctx.db.query("comments")
            .withIndex("byPost", (q) => q.eq("postId", args.postId)).collect();

        const authorIds = [...new Set(comment.map(c => c.authorId))];
        const authors = await Promise.all(
            authorIds.map((id) => ctx.db.get(id))
        )
        const authorMap = new Map(
            authors.map(author => [author!._id, author!.username])
        );
        return comment.map((comment) => ({
            ...comment,
            author: {
                username: authorMap.get(comment.authorId),
            }
        }))

    }
})