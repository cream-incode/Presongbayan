import { BrowserRouter, Route, Routes } from "react-router-dom";
import React from "react";
import RootProviders from "./routes/__root.tsx";
import ReactRouterAuthLayout from "./components/auth/ReactRouterAuthLayout.tsx";
import SiteLayout from "./components/layout/SiteLayout.tsx";
import DemoWorkspacePage from "./features/demo/DemoWorkspacePage.tsx";
import DemoVendorApplyPage from "./features/demo/DemoVendorApplyPage.tsx";
import DemoApplicationStatusPage from "./features/demo/DemoApplicationStatusPage.tsx";
import DemoVendorVerificationPage from "./features/demo/DemoVendorVerificationPage.tsx";
import DemoUserManagementPage from "./features/demo/DemoUserManagementPage.tsx";
import DemoActivityLogPage from "./features/demo/DemoActivityLogPage.tsx";
import DemoMyActivityPage from "./features/demo/DemoMyActivityPage.tsx";
import DemoSupportingDocumentsPage from "./features/demo/DemoSupportingDocumentsPage.tsx";
import { NotFound } from "./components/NotFound.tsx";
import { Route as R0 } from "./routes/register";
import { Route as R1 } from "./routes/forgot-password";
import { Route as R2 } from "./routes/reset-password";
import { Route as R3 } from "./routes/mfa";
import { Route as R4 } from "./routes/login";
import { Route as R5 } from "./routes/_site/market-insights";
import { Route as R6 } from "./routes/_site/price-trends";
import { Route as R7 } from "./routes/_site/recipe-library";
import { Route as R8 } from "./routes/_site/community-reports";
import { Route as R9 } from "./routes/_site/help-center";
import { Route as R10 } from "./routes/_site/market-locations";
import { Route as R11 } from "./routes/_site/savings-tips";
import { Route as R12 } from "./routes/_site/vendor-search";
import { Route as R13 } from "./routes/_site/index";
import { Route as R14 } from "./routes/_site/compare.index.tsx";
import { Route as R15 } from "./routes/_site/compare.$productId.tsx";
import { Route as R16 } from "./routes/_authed/shopping-list";
import { Route as R17 } from "./routes/_authed/meal-planner";
import { Route as R18 } from "./routes/_authed/profile";
import { Route as R19 } from "./routes/_authed/dashboard";
import { Route as R20 } from "./routes/_authed/price-alerts";
import { Route as R21 } from "./routes/_authed/expense-history";
import { Route as R22 } from "./routes/_authed/vendor.history.tsx";
import { Route as R23 } from "./routes/_authed/budget";
import { Route as R24 } from "./routes/_authed/vendor.index.tsx";
import { Route as R25 } from "./routes/_authed/admin.review.tsx";
import { Route as R26 } from "./routes/_authed/vendor-hub";
import { Route as R27 } from "./routes/_authed/vendor.submit.tsx";
import { Route as R28 } from "./routes/_authed/admin.index.tsx";
import { Route as R29 } from "./routes/_authed/app-settings";
import { Route as R30 } from "./routes/_authed/vendor.apply";
import { Route as R31 } from "./routes/_authed/vendor.application-status";
import { Route as R32 } from "./routes/_authed/admin.vendors";
import { Route as R33 } from "./routes/_authed/admin.users";
import { Route as R34 } from "./routes/_authed/admin.activity";

