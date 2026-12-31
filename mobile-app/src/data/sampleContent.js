// Fictional sample recording data model for RhymeTime.
// Fields: id, ownerId, childProfileId, title, contentType, recordedByRole,
//         createdAt, duration (seconds), mediaUri, description, isFavorite.

export const SAMPLE_RECORDINGS = [
  {
    id: "rec-001",
    ownerId: "caregiver-demo-1",
    childProfileId: "child-star-1",
    title: "Twinkle Beneath the Willow Tree",
    contentType: "rhyme",
    recordedByRole: "parent",
    createdAt: "2026-12-28T20:15:00Z",
    duration: 142,
    mediaUri: "sample://audio/twinkle-willow-tree.m4a",
    description: "A soft, slow-paced bedtime rhyme about fireflies resting under a quiet willow tree.",
    isFavorite: true,
  },
  {
    id: "rec-002",
    ownerId: "caregiver-demo-1",
    childProfileId: "child-star-1",
    title: "The Sleepy Paper Boat",
    contentType: "story",
    recordedByRole: "grandparent",
    createdAt: "2026-12-29T19:45:00Z",
    duration: 285,
    mediaUri: "sample://audio/sleepy-paper-boat.m4a",
    description: "A gentle story told by Grandma about a little paper boat drifting across a moonlit pond.",
    isFavorite: true,
  },
  {
    id: "rec-003",
    ownerId: "caregiver-demo-1",
    childProfileId: "child-star-1",
    title: "Goodnight From Uncle Sam",
    contentType: "message",
    recordedByRole: "family",
    createdAt: "2026-12-30T18:30:00Z",
    duration: 48,
    mediaUri: "sample://audio/goodnight-uncle-sam.m4a",
    description: "A warm evening voice note wishing sweet dreams and happy morning adventures.",
    isFavorite: false,
  },
  {
    id: "rec-004",
    ownerId: "caregiver-demo-1",
    childProfileId: "child-star-1",
    title: "Lavender Rain Lullaby",
    contentType: "lullaby",
    recordedByRole: "parent",
    createdAt: "2026-12-30T21:00:00Z",
    duration: 196,
    mediaUri: "sample://audio/lavender-rain-lullaby.m4a",
    description: "Humming and soft rain sounds crafted for drifting off calmly at night.",
    isFavorite: false,
  },
  {
    id: "rec-005",
    ownerId: "caregiver-demo-1",
    childProfileId: "child-star-1",
    title: "Counting Quiet Clouds",
    contentType: "rhyme",
    recordedByRole: "caregiver",
    createdAt: "2026-12-31T08:10:00Z",
    duration: 118,
    mediaUri: "sample://audio/counting-quiet-clouds.m4a",
    description: "A rhythmic counting rhyme that gradually slows down to encourage deep, restful breathing.",
    isFavorite: true,
  },
];

export function formatDuration(seconds) {
  const safeSeconds = Math.max(0, Math.floor(seconds || 0));
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}
