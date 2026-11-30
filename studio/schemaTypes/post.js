import { defineField, defineType } from "sanity";
import { resolveAuthor } from "./resolveAuthor";

export const postType = defineType({
  name: "post",
  title: "Post",
  type: "document",
  fields: [
    defineField({
      name: "section",
      title: "Where should this appear?",
      type: "string",
      options: {
        list: [
          { title: "Gaming Reviews", value: "gaming-reviews" },
          { title: "Tech Reviews", value: "tech-reviews" },
          { title: "Articles", value: "articles" },
        ],
        layout: "radio",
      },
      initialValue: "gaming-reviews",
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: "title",
      title: "Title",
      type: "string",
      description: "Headline shown on the card and at the top of the page.",
      validation: (Rule) => Rule.required().min(4),
    }),

    defineField({
      name: "slug",
      title: "Page URL Slug",
      type: "slug",
      description: "Click 'Generate' to create a clean shareable link from the title.",
      options: { source: "title", maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: "category",
      title: "Category Tag",
      type: "string",
      description: "Examples: FPS, Co-Op, RPG & Story, Indie, Mice & Keyboards, Audio & Mics, Monitors & GPUs, Streaming, Esports, Guides, Community",
      options: {
        list: [
          "FPS",
          "Co-Op",
          "RPG & Story",
          "Indie",
          "Mice & Keyboards",
          "Audio & Mics",
          "Monitors & GPUs",
          "Streaming",
          "Esports",
          "Guides",
          "Community",
        ],
      },
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: "author",
      title: "Author",
      type: "string",
      description:
        "Auto-filled from your logged-in Sanity account. You can still edit it (e.g., to use a streamer handle or 'Superbia Mentis Team').",
      initialValue: (_params, context) => resolveAuthor(context),
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: "score",
      title: "Review Score (out of 10)",
      type: "number",
      description: "For Gaming & Tech Reviews (e.g. 9.2). Automatically hidden for Articles.",
      hidden: ({ document }) => document?.section === "articles",
      validation: (Rule) => Rule.min(0).max(10),
    }),

    defineField({
      name: "verdict",
      title: "Short Final Verdict (Optional)",
      type: "text",
      rows: 2,
      description: "1-2 punchy sentences shown in the highlighted verdict box at the end of a review.",
      hidden: ({ document }) => document?.section === "articles",
    }),

    defineField({
      name: "coverImage",
      title: "Cover Image",
      type: "image",
      description: "Drag and drop a landscape image (16:9 looks best).",
      options: { hotspot: true },
    }),

    defineField({
      name: "youtubeUrl",
      title: "YouTube Video URL (Optional)",
      type: "url",
      description:
        "Have a YouTube video for this review or article? Paste the link here (e.g. https://youtu.be/... or https://www.youtube.com/watch?v=...) to embed it right inside the post.",
    }),

    defineField({
      name: "excerpt",
      title: "Short Summary",
      type: "text",
      rows: 3,
      description: "2-3 sentences shown on the preview card before someone clicks in.",
      validation: (Rule) => Rule.required().max(260),
    }),

    defineField({
      name: "body",
      title: "Full Article / Review Text",
      type: "array",
      of: [
        { type: "block" },
        {
          type: "image",
          options: { hotspot: true },
          fields: [
            { name: "caption", type: "string", title: "Image Caption (optional)" },
            { name: "alt", type: "string", title: "Alt Text (optional)" },
          ],
        },
      ],
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: "publishedAt",
      title: "Publish Date",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
    }),

    defineField({
      name: "readTime",
      title: "Read Time (optional)",
      type: "string",
      description: "Leave blank to auto-calculate, or type e.g. '5 min read'.",
    }),
  ],

  preview: {
    select: {
      title: "title",
      author: "author",
      section: "section",
      score: "score",
      media: "coverImage",
    },
    prepare({ title, author, section, score, media }) {
      const scoreText = score !== undefined && score !== null ? ` · ${score}/10` : "";
      return {
        title,
        subtitle: `${section || "post"} · ${author || "SM"}${scoreText}`,
        media,
      };
    },
  },
});