const siteChildren = [
  { path: 'market-insights', element: R5.options.component ? React.createElement(R5.options.component) : null },
  { path: 'price-trends', element: R6.options.component ? React.createElement(R6.options.component) : null },
  { path: 'recipe-library', element: R7.options.component ? React.createElement(R7.options.component) : null },
  { path: 'community-reports', element: R8.options.component ? React.createElement(R8.options.component) : null },
  { path: 'help-center', element: R9.options.component ? React.createElement(R9.options.component) : null },
  { path: 'market-locations', element: R10.options.component ? React.createElement(R10.options.component) : null },
  { path: 'savings-tips', element: R11.options.component ? React.createElement(R11.options.component) : null },
  { path: 'vendor-search', element: R12.options.component ? React.createElement(R12.options.component) : null },
  { path: '', element: R13.options.component ? React.createElement(R13.options.component) : null },
  { path: 'compare', element: R14.options.component ? React.createElement(R14.options.component) : null },
  { path: 'compare/:productId', element: R15.options.component ? React.createElement(R15.options.component) : null },
];
const authedChildren = [
  { path: 'shopping-list', element: R16.options.component ? React.createElement(R16.options.component) : null },
  { path: 'meal-planner', element: R17.options.component ? React.createElement(R17.options.component) : null },
  { path: 'profile', element: R18.options.component ? React.createElement(R18.options.component) : null },
  { path: 'dashboard', element: R19.options.component ? React.createElement(R19.options.component) : null },
  { path: 'price-alerts', element: R20.options.component ? React.createElement(R20.options.component) : null },
  { path: 'expense-history', element: R21.options.component ? React.createElement(R21.options.component) : null },
  { path: 'vendor/history', element: R22.options.component ? React.createElement(R22.options.component) : null },
  { path: 'budget', element: R23.options.component ? React.createElement(R23.options.component) : null },
  { path: 'vendor', element: R24.options.component ? React.createElement(R24.options.component) : null },
  { path: 'admin/review', element: R25.options.component ? React.createElement(R25.options.component) : null },
  { path: 'vendor-hub', element: R26.options.component ? React.createElement(R26.options.component) : null },
  { path: 'vendor/submit', element: R27.options.component ? React.createElement(R27.options.component) : null },
  { path: 'admin', element: R28.options.component ? React.createElement(R28.options.component) : null },
  { path: 'app-settings', element: R29.options.component ? React.createElement(R29.options.component) : null },
  { path: 'vendor/apply', element: R30.options.component ? React.createElement(R30.options.component) : null },
  { path: 'vendor/application-status', element: R31.options.component ? React.createElement(R31.options.component) : null },
  { path: 'admin/vendors', element: R32.options.component ? React.createElement(R32.options.component) : null },
  { path: 'admin/users', element: R33.options.component ? React.createElement(R33.options.component) : null },
  { path: 'admin/activity', element: R34.options.component ? React.createElement(R34.options.component) : null },
];
const publicRoutes = [
  { path: 'register', element: R0.options.component ? React.createElement(R0.options.component) : null },
  { path: 'forgot-password', element: R1.options.component ? React.createElement(R1.options.component) : null },
  { path: 'reset-password', element: R2.options.component ? React.createElement(R2.options.component) : null },
  { path: 'mfa', element: R3.options.component ? React.createElement(R3.options.component) : null },
  { path: 'login', element: R4.options.component ? React.createElement(R4.options.component) : null },
];

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<RootProviders />}>
          <Route path="demo" element={<DemoWorkspacePage />} />
          <Route path="demo/vendor-application" element={<DemoVendorApplyPage />} />
          <Route path="demo/application-status" element={<DemoApplicationStatusPage />} />
          <Route path="demo/vendor-verification" element={<DemoVendorVerificationPage />} />
          <Route path="demo/users" element={<DemoUserManagementPage />} />
          <Route path="demo/activity-log" element={<DemoActivityLogPage />} />
          <Route path="demo/my-activity" element={<DemoMyActivityPage />} />
          <Route path="demo/supporting-documents" element={<DemoSupportingDocumentsPage />} />
          <Route element={<SiteLayout />}>
            {siteChildren.map((r, i) => <Route key={i} path={r.path || undefined} index={!r.path} element={r.element} />)}
          </Route>
          <Route element={<ReactRouterAuthLayout />}>
            {authedChildren.map((r, i) => <Route key={i} path={r.path || undefined} index={!r.path} element={r.element} />)}
          </Route>
          {publicRoutes.map((r, i) => <Route key={i} path={r.path} element={r.element} />)}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}







