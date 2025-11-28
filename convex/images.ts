import { mutation } from "./_generated/server"


export const ImageGeneratedUrl = mutation( async (ctx) => {
  return await ctx.storage.generateUploadUrl()
}) 