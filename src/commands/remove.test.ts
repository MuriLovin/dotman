import { describe, it, expect, mock, beforeEach } from "bun:test";
import { RemoveCommand } from "./remove";
import { ConfigManager } from "../core/config";
import { Filesystem } from "../core/filesystem";
import { Logger } from "../utils/logger";

describe("RemoveCommand", () => {
  let removeCommand: RemoveCommand;
  let mockConfigManager: any;
  let mockFilesystem: any;
  let mockLogger: any;

  beforeEach(() => {
    mockConfigManager = {
      getLinks: mock(() => [
          { origin: "o1", target: "t1", type: "file" },
          { origin: "o2", target: "t2", type: "file" }
      ]),
      removeLink: mock((target) => {}),
      save: mock(async () => {}),
    } as unknown as ConfigManager;

    mockFilesystem = {
      resolvePath: mock((path) => `/resolved/${path}`),
      rm: mock(async () => {}),
    } as unknown as Filesystem;

    mockLogger = {
      info: mock(() => {}),
      error: mock(() => {}),
    } as unknown as Logger;

    removeCommand = new RemoveCommand(mockConfigManager, mockFilesystem, mockLogger);
  });

  it("should remove link if target matches", async () => {
    const args = ["t1"];
    await removeCommand.execute(args);

    expect(mockFilesystem.rm).toHaveBeenCalledWith("/resolved/t1");
    expect(mockConfigManager.removeLink).toHaveBeenCalledWith("t1");
    expect(mockConfigManager.save).toHaveBeenCalled();
  });

  it("should fail if no arg provided", async () => {
    const originalExit = process.exit;
    let exitCode: number | undefined;
    process.exit = mock((code) => {
        exitCode = code;
        throw new Error("process.exit called");
    }) as any;

    try {
        await removeCommand.execute([]);
    } catch (e) {
        // expected
    }

    expect(mockLogger.error).toHaveBeenCalledWith("Invalid path to remove");
    expect(exitCode).toBe(1);

    process.exit = originalExit;
  });
});
