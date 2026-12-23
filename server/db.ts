// App data layer — the DB client lives here.
//
// `getDb()` returns a Drizzle client bound to the app's `schema`.

import { createGetDb } from "@agent-native/core/db";
import * as schema from "../drizzle/schema";

export const getDb = createGetDb(schema);
export { schema };
