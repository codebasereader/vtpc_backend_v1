const PERMISSION_GROUPS = [
  {
    group: "Home Page",
    items: [{ key: "leaders", title: "Leaders" }],
  },
  {
    group: "Events",
    items: [
      { key: "events", title: "Events" },
      { key: "cities", title: "Cities" },
      { key: "eventSectors", title: "Event Sectors" },
    ],
  },
  {
    group: "Organisation",
    items: [
      { key: "offices", title: "Offices" },
      { key: "orgChart", title: "Org Chart" },
      { key: "governingCouncil", title: "Governing Council" },
    ],
  },
  {
    group: "Exporter Corner",
    items: [
      { key: "focusSectors", title: "Focus Sectors" },
      { key: "taluks", title: "Taluks" },
      { key: "warehouses", title: "Warehouses" },
      { key: "forms", title: "Forms" },
      { key: "marketData", title: "Market Data" },
    ],
  },
  {
    group: "Content & Resources",
    items: [
      { key: "giProducts", title: "GI Products" },
      { key: "giEnquiries", title: "GI Enquiries" },
      { key: "downloadCategories", title: "Download Categories" },
      { key: "downloads", title: "Downloads" },
      { key: "rtiMenus", title: "RTI Menu" },
      { key: "announcements", title: "Announcements" },
      { key: "gallery", title: "Gallery" },
      { key: "pages", title: "Pages" },
    ],
  },
  {
    group: "Site & Newsletter",
    items: [
      { key: "contactEnquiries", title: "Contact Enquiries" },
      { key: "newsletterSubscribers", title: "Newsletter Subscribers" },
      { key: "newsletterIssues", title: "Send Newsletter" },
      { key: "newslettersSent", title: "Sent Newsletters" },
      { key: "visitorAnalytics", title: "Visitor Analytics" },
    ],
  },
];

const PERMISSION_KEYS = PERMISSION_GROUPS.flatMap((group) => group.items.map((item) => item.key));
const PERMISSION_KEY_SET = new Set(PERMISSION_KEYS);

// A section key (e.g. "events") lets a role open the section and view it. These extra keys
// ("events:add", "events:edit", "events:delete") say what the role may change there.
const ACTIONS = ["add", "edit", "delete"];
// Sections with nothing to add, edit or delete.
const VIEW_ONLY_KEYS = new Set(["visitorAnalytics", "newslettersSent"]);
const actionKeysFor = (key) => (VIEW_ONLY_KEYS.has(key) ? [] : ACTIONS.map((action) => `${key}:${action}`));
const ACTION_KEYS = PERMISSION_KEYS.flatMap(actionKeysFor);
const ACTION_KEY_SET = new Set(ACTION_KEYS);

/** What a request changes: "add", "edit", "delete", or null for a plain read. */
function actionForRequest(method, subPath = "/") {
  const verb = String(method || "").toUpperCase();
  if (verb === "DELETE") return "delete";
  if (verb === "PUT" || verb === "PATCH") return "edit";
  if (verb === "POST") {
    // POST /things creates one; POST /things/:id/something changes an existing one.
    const segments = String(subPath || "/").split("/").filter(Boolean);
    return segments.length >= 2 ? "edit" : "add";
  }
  return null;
}

const ROUTE_PERMISSIONS = [
  ["/leaders", "leaders"],
  ["/focus-sectors", "focusSectors"],
  ["/events", "events"],
  ["/cities", "cities"],
  ["/event-sectors", "eventSectors"],
  ["/offices", "offices"],
  ["/taluks", "taluks"],
  ["/warehouses", "warehouses"],
  ["/forms", "forms"],
  ["/market-releases", "marketData"],
  ["/gi-products", "giProducts"],
  ["/enquiries", "giEnquiries"],
  ["/download-categories", "downloadCategories"],
  ["/downloads", "downloads"],
  ["/rti-menus", "rtiMenus"],
  ["/announcements", "announcements"],
  ["/gallery", "gallery"],
  ["/pages", "pages"],
  ["/contact-enquiries", "contactEnquiries"],
  ["/newsletter/subscribers", "newsletterSubscribers"],
  ["/visits", "visitorAnalytics"],
];

function isCatalogKey(key) {
  return PERMISSION_KEY_SET.has(key) || ACTION_KEY_SET.has(key);
}

function staffPermissionForGroup(group) {
  if (group === "org-chart") return "orgChart";
  if (group === "governing-council") return "governingCouncil";
  return null;
}

module.exports = {
  PERMISSION_GROUPS,
  PERMISSION_KEYS,
  PERMISSION_KEY_SET,
  ACTIONS,
  ACTION_KEYS,
  ACTION_KEY_SET,
  VIEW_ONLY_KEYS,
  actionKeysFor,
  actionForRequest,
  ROUTE_PERMISSIONS,
  isCatalogKey,
  staffPermissionForGroup,
};
