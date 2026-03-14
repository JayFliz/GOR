import { z } from "zod";
import { DOMAIN_VALUES, SIGNAL_SPEED_VALUES, SIGNAL_TYPE_VALUES, TIME_HORIZON_VALUES } from "@/types/domain";

export const createSignalSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  domain: z.enum(DOMAIN_VALUES),
  signalType: z.enum(SIGNAL_TYPE_VALUES),
  signalSpeed: z.enum(SIGNAL_SPEED_VALUES),
  timeHorizon: z.enum(TIME_HORIZON_VALUES),
  confidenceScore: z.number().min(0).max(1).default(0.5),
  sourceName: z.string().optional().nullable(),
  sourceUrl: z.string().url().optional().nullable(),
  geography: z.string().optional().nullable(),
  tags: z.array(z.string().min(1)).default([])
});

export const createPatternSchema = z.object({
  name: z.string().min(3),
  description: z.string().min(10),
  convictionScore: z.number().min(0).max(1).default(0.5),
  signalIds: z.array(z.string()).default([])
});

export const createRitualSchema = z.object({
  title: z.string().min(3),
  weekStart: z.string(),
  weekEnd: z.string(),
  summary: z.string().optional(),
  signalIds: z.array(z.string()).default([])
});
