import type { Config } from "tailwindcss";

const config: Config = {
  theme: {
    extend: {
      colors: {
        // Beehive Theme - Honey/Warm palette (from layout reference)
        hive: {
          bg: "#FAF4E8",           // Page background - warm cream
          surface: "#FFFFFF",      // Card/nav surface - white
          border: "#ECE1CE",       // Hairline border
          divider: "#ECE1CE",      // Divider

          text: {
            primary: "#2A2620",    // Primary text - dark ink
            secondary: "#8C8375",  // Secondary text - muted
            tertiary: "#B7AC99",   // Tertiary text - faint
          },

          accent: {
            DEFAULT: "#E9950C",    // Honey - primary actions
            hover: "#D68C1F",      // Honey hover/darker
            deep: "#B07308",       // Deep honey - on-light text/links
          },

          // Alternate accent options
          terracotta: {
            DEFAULT: "#E8734A",
            hover: "#C25F45",
            deep: "#8A3D28",
          },
          moss: {
            DEFAULT: "#5FAE77",
            hover: "#3F5F33",
            deep: "#2B4021",
          },
          denim: {
            DEFAULT: "#7A8FB8",
            hover: "#2E5670",
            deep: "#1E3A4C",
          },

          // Category tags
          category: {
            environment: "#5FAE77",
            community: "#C77DA8",
            education: "#7A8FB8",
            health: "#E8734A",
          },

          // Status colors
          status: {
            success: {
              DEFAULT: "#5FAE77",
              bg: "#EAF4EC",
            },
            pending: {
              DEFAULT: "#B07308",
              bg: "#FBEBCB",
            },
            danger: {
              DEFAULT: "#E8734A",
              bg: "#FBE9E2",
            },
          },

          // Short aliases from layout reference
          honey: "#E9950C",
          "honey-deep": "#B07308",
          amber: "#F5B23D",
          ink: "#2A2620",
          muted: "#8C8375",
          faint: "#B7AC99",
          line: "#ECE1CE",
          cream: "#FAF4E8",
          sage: "#5FAE77",
          coral: "#E8734A",
          blue: "#7A8FB8",
        },
      },
      fontFamily: {
        heading: ["'Bricolage Grotesque'", "'Nunito'", "sans-serif"],
        body: ["'Nunito'", "system-ui", "sans-serif"],
        // Legacy aliases
        quicksand: ["'Bricolage Grotesque'", "'Nunito'", "sans-serif"],
        nunito: ["'Nunito'", "system-ui", "sans-serif"],
      },
      fontSize: {
        // Heading sizes (Bricolage Grotesque)
        "h1": ["28px", { fontWeight: "800", fontFamily: "'Bricolage Grotesque'", lineHeight: "1.2" }],
        "h2": ["24px", { fontWeight: "800", fontFamily: "'Bricolage Grotesque'", lineHeight: "1.2" }],
        "h3": ["18px", { fontWeight: "800", fontFamily: "'Bricolage Grotesque'", lineHeight: "1.3" }],
        "h4": ["17px", { fontWeight: "800", fontFamily: "'Bricolage Grotesque'", lineHeight: "1.3" }],
        "h5": ["16px", { fontWeight: "800", fontFamily: "'Bricolage Grotesque'", lineHeight: "1.3" }],
        // UI text (Nunito)
        "ui-lg": ["15px", { fontWeight: "600", fontFamily: "'Nunito'", lineHeight: "1.5" }],
        "ui-base": ["14px", { fontWeight: "600", fontFamily: "'Nunito'", lineHeight: "1.5" }],
        "ui-sm": ["13.5px", { fontWeight: "600", fontFamily: "'Nunito'", lineHeight: "1.5" }],
        "ui-xs": ["12.5px", { fontWeight: "600", fontFamily: "'Nunito'", lineHeight: "1.5" }],
        "label": ["11.5px", { fontWeight: "800", fontFamily: "'Nunito'", textTransform: "uppercase", letterSpacing: "0.04em" }],
        "badge": ["12.5px", { fontWeight: "800", fontFamily: "'Nunito'", lineHeight: "1" }],
      },
      borderRadius: {
        "card": "18px",
        "card-lg": "20px",
        "pill": "9999px",
        "button": "11px",
        "button-sm": "9px",
        "input": "12px",
        "checkbox": "6px",
      },
      spacing: {
        "page": "28px",
        "card-gap": "16px",
        "card-gap-lg": "20px",
        "section": "20px",
        "section-lg": "28px",
      },
      boxShadow: {
        "nav": "0 1px 0 rgba(42,38,32,0.03)",
        "card": "0 2px 12px rgba(150,110,30,0.05)",
        "drawer": "-8px 0 30px rgba(0,0,0,0.08)",
        "modal": "0 0 0 1px rgba(42,38,32,0.05), 0 4px 20px rgba(42,38,32,0.1)",
      },
    },
  },
  plugins: [],
};

export default config;