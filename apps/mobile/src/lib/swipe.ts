export type SwipeDecision = "shortlist" | "dismiss" | "reset";

/** Fraction of the screen width a card must travel to count as a swipe. */
export const SWIPE_DISTANCE_RATIO = 0.3;
/** A fast flick counts even if the distance is short (points per second). */
export const SWIPE_VELOCITY = 800;

/** Pure so it can be unit-tested and called from a Reanimated worklet. */
export function decideSwipe(translationX: number, velocityX: number, width: number): SwipeDecision {
  "worklet";
  const far = Math.abs(translationX) > width * SWIPE_DISTANCE_RATIO;
  const fast = Math.abs(velocityX) > SWIPE_VELOCITY && Math.sign(velocityX) === Math.sign(translationX);
  if (!far && !fast) return "reset";
  return translationX > 0 ? "shortlist" : "dismiss";
}
