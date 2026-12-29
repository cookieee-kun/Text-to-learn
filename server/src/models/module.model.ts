import { model, Schema } from "mongoose";

export const Module = model(
  "Module",
  new Schema(
    {
      title: { type: String, required: true },
      course: {
        type: Schema.Types.ObjectId,
        ref: "Course",
        required: true,
        index: true,
      },
      lessons: [{ type: Schema.Types.ObjectId, ref: "Lesson" }],
    },
    { timestamps: true, versionKey: false },
  ),
);
