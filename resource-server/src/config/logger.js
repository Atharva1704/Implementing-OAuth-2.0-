import pino from "pino";

const isDevelopment = true; // process.env.NODE_ENV === "development";

const transport = pino.transport({
  targets: [
    // Console logs
    {
      target: isDevelopment ? "pino-pretty" : "pino/file",
      level: "info",
      options: isDevelopment
        ? {
            colorize: true,
          }
        : {
            destination: 1, // stdout
          },
    },

    // File logs
    {
      target: "pino/file",
      level: "info",
      options: {
        destination: "./logs/app.log",
        mkdir: true,
      },
    },
  ],
});

const logger = pino(
  {
    level: process.env.LOG_LEVEL || "info",
  },
  transport
);

export default logger;
