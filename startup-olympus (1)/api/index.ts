import { startServer } from '../server.ts';

let app;

export default async function handler(req, res) {
  if (!app) {
    app = await startServer(false);
  }
  app(req, res);
}
