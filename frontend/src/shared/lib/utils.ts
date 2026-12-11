import { createCn } from "cn/config"

export const cn = createCn({
  extend: {
    theme: {
      radius: ["card", "card-accent", "button", "progress"],
      spacing: ["page", "card", "card-accent", "button", "progress"],
    },
    classGroups: {
      "font-size": [{
        text: [
          "welcome-title", "page-title", "metric-value", "card-title",
          "section-title", "button", "body", "caption", "label",
        ],
      }],
    },
  },
})
