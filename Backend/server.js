// server.js
require("dotenv").config();
const app = require("./src/app");
const { createServer } = require("http");
const { Server } = require("socket.io");
const httpServer = createServer(app);

const generateResponse = require("./src/services/ai.services");
const { log } = require("console");

const io = new Server(httpServer, { /* options */ });
const chatHistory = [];

io.on("connection", (socket) => {
  console.log("socket io is on...");

  socket.on("disconnect", () => {
    console.log("socket io is off...");
  });

  socket.on("ai-message", async (data) => {
    console.log("AI message received:", data);

    chatHistory.push({
      role: "user",
      parts: [{ text: data }]
    });

    const res = await generateResponse(chatHistory);
    console.log("AI response:", res);

    chatHistory.push({
      role: "model",
      parts: [{ text: res }]
    });

    socket.emit("ai-message-response", res);
  });
});

app.get("/", (req, res) => {
  res.send("Hello world..");
});

httpServer.listen(3000, () => {
  console.log("server started...");
});
