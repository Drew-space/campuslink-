import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const create = mutation({
  args: {
    userAId: v.string(),
    userBId: v.string(),
    streamCallId: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("sessions", {
      userAId: args.userAId,
      userBId: args.userBId,
      streamCallId: args.streamCallId,
      status: "active",
      createdAt: Date.now(),
    });
  },
});

export const getMySession = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const asA = await ctx.db
      .query("sessions")
      .withIndex("by_userA", (q) => q.eq("userAId", args.userId))
      .filter((q) => q.eq(q.field("status"), "active"))
      .unique();

    if (asA) return asA;

    const asB = await ctx.db
      .query("sessions")
      .withIndex("by_userB", (q) => q.eq("userBId", args.userId))
      .filter((q) => q.eq(q.field("status"), "active"))
      .unique();

    return asB ?? null;
  },
});

export const end = mutation({
  args: { sessionId: v.id("sessions") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.sessionId, { status: "ended" });
  },
});
