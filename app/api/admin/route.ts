import { handle } from "../handler.ts";
export function POST(req: Request) {
  return handle(req, true);
}
