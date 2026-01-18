import type { FilesystemManager } from "./filesystem-manager";

export type Link = {
  origin: string;
  target: string;
  type: string
  created?: boolean
}

export type Config = {
  links: Link[]
}

export class DotfileManager {
  private config: Config
  private filesystemManager: FilesystemManager;
  static instance: DotfileManager

  private constructor(config: Config, filesystemManager: FilesystemManager) {
    this.config = config;
    this.filesystemManager = filesystemManager;
  }

  public static async build(filesystemManager: FilesystemManager) {
    if (this.instance) {
      return this.instance;
    }

    const config = await Bun.file("dtm.json").json();
    return new this(config, filesystemManager);
  }

  public async createLinks() {
    for (const link of this.config.links) {
      link.origin = this.filesystemManager.resolvePath(link.origin);
      link.target = this.filesystemManager.resolvePath(link.target)

      try {
        await this.filesystemManager.createSymlink(link)
        link.created = true;
        console.log(`Link from ${link.origin} to ${link.target} created with type ${link.type}`)
      } catch (error: any) {
        if (error.code === "EEXIST") {
          console.log(`Link from ${link.origin} to ${link.target} already created with type ${link.type}`)
          link.created = true;
        }
      }
    }

    console.log("Links to create", this.config.links)

    await this.syncConfig();
  }

  public async removeLink(linkPath: string) {
    const linksToRemove = this.config.links.filter((link) => {
      const resolvedPath = this.filesystemManager.resolvePath(linkPath);
      return resolvedPath == link.target;
    })

    for (const link of linksToRemove) {
      this.filesystemManager.rm(link.target)
      link.created = false;
      console.log(`${link.target} removed`)
    }

    // linksToRemove.forEach((link) => {
    //   this.filesystemManager.rm(link.target)
    //   link.created = false;
    //   console.log(`${link.target} removed`)
    // })

    this.syncConfig();
  }

  public async addLink(link: Link) {
    await this.filesystemManager.createSymlink(link)
    link.created = true;

    this.config.links.push(link);
    this.syncConfig();
  }

  public async listLinks() {
    this.config.links.forEach((link) => {
      const createdFlag = link.created ? "created" : "not created"
      console.log(`${link.origin} ---> ${link.target}: ${createdFlag}`);
    });
  }

  public async purgeLinks() {
    for (const link of this.config.links) {
      await this.filesystemManager.rm(link.target);
      link.created = false;
    }

    this.syncConfig();
  }

  private async syncConfig() {
    await this.filesystemManager.writeFile("dtm.json", JSON.stringify(this.config));
  }
}
