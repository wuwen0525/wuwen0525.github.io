import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync("dist/.openai", { recursive: true });
copyFileSync(".openai/hosting.json", "dist/.openai/hosting.json");

console.log("Prepared Sites deployment metadata in dist/.openai/");
