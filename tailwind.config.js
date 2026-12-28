// Rebuild tailwind.css after changing classes in index.html or app.js (see README.md).
module.exports = {
  content: ["./index.html", "./app.js"],
  theme: {
    extend: {
      colors: {
        ivory: "#F8F4EA",
        ivoryLight: "#FFFCF5",
        crimson: "#7A1226",
        crimsonBright: "#97203A",
        gold: "#96742A",
        goldBright: "#DDBE72",
        charcoal: "#3A1A1E",
      },
    },
  },
};
