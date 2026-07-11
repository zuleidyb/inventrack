import "dotenv/config";
import { app } from "./app";

const PORT = process.env.PORT || 4001;
app.listen(PORT, () => {
  console.log(`InvenTrack API listening on http://localhost:${PORT}`);
});