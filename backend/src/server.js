require("dotenv").config();

const http = require("http");
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const { Server } = require("socket.io");
const connectDB = require("./config/db");
const startScheduler = require("./jobs/scheduler");
const { setSocketServer } = require("./services/realtime");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const policyRoutes = require("./routes/policyRoutes");
const claimRoutes = require("./routes/claimRoutes");
const triggerRoutes = require("./routes/triggerRoutes");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*"
  }
});

setSocketServer(io);

io.on("connection", (socket) => {
  socket.on("subscribe-user", (payload) => {
    if (payload?.userId) {
      socket.join(`user:${payload.userId}`);
    }
  });
});

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.use("/api", authRoutes);
app.use("/api", userRoutes);
app.use("/api", policyRoutes);
app.use("/api", claimRoutes);
app.use("/api", triggerRoutes);

app.get("/", (_req, res) => {
  res.json({ message: "AutoShield AI backend running" });
});

const PORT = process.env.PORT || 5000;

(async () => {
  await connectDB();
  server.listen(PORT, () => {
    console.log(`Backend listening on port ${PORT}`);
    startScheduler();
  });
})();
