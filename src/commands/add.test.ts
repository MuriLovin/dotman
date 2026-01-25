import { describe, it, expect, mock, beforeEach } from "bun:test";
import { AddCommand } from "./add";
import { ConfigManager } from "../core/config";
import { Filesystem } from "../core/filesystem";
import { Logger } from "../utils/logger";

describe("AddCommand", () => {
  let addCommand: AddCommand;
  let mockConfigManager: any;
  let mockFilesystem: any;
  let mockLogger: any;

  beforeEach(() => {
    mockConfigManager = {
      addLink: mock((link) => {}),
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

    addCommand = new AddCommand(mockConfigManager, mockFilesystem, mockLogger);
  });

  it("should add a link successfully", async () => {
    const args = ["origin", "target", "type"];
    await addCommand.execute(args);

    expect(mockFilesystem.createSymlink).toHaveBeenCalledWith("/resolved/origin", "/resolved/target", "type");
    expect(mockConfigManager.addLink).toHaveBeenCalled();
    expect(mockConfigManager.save).toHaveBeenCalled();
    expect(mockLogger.info).toHaveBeenCalled();
  });

  it("should fail if args are missing", async () => {
    const originalExit = process.exit;
    let exitCode: number | undefined;
    process.exit = mock((code) => {
        exitCode = code;
        throw new Error("process.exit called");
    }) as any;

    try {
        await addCommand.execute(["origin"]);
    } catch (e) {
        // expected
    }

    expect(mockLogger.error).toHaveBeenCalledWith("It's necessary pass origin, target and type in this order");
    expect(exitCode).toBe(1);

    process.exit = originalExit;
  });
});
