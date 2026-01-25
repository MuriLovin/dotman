import os from "node:os"
import path from "path"
import { unlink, symlink, writeFile, exists } from "fs/promises";
import { Logger } from "../utils/logger";

export class Filesystem {
  private logger: Logger;

  constructor(logger: Logger) {
    this.logger = logger;
  }

  public resolvePath(systemPath: string): string {
    let newPath = systemPath
    if (systemPath.startsWith('~')) {
      newPath = systemPath.replace("~", os.homedir());
    }

    return path.resolve(newPath);
  }

  public async createSymlink(origin: string, target: string, type: string) {
    try {
        await symlink(origin, target, type);
    } catch (e: any) {
        if (e.code === 'EEXIST') {
            throw new Error(`Link already exists`);
        }
        throw e;
    }
  }

  public async rm(filePath: string) {
    await unlink(filePath);
  }

  public async writeFile(filePath: string, data: string) {
    await writeFile(filePath, data);
  }

  public async exists(filePath: string): Promise<boolean> {
      return await exists(filePath);
  }
}
