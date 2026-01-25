import type { Command } from "./command.interface";
import { ConfigManager } from "../core/config";
import { Filesystem } from "../core/filesystem";
import { Logger } from "../utils/logger";

export class PurgeCommand implements Command {
  constructor(
    private configManager: ConfigManager,
    private filesystem: Filesystem,
    private logger: Logger
  ) { }

  async execute(args: string[]): Promise<void> {
    const links = this.configManager.getLinks();

    for (const link of links) {
      if (!link.created) continue;

      const target = this.filesystem.resolvePath(link.target);
      try {
        await this.filesystem.rm(target);
        link.created = false;
        this.logger.info(`${target} removed`);
      } catch (e: any) {
        this.logger.warn(`Failed to remove ${target}: ${e.message}`);
      }
      this.configManager.updateLink(link);
    }

    await this.configManager.save();
  }
}
