import { model, Schema } from "mongoose";

export const Lesson = model(
  "Lesson",
  new Schema(
    {
      title: { type: String, required: true },
      content: { type: [Schema.Types.Mixed], required: true },
      isEnriched: { type: Boolean, default: false },
      generationStartedAt: { type: Date, select: false },
      module: {
        type: Schema.Types.ObjectId,
        ref: "Module",
        required: true,
        index: true,
      },
      objectives: [String],
      keyTopics: [String],
      suggestedReadings: [String],
    },
    { versionKey: false },
  ),
);
