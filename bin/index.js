#!/usr/bin/env node
import { runCli } from "../src/cli.js";
import process from "node:process";

runCli().catch((error) => {
  console.error(error?.message ?? error);
  process.exitCode = 1;
});
