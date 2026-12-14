import { randomBytes } from "node:crypto";
import { writeFileSync, existsSync } from "node:fs";
if (!existsSync(".env"))
  writeFileSync(
    ".env",
    "ADMIN_SECRET=" + randomBytes(24).toString("hex") + "\n",
    { flag: "wx", mode: 0o600 },
  );
console.log(
  "Your local admin password is the ADMIN_SECRET value in .env. Never commit it.",
);
