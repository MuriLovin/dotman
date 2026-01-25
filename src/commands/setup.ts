import type { Command } from "./command.interface";
import { ConfigManager } from "../core/config";
import { Filesystem } from "../core/filesystem";
import { Logger } from "../utils/logger";

export class SetupCommand implements Command {
  constructor(
    private configManager: ConfigManager,
    private filesystem: Filesystem,
    private logger: Logger
  ) {}

  async execute(args: string[]): Promise<void> {
    const links = this.configManager.getLinks();

    for (const link of links) {
      const origin = this.filesystem.resolvePath(link.origin);
      const target = this.filesystem.resolvePath(link.target);

      try {
        await this.filesystem.createSymlink(origin, target, link.type);
        link.created = true;
        this.logger.info(`Link from ${origin} to ${target} created with type ${link.type}`);
      } catch (error: any) {
         if (error.message === 'Link already exists') {
            this.logger.info(`Link from ${origin} to ${target} already created with type ${link.type}`);
            link.created = true;
         } else {
             this.logger.error(`Failed to create link ${origin} -> ${target}: ${error.message}`);
         }
      }
      this.configManager.updateLink(link);
    }
    
    await this.configManager.save();
  }
}
