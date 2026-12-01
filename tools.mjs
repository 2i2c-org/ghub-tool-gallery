import { readFile } from "node:fs/promises";

import { load } from "js-yaml";
const ORG = "2i2c-org";
const ORG_URL = "https://2i2c.org";
const BRANCH = "main";

const plugin = {
  name: "Tool gallery loader",
  transforms: [
    {
      name: "fetch-tools",
      doc: "A transform that fetches tools",
      stage: "document",
      plugin: (_, utils) => async (node) => {
        const placeholders = utils.selectAll(
          "listingPlaceholder[source=tools]",
          node,
        );
        const names = (
          await readFile("./names.txt", {
            encoding: "utf-8",
          })
        )
          .split("\n")
          .filter((name) => !!name);
        for (const listing of placeholders) {
          listing.items = (
            await Promise.all(
              names.map(async (name) => {
                const rawUrl = `https://raw.githubusercontent.com/${ORG}/${name}/${BRANCH}`;
                const response = await fetch(`${rawUrl}/myst.yml`);
                console.log(response);
                if (!response.ok) {
                  return;
                }
                // TODO: validate schema
                // TODO: try catch
                const config = load(await response.text());
                return {
                  name,
                  title: config.project.title,
                  url: `${ORG_URL}/${name}`,
                  description: config.project.description,
                  thumbnail: `${rawUrl}/${config.project.thumbnail}`,
                };
              }),
            )
          ).filter((response) => !!response);
        }
      },
    },
  ],
};

export default plugin;
