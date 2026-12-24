import mongoose, { Schema, type Model, type InferSchemaType } from "mongoose";

const SparkSchema = new Schema(
  {
    id: { type: String, required: true },
    memberId: { type: String, required: true },
    memberName: { type: String, required: true },
    message: { type: String, required: true, maxlength: 120 },
    createdAt: { type: String, required: true },
  },
  { _id: false }
);

const CrewSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    tagline: { type: String, default: "Every rep moves us forward", maxlength: 90 },
    isDemo: { type: Boolean, default: false },
    milestoneTarget: { type: Number, default: 25, min: 5, max: 500 },
    createdAt: { type: String, required: true },
  },
  { timestamps: false, versionKey: false }
);

const MemberSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    crewId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 40 },
    initials: { type: String, required: true, maxlength: 3 },
    avatarColor: { type: String, default: "#B7FF00" },
    city: { type: String, default: "Home", maxlength: 40 },
    timezone: { type: String, default: "UTC", maxlength: 60 },
    goalStyle: { type: String, default: "Moving gently, together", maxlength: 90 },
    isPaused: { type: Boolean, default: false },
    pauseReason: { type: String, default: null, maxlength: 100 },
    pausedAt: { type: String, default: null },
    isGuestDemo: { type: Boolean, default: false },
    createdAt: { type: String, required: true },
  },
  { timestamps: false, versionKey: false }
);

const MoveSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    crewId: { type: String, required: true, index: true },
    memberId: { type: String, required: true, index: true },
    memberName: { type: String, required: true },
    memberInitials: { type: String, required: true },
    memberColor: { type: String, default: "#B7FF00" },
    memberCity: { type: String, default: "Home" },
    category: {
      type: String,
      enum: ["walk", "yoga", "stretch", "bodyweight", "gym", "play"],
      required: true,
    },
    effortFeel: {
      type: String,
      enum: ["easy", "steady", "strong"],
      default: "easy",
    },
    note: { type: String, default: "", maxlength: 180 },
    durationMinutes: { type: Number, default: null, min: 1, max: 240 },
    isDurationPrivate: { type: Boolean, default: true },
    kind: { type: String, enum: ["move", "rest"], default: "move" },
    aiSuggested: { type: Boolean, default: false },
    sparks: { type: [SparkSchema], default: [] },
    dayKey: { type: String, required: true, index: true },
    createdAt: { type: String, required: true },
  },
  { timestamps: false, versionKey: false }
);

export type CrewDoc = InferSchemaType<typeof CrewSchema>;
export type MemberDoc = InferSchemaType<typeof MemberSchema>;
export type MoveDoc = InferSchemaType<typeof MoveSchema>;

export const CrewModel: Model<CrewDoc> =
  (mongoose.models.WaylineCrew as Model<CrewDoc>) ||
  mongoose.model<CrewDoc>("WaylineCrew", CrewSchema, "wayline_crews");

export const MemberModel: Model<MemberDoc> =
  (mongoose.models.WaylineMember as Model<MemberDoc>) ||
  mongoose.model<MemberDoc>("WaylineMember", MemberSchema, "wayline_members");

export const MoveModel: Model<MoveDoc> =
  (mongoose.models.WaylineMove as Model<MoveDoc>) ||
  mongoose.model<MoveDoc>("WaylineMove", MoveSchema, "wayline_moves");
