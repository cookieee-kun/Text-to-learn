import type { z } from "zod";
import type { pagination } from "../validators/course.schema.js";

export type PaginationQuery = z.infer<typeof pagination>;
