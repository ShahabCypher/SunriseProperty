import type { Property, User, UserRef } from "@sunrise/shared";

// Same rules as assertPropertyAccess in the API: an admin may change any listing, an agent only the
// ones they own or are assigned to, and being assigned isn't enough to delete
type Viewer = Pick<User, "_id" | "role"> | null;
type Listing = Partial<Pick<Property, "owner" | "agent">>;

const isSame = (person: UserRef | string | null | undefined, user: Viewer) =>
  !!person && !!user && (typeof person === "string" ? person : person._id) === user._id;

export const canDeleteProperty = (user: Viewer, { owner }: Listing) =>
  user?.role === "admin" || isSame(owner, user);

export const canEditProperty = (user: Viewer, property: Listing) =>
  canDeleteProperty(user, property) || isSame(property.agent, user);
