import { describe, it, expect, mock, beforeEach } from "bun:test";
import { PurgeCommand } from "./purge";
import { ConfigManager } from "../core/config";
import { Filesystem } from "../core/filesystem";
import { Logger } from "../utils/logger";

describe("PurgeCommand", () => {
  let purgeCommand: PurgeCommand;
  let mockConfigManager: any;
  let mockFilesystem: any;
  let mockLogger: any;

  beforeEach(() => {
    mockConfigManager = {
      getLinks: mock(() => [
          { origin: "o1", target: "t1", type: "file", created: true },
          { origin: "o2", target: "t2", type: "file", created: false }
      ]),
      updateLink: mock(() => {}),
      save: mock(async () => {}),
    } as unknown as ConfigManager;

    mockFilesystem = {
      resolvePath: mock((path) => `/resolved/${path}`),
      rm: mock(async () => {}),
    } as unknown as Filesystem;

    mockLogger = {
      info: mock(() => {}),
      warn: mock(() => {}),
    } as unknown as Logger;

    purgeCommand = new PurgeCommand(mockConfigManager, mockFilesystem, mockLogger);
  });

  it("should remove created links", async () => {
    await purgeCommand.execute([]);

    expect(mockFilesystem.rm).toHaveBeenCalledWith("/resolved/t1");
    expect(mockFilesystem.rm).toHaveBeenCalledTimes(1);

    expect(mockConfigManager.updateLink).toHaveBeenCalled();
    expect(mockConfigManager.save).toHaveBeenCalled();
  });

  it("should handle rm errors", async () => {
    mockFilesystem.rm = mock(async () => {
        throw new Error("Failed");
    });

    await purgeCommand.execute([]);

    expect(mockLogger.warn).toHaveBeenCalledWith(expect.stringContaining("Failed to remove"));
    expect(mockConfigManager.updateLink).toHaveBeenCalled();
  });
});
