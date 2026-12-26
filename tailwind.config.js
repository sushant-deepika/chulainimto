// Rebuild tailwind.css after changing classes in index.html or app.js (see README.md).
module.exports = {
  content: ["./index.html", "./app.js"],
  theme: {
    extend: {
      colors: {
        ivory: "#FAF6F0",
        ivoryLight: "#FFFDF9",
        crimson: "#8B0000",
        crimsonBright: "#B22222",
        gold: "#C59B27",
        goldBright: "#D4AF37",
        charcoal: "#2B1818",
      },
    },
  },
};
