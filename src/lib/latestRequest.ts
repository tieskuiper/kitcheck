// Numbers each request; only the newest may still update the screen. Older answers that
// arrive late (slow network) are ignored instead of overwriting what the rider chose since.
export function latestRequest() {
  let current = 0
  return {
    /** Start a new request; every earlier one becomes stale */
    next: () => ++current,
    isCurrent: (id: number) => id === current,
  }
}
