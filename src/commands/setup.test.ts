import { describe, it, expect, mock, beforeEach } from "bun:test";
import { SetupCommand } from "./setup";
import { ConfigManager } from "../core/config";
import { Filesystem } from "../core/filesystem";
import { Logger } from "../utils/logger";

describe("SetupCommand", () => {
  let setupCommand: SetupCommand;
  let mockConfigManager: any;
  let mockFilesystem: any;
  let mockLogger: any;

  beforeEach(() => {
    mockConfigManager = {
      getLinks: mock(() => [
          { origin: "o1", target: "t1", type: "file" }
      ]),
      updateLink: mock(() => {}),
      save: mock(async () => {}),
    } as unknown as ConfigManager;

    mockFilesystem = {
      resolvePath: mock((path) => `/resolved/${path}`),
      createSymlink: mock(async () => {}),
    } as unknown as Filesystem;

    mockLogger = {
      info: mock(() => {}),
      error: mock(() => {}),
    } as unknown as Logger;

    setupCommand = new SetupCommand(mockConfigManager, mockFilesystem, mockLogger);
  });

  it("should create links from config", async () => {
    await setupCommand.execute([]);

    expect(mockFilesystem.createSymlink).toHaveBeenCalledWith("/resolved/o1", "/resolved/t1", "file");
    expect(mockConfigManager.updateLink).toHaveBeenCalled();
    expect(mockConfigManager.save).toHaveBeenCalled();
  });

  it("should handle existing links gracefully", async () => {
    mockFilesystem.createSymlink = mock(async () => {
        throw new Error('Link already exists');
    });

    await setupCommand.execute([]);

    expect(mockLogger.info).toHaveBeenCalledWith(expect.stringContaining("already created"));
    expect(mockConfigManager.updateLink).toHaveBeenCalled();
    expect(mockConfigManager.save).toHaveBeenCalled();
  });
});
