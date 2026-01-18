import { parseArgs } from "util";
import { DotfileManager } from "./dotfile-manager";
import { FilesystemManager } from "./filesystem-manager";

const { positionals } = parseArgs({
  args: Bun.argv,
  strict: true,
  allowPositionals: true,
});

const args = positionals.slice(2);
const op = args.shift();

const operations = ["setup", "add", "rm", "ls", "purge"];

if (!op || !operations.includes(op)) {
  console.log("Operation not supported")
  process.exit(1);
}

const filesystemManager = new FilesystemManager();
const dtm = await DotfileManager.build(filesystemManager);

if (args.length < 1 && !["ls", "setup", "purge"].includes(op.toLowerCase())) {
  console.log("Its necessary to pass a value for operation");
  process.exit(1)
}

switch (op.toLowerCase()) {
  case "setup":
    await dtm.createLinks();
    break
  case "rm":
    const value = args[0];

    if (!value) {
      console.log("Invalid path to remove")
      process.exit(1);
    }

    await dtm.removeLink(value)
    break;
  case "add":
    const origin = args[0];
    const target = args[1];
    const type = args[2];

    if (!origin || !target || !type) {
      console.log("It's necessary pass origin, target and type in this order");
      process.exit(1)
    }

    await dtm.addLink({ origin, target, type })
    break;
  case "ls":
    await dtm.listLinks();
    break;
  case "purge":
    dtm.purgeLinks();
    break;
}
