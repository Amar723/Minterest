/**
 * CORS proxy — run this if Pinterest API blocks browser requests from localhost.
 *
 * Setup:
 *   npm install express http-proxy-middleware
 *   node server/proxy.js
 *
 * Then add to .env:
 *   VITE_API_BASE=http://localhost:3001
 */
const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");

const app = express();

app.use(
  "/v5",
  createProxyMiddleware({
    target: "https://api.pinterest.com",
    changeOrigin: true,
    on: {
      proxyReq: (proxyReq, req) => {
        const auth = req.headers["authorization"];
        if (auth) proxyReq.setHeader("Authorization", auth);
      },
    },
  })
);

app.listen(3001, () => {
  console.log("Pinterest proxy → http://localhost:3001");
  console.log("Set VITE_API_BASE=http://localhost:3001 in .env");
});
