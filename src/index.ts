#!/usr/bin/env bun
import { parseArgs } from "util";
import { Filesystem } from "./core/filesystem";
import { ConfigManager } from "./core/config";
import { Logger } from "./utils/logger";
import { SetupCommand } from "./commands/setup";
import { AddCommand } from "./commands/add";
import { RemoveCommand } from "./commands/remove";
import { ListCommand } from "./commands/list";
import { PurgeCommand } from "./commands/purge";

const { positionals } = parseArgs({
  args: Bun.argv,
  strict: true,
  allowPositionals: true,
});

const args = positionals.slice(2);
const op = args.shift()?.toLowerCase();

const logger = new Logger();
const filesystem = new Filesystem(logger);
const configManager = new ConfigManager(filesystem);

await configManager.load();

const commands: Record<string, any> = {
  setup: new SetupCommand(configManager, filesystem, logger),
  add: new AddCommand(configManager, filesystem, logger),
  rm: new RemoveCommand(configManager, filesystem, logger),
  ls: new ListCommand(configManager, logger),
  purge: new PurgeCommand(configManager, filesystem, logger),
};

if (!op || !commands[op]) {
  logger.error("Operation not supported");
  process.exit(1);
}

try {
  await commands[op].execute(args);
} catch (error: any) {
  logger.error(`Operation failed: ${error.message}`);
  process.exit(1);
}
