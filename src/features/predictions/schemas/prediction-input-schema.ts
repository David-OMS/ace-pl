import { z } from "zod";

import { PREDICTION_PICKS } from "../types";

export const predictionInputSchema = z.object({
  fixtureId: z.uuid(),
  pick: z.enum(PREDICTION_PICKS),
});
