const express = require("express");
const dotenv = require("dotenv");
const fetch = require("node-fetch");

dotenv.config();

const app = express();
app.use(express.json());

const email = process.env.OFFICIAL_EMAIL;

function isPrime(num) {
  if (num <= 1) return false;

  for (let i = 2; i <= Math.sqrt(num); i++) {
    if (num % i === 0) return false;
  }
  return true;
}

function gcd(a, b) {
  let ans = 1;
  for (let i = 1; i <= Math.min(a, b); i++) {
    if (a % i === 0 && b % i === 0) {
      ans = i;
    }
  }
  return ans;
}

function lcm(a, b) {
  return (a * b) / gcd(a, b);
}

app.get("/health", (req, res) => {
  res.json({
    is_success: true,
    official_email: email,
  });
});

app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;
    const keys = Object.keys(body);

    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        official_email: email,
        error: "Send only one key",
      });
    }

    const key = keys[0];
    const value = body[key];
    let result;

    if (key === "fibonacci") {
      if (typeof value !== "number" || value <= 0) {
        return res.status(422).json({
          is_success: false,
          official_email: email,
          error: "Invalid fibonacci input",
        });
      }

      let fib = [0, 1];
      for (let i = 2; i < value; i++) {
        fib.push(fib[i - 1] + fib[i - 2]);
      }
      result = fib.slice(0, value);
    } else if (key === "prime") {
      if (!Array.isArray(value)) {
        return res.status(422).json({
          is_success: false,
          official_email: email,
          error: "Prime should be an array",
        });
      }

      result = [];
      for (let i = 0; i < value.length; i++) {
        if (isPrime(value[i])) {
          result.push(value[i]);
        }
      }
    } else if (key === "hcf") {
      if (!Array.isArray(value) || value.length === 0) {
        return res.status(422).json({
          is_success: false,
          official_email: email,
          error: "Invalid hcf input",
        });
      }

      let ans = value[0];
      for (let i = 1; i < value.length; i++) {
        ans = gcd(ans, value[i]);
      }
      result = ans;
    } else if (key === "lcm") {
      if (!Array.isArray(value) || value.length === 0) {
        return res.status(422).json({
          is_success: false,
          official_email: email,
          error: "Invalid lcm input",
        });
      }

      let ans = value[0];
      for (let i = 1; i < value.length; i++) {
        ans = lcm(ans, value[i]);
      }
      result = ans;
    } else if (key === "AI") {
  if (typeof value !== "string") {
    return res.status(422).json({
      is_success: false,
      official_email: email,
      error: "AI input must be string",
    });
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: value }] }],
        }),
      }
    );

    // ✅ important check
    if (!response.ok) {
      throw new Error("Gemini failed");
    }

    const data = await response.json();

    if (
      !data.candidates ||
      !data.candidates[0] ||
      !data.candidates[0].content
    ) {
      throw new Error("Invalid Gemini response");
    }

    let text = data.candidates[0].content.parts[0].text;

    result = text
      .replace(/[^a-zA-Z ]/g, "")
      .trim()
      .split(" ")[0];

  } catch (e) {
    return res.status(503).json({
      is_success: false,
      official_email: email,
      error: "AI service not available",
    });
  }
}


    res.json({
      is_success: true,
      official_email: email,
      data: result,
    });
  } catch (err) {
    res.status(500).json({
      is_success: false,
      official_email: email,
      error: "Server error",
    });
  }
});

app.listen(3000, () => {
  console.log("Server Started on port 3000");
});
