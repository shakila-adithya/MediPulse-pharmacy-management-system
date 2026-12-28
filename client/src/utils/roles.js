export const HOME_BY_ROLE = { CUSTOMER: "/medicines", PHARMACY: "/pharmacy", ADMIN: "/admin" };

const PUBLIC_LINKS = [
  { to: "/", label: "Home" },
  { to: "/medicines", label: "Find Medicine" },
  { to: "/pharmacies", label: "Pharmacies" },
];

const ROLE_LINKS = {
  CUSTOMER: [{ to: "/reservations", label: "My Reservations" }],
  PHARMACY: [{ to: "/pharmacy", label: "Dashboard" }],
  ADMIN: [{ to: "/admin", label: "Dashboard" }],
};

export const linksFor = (user) => [...PUBLIC_LINKS, ...(ROLE_LINKS[user?.accountType] || []), { to: "/about", label: "About" }];
