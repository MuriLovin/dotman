import { describe, it, expect, mock, beforeEach } from "bun:test";
import { ListCommand } from "./list";
import { ConfigManager } from "../core/config";
import { Logger } from "../utils/logger";

describe("ListCommand", () => {
  let listCommand: ListCommand;
  let mockConfigManager: any;
  let mockLogger: any;

  beforeEach(() => {
    mockConfigManager = {
      getLinks: mock(() => [
          { origin: "o1", target: "t1", type: "file", created: true },
          { origin: "o2", target: "t2", type: "file", created: false }
      ]),
    } as unknown as ConfigManager;

    mockLogger = {
      info: mock(() => {}),
    } as unknown as Logger;

    listCommand = new ListCommand(mockConfigManager, mockLogger);
  });

  it("should list all links", async () => {
    await listCommand.execute([]);

    expect(mockConfigManager.getLinks).toHaveBeenCalled();
    expect(mockLogger.info).toHaveBeenCalledTimes(2);
    expect(mockLogger.info).toHaveBeenCalledWith("o1 ---> t1: created");
    expect(mockLogger.info).toHaveBeenCalledWith("o2 ---> t2: not created");
  });
});
