// The policies shown in the site-wide policies modal. Each id doubles as the
// URL hash that opens it (e.g. /contact#privacy), so links to a policy are
// shareable and work from any page.
export const POLICY_IDS = ["privacy", "terms"] as const;

export type PolicyId = (typeof POLICY_IDS)[number];

// Returns the policy a location hash points at ("#privacy" → "privacy"), or
// null for any other hash so ordinary in-page anchors never open the modal.
export function parsePolicyHash(hash: string): PolicyId | null {
  const id = hash.replace(/^#/, "").toLowerCase();
  return (POLICY_IDS as readonly string[]).includes(id)
    ? (id as PolicyId)
    : null;
}
