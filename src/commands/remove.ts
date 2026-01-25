import type { Command } from "./command.interface";
import { ConfigManager } from "../core/config";
import { Filesystem } from "../core/filesystem";
import { Logger } from "../utils/logger";

export class RemoveCommand implements Command {
  constructor(
    private configManager: ConfigManager,
    private filesystem: Filesystem,
    private logger: Logger
  ) { }

  async execute(args: string[]): Promise<void> {
    const value = args[0];

    if (!value) {
      this.logger.error("Invalid path to remove");
      process.exit(1);
    }

    const resolvedInput = this.filesystem.resolvePath(value);

    const links = this.configManager.getLinks();
    const linksToRemove = links.filter(link => {
      const resolvedLinkTarget = this.filesystem.resolvePath(link.target);
      return resolvedLinkTarget === resolvedInput || link.target === value;
    });

    for (const link of linksToRemove) {
      const target = this.filesystem.resolvePath(link.target);
      try {
        await this.filesystem.rm(target);
        this.logger.info(`${target} removed`);

        this.configManager.removeLink(link.target);
      } catch (e: any) {
        this.logger.error(`Failed to remove ${target}: ${e.message}`);
      }
    }

    await this.configManager.save();
  }
}
