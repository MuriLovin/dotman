import { Filesystem } from "./filesystem";

export type Link = {
  origin: string;
  target: string;
  type: string;
  created?: boolean;
}

export type ConfigData = {
  links: Link[];
}

export class ConfigManager {
  private configPath = "dtm.json"; 
  private filesystem: Filesystem;
  private data: ConfigData = { links: [] };

  constructor(filesystem: Filesystem) {
    this.filesystem = filesystem;
  }

  public async load() {
    try {
      if (await this.filesystem.exists(this.configPath)) {
        const file = Bun.file(this.configPath);
        this.data = await file.json();
      }
    } catch (e) {
      this.data = { links: [] };
    }
  }

  public async save() {
    await this.filesystem.writeFile(this.configPath, JSON.stringify(this.data, null, 2));
  }

  public getLinks(): Link[] {
    return this.data.links;
  }

  public addLink(link: Link) {
    this.data.links.push(link);
  }

  public removeLink(targetPath: string) {
    this.data.links = this.data.links.filter(l => l.target !== targetPath);
  }

  public updateLink(link: Link) {
      const index = this.data.links.findIndex(l => l.target === link.target);
      if (index !== -1) {
          this.data.links[index] = link;
      }
  }
}
