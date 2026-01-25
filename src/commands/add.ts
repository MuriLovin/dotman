import type { Command } from "./command.interface";
import { ConfigManager } from "../core/config";
import { Filesystem } from "../core/filesystem";
import { Logger } from "../utils/logger";

export class AddCommand implements Command {
  constructor(
    private configManager: ConfigManager,
    private filesystem: Filesystem,
    private logger: Logger
  ) {}

  async execute(args: string[]): Promise<void> {
    const origin = args[0];
    const target = args[1];
    const type = args[2];

    if (!origin || !target || !type) {
      this.logger.error("It's necessary pass origin, target and type in this order");
      process.exit(1);
    }

    const resolvedOrigin = this.filesystem.resolvePath(origin);
    const resolvedTarget = this.filesystem.resolvePath(target);

    
    try {
        await this.filesystem.createSymlink(resolvedOrigin, resolvedTarget, type);
        this.logger.info(`Link from ${resolvedOrigin} to ${resolvedTarget} created with type ${type}`);
        
        this.configManager.addLink({ 
            origin, 
            target, 
            type, 
            created: true 
        });
        await this.configManager.save();

    } catch (e: any) {
        this.logger.error(`Failed to create link: ${e.message}`);
        process.exit(1);
    }
  }
}
