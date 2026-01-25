import type { Command } from "./command.interface";
import { ConfigManager } from "../core/config";
import { Logger } from "../utils/logger";

export class ListCommand implements Command {
  constructor(
    private configManager: ConfigManager,
    private logger: Logger
  ) {}

  async execute(args: string[]): Promise<void> {
    const links = this.configManager.getLinks();
    links.forEach((link) => {
      const createdFlag = link.created ? "created" : "not created";
      this.logger.info(`${link.origin} ---> ${link.target}: ${createdFlag}`);
    });
  }
}
