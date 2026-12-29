import { model, Schema } from "mongoose";

const course = new Schema(
  {
    title: { type: String, required: true },
    description: String,
    creator: { type: String, required: true, immutable: true, select: false },
    modules: [{ type: Schema.Types.ObjectId, ref: "Module" }],
    tags: [{ type: String, trim: true }],
  },
  { timestamps: true, versionKey: false },
);
course.index({ creator: 1, _id: -1 });
export const Course = model("Course", course);
