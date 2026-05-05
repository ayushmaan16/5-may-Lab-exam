const express = require("express");
const mongoose = require("mongoose");
const shortid = require("shortid");
const validUrl = require("valid-url");

const Url = require("./models/Url");

const app = express();
app.use(express.json());
mongoose.connect("mongodb://127.0.0.1:27017/urlShortener")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

const BASE_URL = "http://localhost:5000";
app.post("/shorten", async (req, res) => {
  const { originalUrl } = req.body;

  if (!validUrl.isUri(originalUrl)) {
    return res.status(400).json({
      message: "Invalid URL"
    });
  }

  try {
    let existingUrl = await Url.findOne({ originalUrl });

    if (existingUrl) {
      return res.json(existingUrl);
    }

    const shortCode = shortid.generate();

    const newUrl = new Url({
      originalUrl,
      shortCode,
      shortUrl: `${BASE_URL}/${shortCode}`
    });

    await newUrl.save();

    res.json(newUrl);

  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Server Error"
    });
  }
});

app.get("/:shortUrl", async (req, res) => {
  try {
    const url = await Url.findOne({
      shortCode: req.params.shortUrl
    });

    if (url) {
      return res.redirect(url.originalUrl);
    } else {
      return res.status(404).json({
        message: "URL not found"
      });
    }

  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Server Error"
    });
  }
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});