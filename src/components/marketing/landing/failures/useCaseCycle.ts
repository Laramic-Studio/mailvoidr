import type { RefObject } from "react";
import { useAutoCycle } from "../useAutoCycle";
import { stepsDuration } from "./useStepPlayer";

const HOLD_MS = 2600;

/** Which email is open: moves to the next one on its own until the visitor picks one. */
export function useCaseCycle(ref: RefObject<Element>, stepCounts: number[]) {
  return useAutoCycle(ref, stepCounts.map((count) => stepsDuration(count) + HOLD_MS));
}
