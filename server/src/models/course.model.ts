import { model, Schema } from "mongoose";

const lesson = new Schema({
  title: { type: String, required: true },
  objectives: [String],
  keyTopics: [String],
  suggestedReadings: [String],
});

const moduleOutline = new Schema({
  title: { type: String, required: true },
  lessons: [lesson],
});

const course = new Schema({
  owner: { type: String, required: true, immutable: true, select: false },
  title: { type: String, required: true },
  description: { type: String, required: true },
  modules: [moduleOutline],
}, { timestamps: true, versionKey: false });

course.index({ owner: 1, _id: -1 });

export const Course = model("Course", course);
