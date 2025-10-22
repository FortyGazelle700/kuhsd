// Importing terminal styling utilities
import styles from "ansi-styles";
import { Database } from "bun:sqlite";

const db = new Database(":memory:");

db.run(
  "CREATE TABLE IF NOT EXISTS options (id INTEGER PRIMARY KEY AUTOINCREMENT, key TEXT, value TEXT)"
);

// Server Configuration + Logging
const SERVER_PORT = 3000;
const ROUTE_DEBUGGING = true;

// Bun Server
const server = Bun.serve({
  port: SERVER_PORT,
  development: process.env.NODE_ENV != "production",
  async fetch(req) {
    // Convert text url path to URL object
    const url = new URL(req.url);

    // Log request method and path with styling, block if method not allowed
    switch (req.method) {
      case "GET":
        if (ROUTE_DEBUGGING)
          console.info(
            `${styles.bold.open}${styles.color.green.open}[GET]  ${styles.reset.close}`,
            `${styles.color.greenBright.open}${url.pathname}${styles.reset.close}`
          );
        break;
      case "POST":
        if (ROUTE_DEBUGGING)
          console.info(
            `${styles.bold.open}${styles.color.yellow.open}[POST] ${styles.reset.close}`,
            `${styles.color.yellowBright.open}${url.pathname}${styles.reset.close}`
          );
        break;
      case "PUT":
        if (ROUTE_DEBUGGING)
          console.info(
            `${styles.bold.open}${styles.color.cyan.open}[PUT]  ${styles.reset.close}`,
            `${styles.color.cyanBright.open}${url.pathname}${styles.reset.close}`
          );
        break;
      case "DELETE":
        if (ROUTE_DEBUGGING)
          console.info(
            `${styles.bold.open}${styles.color.red.open}[DELETE]${styles.reset.close}`,
            `${styles.color.redBright.open}${url.pathname}${styles.reset.close}`
          );
        break;
      default:
        if (ROUTE_DEBUGGING)
          console.info(
            `${styles.bold.open}${styles.color.red.open}[${
              req.method
            }]${" ".repeat(5 - req.method.length)}${styles.reset.close}`,
            `${styles.color.redBright.open}${url.pathname}${styles.reset.close}`
          );
        return new Response("Method Not Allowed", { status: 405 });
    }

    // Route handling
    if (url.pathname == "/") {
      // index page
      if (req.method != "GET") {
        if (ROUTE_DEBUGGING)
          console.warn(
            `${styles.bold.open}${styles.color.red.open} ╰──── [405] METHOD NOT ALLOWED${styles.reset.close}`,
            `${styles.color.redBright.open}${url.pathname}${styles.reset.close}`
          );
        return new Response("Method Not Allowed", { status: 405 });
      }
      const file = Bun.file("./client/index.html");
      if (ROUTE_DEBUGGING)
        console.info(
          `${styles.bold.open}${styles.color.green.open} ╰──── [200] OK${styles.reset.close}`,
          `${styles.color.greenBright.open}${url.pathname}${styles.reset.close}`
        );
      return new Response(file);
    } else if (!url.pathname.startsWith("/api")) {
      // static file serving
      if (req.method != "GET") {
        if (ROUTE_DEBUGGING)
          console.warn(
            `${styles.bold.open}${styles.color.yellow.open} ╰──── [405] METHOD NOT ALLOWED${styles.reset.close}`,
            `${styles.color.yellowBright.open}${url.pathname}${styles.reset.close}`
          );
        return new Response("Method Not Allowed", { status: 405 });
      }
      const file = Bun.file("./client" + url.pathname);
      if (!(await file.exists())) {
        if (ROUTE_DEBUGGING)
          console.warn(
            `${styles.bold.open}${styles.color.red.open} ╰──── [ERR] FILE REQUEST FAILED${styles.reset.close}`,
            `${styles.color.redBright.open}./client${url.pathname}${styles.reset.close}`
          );
        if (ROUTE_DEBUGGING)
          console.warn(
            `${styles.bold.open}${styles.color.red.open} ╰──── [404] RESOURCE NOT FOUND${styles.reset.close}`,
            `${styles.color.redBright.open}${url.pathname}${styles.reset.close}`
          );
        return new Response("Not Found", { status: 404 });
      }
      if (ROUTE_DEBUGGING)
        console.warn(
          `${styles.bold.open}${styles.color.green.open} ╰──── [200] OK${styles.reset.close}`,
          `${styles.color.greenBright.open}${url.pathname}${styles.reset.close}`
        );
      return new Response(file);
    } else {
      // api routes
      switch (url.pathname) {
        case "/api/health":
          if (req.method != "GET") {
            if (ROUTE_DEBUGGING)
              console.warn(
                `${styles.bold.open}${styles.color.red.open} ╰──── [405] METHOD NOT ALLOWED${styles.reset.close}`,
                `${styles.color.redBright.open}${url.pathname}${styles.reset.close}`
              );
            return new Response("Method Not Allowed", { status: 405 });
          }
          if (ROUTE_DEBUGGING)
            console.info(
              `${styles.bold.open}${styles.color.green.open} ╰──── [200] OK${styles.reset.close}`,
              `${styles.color.greenBright.open}${url.pathname}${styles.reset.close}`
            );
          return new Response("OK", { status: 200 });
        case "/api/pdf":
          if (req.method != "POST") {
            if (ROUTE_DEBUGGING)
              console.warn(
                `${styles.bold.open}${styles.color.red.open} ╰──── [405] METHOD NOT ALLOWED${styles.reset.close}`,
                `${styles.color.redBright.open}${url.pathname}${styles.reset.close}`
              );
            return new Response("Method Not Allowed", { status: 405 });
          }
          const { default: imageToPDF, sizes } = await import("image-to-pdf");
          const pdfBuffer = await imageToPDF([await req.text()], sizes.LETTER);
          if (ROUTE_DEBUGGING)
            console.info(
              `${styles.bold.open}${styles.color.green.open} ╰──── [200] OK${styles.reset.close}`,
              `${styles.color.greenBright.open}${url.pathname}${styles.reset.close}`
            );
          return new Response(pdfBuffer, {
            status: 200,
            headers: {
              "Content-Type": "application/pdf",
              "Content-Disposition": "attachment; filename=document.pdf",
            },
          });
        case "/api/remove-bg":
          if (req.method != "POST") {
            if (ROUTE_DEBUGGING)
              console.warn(
                `${styles.bold.open}${styles.color.red.open} ╰──── [405] METHOD NOT ALLOWED${styles.reset.close}`,
                `${styles.color.redBright.open}${url.pathname}${styles.reset.close}`
              );
            return new Response("Method Not Allowed", { status: 405 });
          }
          const { removeBackground } = await import(
            "@imgly/background-removal-node"
          );
          const data = await req.text();
          if (data == "") {
            if (ROUTE_DEBUGGING)
              console.warn(
                `${styles.bold.open}${styles.color.red.open} ╰──── [400] BAD REQUEST${styles.reset.close}`,
                `${styles.color.redBright.open}${url.pathname}${styles.reset.close}`
              );
            return new Response("Bad Request", { status: 400 });
          }
          const file = await fetch(data).then((res) => res.blob());
          const blob = await removeBackground(file);
          const buffer = Buffer.from(await blob.arrayBuffer());
          const dataURL = `data:image/png;base64,${buffer.toString("base64")}`;
          if (ROUTE_DEBUGGING)
            console.info(
              `${styles.bold.open}${styles.color.green.open} ╰──── [200] OK${styles.reset.close}`,
              `${styles.color.greenBright.open}${url.pathname}${styles.reset.close}`
            );
          return new Response(dataURL, { status: 200 });
        case "/api/options":
          if (req.method == "GET") {
            const key = new URL(req.url).searchParams.get("key") ?? "";
            const stmt = db.prepare("SELECT value FROM options WHERE key = ?");
            const row = stmt.get(key) as { value: string } | undefined;
            const code = row ? row.value : null;
            if (ROUTE_DEBUGGING)
              console.info(
                `${styles.bold.open}${styles.color.green.open} ╰──── [200] OK${styles.reset.close}`,
                `${styles.color.greenBright.open}${url.pathname}${styles.reset.close}`
              );
            return new Response(code ?? "", { status: 200 });
          } else if (req.method == "POST") {
            const code = Math.floor(Math.random() * 999999 + 1);
            await db.run("INSERT INTO options (key, value) VALUES (?, ?)", [
              code,
              await req.text(),
            ]);
            if (ROUTE_DEBUGGING)
              console.info(
                `${styles.bold.open}${styles.color.green.open} ╰──── [200] OK${styles.reset.close}`,
                `${styles.color.greenBright.open}${url.pathname}${styles.reset.close}`
              );
            return new Response(String(code), { status: 200 });
          } else {
            return new Response("Method Not Allowed", { status: 405 });
          }
        case "/api/qr":
          if (req.method != "GET") {
            if (ROUTE_DEBUGGING)
              console.warn(
                `${styles.bold.open}${styles.color.red.open} ╰──── [405] METHOD NOT ALLOWED${styles.reset.close}`,
                `${styles.color.redBright.open}${url.pathname}${styles.reset.close}`
              );
            return new Response("Method Not Allowed", { status: 405 });
          }
          const QRCode = await import("qrcode");
          const text = new URL(req.url).searchParams.get("text") ?? "";
          if (text == "") {
            if (ROUTE_DEBUGGING)
              console.warn(
                `${styles.bold.open}${styles.color.red.open} ╰──── [400] BAD REQUEST${styles.reset.close}`,
                `${styles.color.redBright.open}${url.pathname}${styles.reset.close}`
              );
            return new Response("Bad Request", { status: 400 });
          }
          const qrDataURL = await QRCode.toDataURL(text, {
            errorCorrectionLevel: "H",
            type: "image/png",
            margin: 1,
            color: {
              dark: "#000000",
              light: "#FFFFFF",
            },
          });
          if (ROUTE_DEBUGGING)
            console.info(
              `${styles.bold.open}${styles.color.green.open} ╰──── [200] OK${styles.reset.close}`,
              `${styles.color.greenBright.open}${url.pathname}${styles.reset.close}`
            );
          return new Response(qrDataURL, { status: 200 });
        default:
          if (ROUTE_DEBUGGING)
            console.warn(
              `${styles.bold.open}${styles.color.red.open} ╰──── [404] RESOURCE NOT FOUND${styles.reset.close}`,
              `${styles.color.redBright.open}${url.pathname}${styles.reset.close}`
            );
          return new Response("Not Found", { status: 404 });
      }
    }
  },
});

// Log server start message with styling
console.log(
  `${styles.bold.open}${styles.color.blue.open}[START]${styles.reset.close}`,
  `${styles.color.blueBright.open}Starting on http://localhost:${server.port}/`
);
