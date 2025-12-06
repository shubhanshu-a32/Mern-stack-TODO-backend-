require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const mongoose = require("mongoose");
const { Server } = require("socket.io");

const authRoutes = require("./routes/auth");
const todosRoutes = require("./routes/todos");
const authMiddleware = require("./middleware/auth");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: true,
    credentials: true,
  },
});

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use(express.json());

//MongoDB connection
const MONGO_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/todo_app";

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("🚀 MongoDB connected"))
  .catch((err) => console.log("MongoDB connection error:", err));

//Socket.io manage user rooms
io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  //Client should emit 'join' with userId after connecting
  socket.on("join", (userId) => {
    if (!userId) return;
    socket.join(userId);
    console.log(`Socket ${socket.id} joined room ${userId}`);
  });

  socket.on("disconnect", () => {
    console.log("Socket disconnected", socket.id);
  });
});

app.set("io", io);

//routes
app.use("/api/auth", authRoutes);
app.use("/api/todos", authMiddleware, todosRoutes);

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
