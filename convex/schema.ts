import { defineSchema, defineTable } from "convex/server";
import {v} from "convex/values";

export default defineSchema({
    users: defineTable({
        username: v.string(),
        externalId: v.string(),
    })
    .index("byExternalId", ["externalId"])
    .index("byUsername", ["username"]),
    subreddits: defineTable({
        name: v.string(),
        description : v.optional(v.string()),
        authorId: v.id("users"),
    }),
    posts : defineTable({
        subject: v.string(),
        content: v.string(),
        authorId: v.id("users"),
        subredditId: v.id("subreddits"),
        image: v.optional(v.id("_storage"))
    })
    .index("bySubreddit", ["subredditId"])
    .index("byAuthor", ["authorId"]),

    comments : defineTable({
        content: v.string(),
        postId: v.id("posts"),
        authorId : v.id("users"),
    }).index("byPost", ["postId"])
})