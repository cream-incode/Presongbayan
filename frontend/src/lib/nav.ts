export const ACCOUNT_TYPE_LABELS = {
  customer: "Customer",
  vendor: "Vendor",
  admin: "Administrator",
};

export function accountTypeOf(user) {
  if (!user) return null;
  if (user.role === "admin") return "admin";
  return user.account_type === "vendor" ? "vendor" : "customer";
}

export function accountTypeLabel(user) {
  const type = accountTypeOf(user);
  return type ? ACCOUNT_TYPE_LABELS[type] : "";
}

/** Public pages reachable from every header, grouped in the Explore menu. */
export const EXPLORE_LINKS = [
  { label: "Market locations", to: "/market-locations" },
  { label: "Price trends", to: "/price-trends" },
  { label: "Market insights", to: "/market-insights" },
  { label: "Vendor search", to: "/vendor-search" },
  { label: "Recipe library", to: "/recipe-library" },
  { label: "Savings tips", to: "/savings-tips" },
  { label: "Community reports", to: "/community-reports" },
  { label: "Help center", to: "/help-center" },
];

/** Personal pages for a signed-in account. */
export const ACCOUNT_LINKS = [
  { label: "Profile & settings", to: "/profile" },
  { label: "App settings", to: "/app-settings" },
  { label: "Price alerts", to: "/price-alerts" },
  { label: "Expense history", to: "/expense-history" },
];

export function navItemsFor(user) {
  const type = accountTypeOf(user);

  if (type === "admin") {
    return [
      { label: "Home", to: "/" },
      { label: "Compare Prices", to: "/compare" },
      { label: "Admin Dashboard", to: "/admin" },
      { label: "Price Review", to: "/admin/review" },
      { label: "Vendor Verification", to: "/admin/vendors" },
      { label: "User Management", to: "/admin/users" },
      { label: "Activity Log", to: "/admin/activity" },
    ];
  }

  if (type === "vendor") {
    return [
      { label: "Home", to: "/" },
      { label: "Compare Prices", to: "/compare" },
      { label: "Vendor Hub", to: "/vendor-hub" },
      { label: "Vendor Dashboard", to: "/vendor" },
      { label: "History", to: "/vendor/history" },
      { label: "Application Status", to: "/vendor/application-status" },
    ];
  }

  if (type === "customer") {
    return [
      { label: "Home", to: "/" },
      { label: "Compare Prices", to: "/compare" },
      { label: "Dashboard", to: "/dashboard" },
      { label: "Shopping List", to: "/shopping-list" },
      { label: "Meal Planner", to: "/meal-planner" },
      { label: "Become a Vendor", to: "/vendor/apply" },
      { label: "Application Status", to: "/vendor/application-status" },
    ];
  }

  return [
    { label: "Home", to: "/" },
    { label: "Compare Prices", to: "/compare" },
  ];
}

export function profilePathFor() {
  return "/profile";
}
