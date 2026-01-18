import os from "node:os"
import path from "path"
import { unlink, symlink, writeFile } from "fs/promises";
import type { Link } from "./dotfile-manager";

export class FilesystemManager {
  public resolvePath(systemPath: string): string {
    let newPath = systemPath
    if (systemPath.startsWith('~')) {
      newPath = systemPath.replace("~", os.homedir());
    }

    return path.resolve(newPath);
  }

  public async createSymlink(link: Link) {
    await symlink(link.origin, link.target, link.type)
  }

  public async rm(filePath: string) {
    await unlink(filePath);
  }

  public async writeFile(filePath: string, data: string) {
    await writeFile(filePath, data);
  }
}

