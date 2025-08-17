const express = require("express");
const axios = require("axios");
const path = require("path");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.set("view engine", "ejs");

let chatHistory = []; // fix const -> let

// Root route for Monami
app.get("/", (req, res) => {
  res.render("monami", { chatHistory });
});

// Optional /monami route (if you still want it)
app.get("/monami", (req, res) => {
  res.render("monami", { chatHistory });
});

const WIKI_API_URL = "https://en.wikipedia.org/w/api.php";

async function searchWikipedia(query) {
  try {
    const searchResponse = await axios.get(WIKI_API_URL, {
      params: {
        action: "query",
        format: "json",
        list: "search",
        srsearch: query,
      },
    });

    const pageTitle = searchResponse.data.query.search[0].title;

    const pageResponse = await axios.get(WIKI_API_URL, {
      params: {
        action: "query",
        format: "json",
        prop: "extracts",
        exintro: true,
        explaintext: true,
        titles: pageTitle,
      },
    });

    const pages = pageResponse.data.query.pages;
    const page = pages[Object.keys(pages)[0]];

    let text = page.extract || "No information found.";
    const firstParagraph = text.split("\n")[0];
    return firstParagraph;
  } catch (err) {
    console.error(err);
    return "An error has occurred! Please try again";
  }
}

app.post("/chat", async (req, res) => {
  const userMessage = req.body.message;
  const response = await searchWikipedia(userMessage);
  chatHistory.push({ user: userMessage, bot: response });
  res.render("monami", { chatHistory });
});

app.post("/clear", (req, res) => {
  chatHistory = [];
  res.redirect("/");
});

app.listen(port, () => {
  console.log(`Monami running at http://localhost:${port}`);
});
