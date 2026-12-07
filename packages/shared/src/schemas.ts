import { z } from 'zod';

export const NameSchema = z
  .string()
  .min(2, 'Name must be at least 2 characters')
  .max(16, 'Name must be at most 16 characters')
  .transform((s) => s.trim());

export const RoomCodeSchema = z
  .string()
  .length(5)
  .regex(/^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{5}$/);

export const ClueSchema = z
  .string()
  .min(1)
  .max(30)
  .refine((s) => s.trim().split(/\s+/).length <= 3, {
    message: 'Clue must be 1 to 3 words',
  });

export const RoomCreateSchema = z.object({
  name: NameSchema,
});

export const RoomJoinSchema = z.union([
  z.object({ code: RoomCodeSchema, name: NameSchema }),
  z.object({ code: RoomCodeSchema, token: z.string().length(32) }),
]);

export const HostKickSchema = z.object({ playerId: z.string() });

export const HostSettingsSchema = z.object({
  clueSec: z.union([z.literal(15), z.literal(25), z.literal(40)]),
  discussSec: z.union([z.literal(60), z.literal(90), z.literal(120)]),
  category: z.enum(['All', 'Food', 'Naija life', 'Places', 'Music', 'Tech', 'Brands']),
  imposters: z.union([z.literal('auto'), z.literal(1), z.literal(2)]),
});

export const VoteSelectSchema = z.object({
  targetId: z.string(),
});

export const GuessSchema = z.object({
  text: z.string().min(1).max(60),
});
