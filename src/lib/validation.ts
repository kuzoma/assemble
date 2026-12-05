import { z } from "zod";

export const createOutingSchema = z.object({
  presetId: z.enum([
    "beach",
    "movie",
    "restaurant",
    "get-together",
    "party",
    "game-outing",
    "picnic",
    "custom",
  ]),
  accentKey: z.enum([
    "teal",
    "indigo",
    "coral",
    "amber",
    "rose",
    "cobalt",
    "sage",
    "slate",
    "red",
  ]),
  title: z
    .string()
    .trim()
    .min(2, "Enter an outing title (at least 2 characters) so friends know what they are joining.")
    .max(80, "Keep the title under 80 characters so it stays readable on phones."),
  hostName: z
    .string()
    .trim()
    .min(1, "Enter your display name so friends see who started the outing.")
    .max(40, "Keep your display name under 40 characters."),
  enabledBlocks: z
    .array(z.enum(["date_poll", "place_poll", "bring_list", "notes"]))
    .min(1, "Keep at least one planning block enabled for the room."),
  starterItems: z
    .array(z.string().trim().min(1).max(60))
    .max(25, "Start with 25 checklist items or fewer. You can add more in the room."),
  notes: z
    .string()
    .trim()
    .max(500, "Keep the starting note under 500 characters.")
    .optional()
    .default(""),
});

export type CreateOutingInput = z.infer<typeof createOutingSchema>;
