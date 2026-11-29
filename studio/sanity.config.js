import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./schemaTypes";
import { resolveAuthor } from "./schemaTypes/resolveAuthor";

// Replace YOUR_PROJECT_ID below with your 8-character Sanity Project ID
const PROJECT_ID = "gt2261lu";
const DATASET = "production";

export default defineConfig({
  name: "superbia-mentis",
  title: "Superbia Mentis CMS",
  projectId: PROJECT_ID,
  dataset: DATASET,

  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Superbia Mentis Content")
          .items([
            S.listItem()
              .title("Gaming Reviews")
              .child(
                S.documentList()
                  .title("Gaming Reviews")
                  .filter('_type == "post" && section == "gaming-reviews"')
                  .initialValueTemplates([
                    S.initialValueTemplateItem("post-gaming-review"),
                  ])
              ),
            S.listItem()
              .title("Tech Reviews")
              .child(
                S.documentList()
                  .title("Tech Reviews")
                  .filter('_type == "post" && section == "tech-reviews"')
                  .initialValueTemplates([
                    S.initialValueTemplateItem("post-tech-review"),
                  ])
              ),
            S.listItem()
              .title("Articles")
              .child(
                S.documentList()
                  .title("Articles")
                  .filter('_type == "post" && section == "articles"')
                  .initialValueTemplates([
                    S.initialValueTemplateItem("post-article"),
                  ])
              ),
            S.divider(),
            S.documentTypeListItem("post").title("All Posts"),
          ]),
    }),
  ],

  schema: {
    types: schemaTypes,
    templates: (prev) => [
      ...prev,
      {
        id: "post-gaming-review",
        title: "New Gaming Review",
        schemaType: "post",
        value: (_params, context) => ({
          section: "gaming-reviews",
          category: "FPS",
          author: resolveAuthor(context),
        }),
      },
      {
        id: "post-tech-review",
        title: "New Tech Review",
        schemaType: "post",
        value: (_params, context) => ({
          section: "tech-reviews",
          category: "Mice & Keyboards",
          author: resolveAuthor(context),
        }),
      },
      {
        id: "post-article",
        title: "New Article",
        schemaType: "post",
        value: (_params, context) => ({
          section: "articles",
          category: "Community",
          author: resolveAuthor(context),
        }),
      },
    ],
  },
});
