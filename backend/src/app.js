const express = require("express");
const cors = require("cors");
const path = require("path");
const http = require("http");
const { Server } = require("socket.io");

const config = require("./config");
const { initSocket } = require("./socket/socket");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Yuklangan fayllar
app.use("/uploads", express.static(path.resolve(config.upload.dir)));

// Health check
app.get("/health", (req, res) =>
  res.json({ success: true, data: { status: "ok", env: config.env } })
);

// Modullar
app.use("/api/auth", require("./modules/auth/auth.router"));
app.use("/api/users", require("./modules/users/users.router"));
app.use("/api/masters", require("./modules/masters/masters.router"));
app.use("/api/orders", require("./modules/orders/orders.router"));
app.use("/api/services", require("./modules/services/services.router"));
app.use("/api/reviews", require("./modules/reviews/reviews.router"));
app.use("/api/admin", require("./modules/admin/admin.router"));

// 404 + global error handler
app.use(notFound);
app.use(errorHandler);

// HTTP + Socket.io
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
app.set("io", io);
initSocket(io);

server.listen(config.port, () => {
  // eslint-disable-next-line no-console
  console.log(`🚗 RoadHelp API ishlamoqda: http://localhost:${config.port} [${config.env}]`);
});

module.exports = { app, server, io };
