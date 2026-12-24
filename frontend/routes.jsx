// Every page of the app. Rails serves the same shell for all of them (AppController);
// see config/routes.rb for the server side, which must list the same URLs.
import React from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import FM from "./common.jsx";
import { Mount } from "./mounts.jsx";
import Layout from "./components/layout.jsx";
import ShowPage from "./components/show-page.jsx";
import ServerRenderedPage from "./components/server-rendered-page.jsx";
import UploadForm from "./components/upload-form.jsx";
import ConvertDigitalSales from "./components/convert-digital-sales.jsx";
import GlCodes from "./pages/gl-codes.jsx";
import Renewals from "./components/renewals.jsx";

// path: [mount ids, in page order]
const INDEX_PAGES = {
  "/": ["films-index"],
  "/films": ["films-index"],
  "/shorts": ["shorts-index"],
  "/tv_series": ["tv-series-index"],
  "/licensors": ["licensors-index"],
  "/calendar": ["calendar"],
  "/venues": ["venues-index"],
  "/bookings": ["bookings-index"],
  "/virtual_bookings": ["virtual-bookings-index"],
  "/institutions": ["institutions-index"],
  "/institution_orders": ["institution-orders-index"],
  "/bookers": ["bookers-index"],
  "/in_theaters": ["in-theaters-index"],
  "/dvd_customers": ["dvd-customers-index"],
  "/shipping_addresses": ["shipping-addresses-index"],
  "/returns": ["returns-index"],
  "/credit_memos": ["credit-memos-index"],
  "/dvd_reports": ["dvd-reports"],
  "/invoices": ["invoices-index"],
  "/sublicensors": ["sublicensors-index"],
  "/giftboxes": ["giftboxes-index"],
  "/merchandise_items": ["merchandise-items-index"],
  "/users": ["users-index"],
  "/aliases": ["aliases-index"],
  "/settings": [
    "setting-details",
    "digital-retailers-index",
    "edu-platforms-index",
    "territories-index",
    "formats-index",
    "countries-index",
    "languages-index",
    "genres-index",
    "topics-index",
    "merchandise-types-index",
    "amazon-genres-index",
    "amazon-languages-index",
  ],
};

const backToFilm = (entity, tab, text = "Back to Film") => ({
  entity,
  href: (record) => `/films/${record.filmId}?tab=${tab}`,
  text,
});

// path: { ids, notFound, backLink }
const SHOW_PAGES = {
  "/films/:id": { ids: ["film-details"], notFound: "Film" },
  "/licensors/:id": {
    ids: ["licensor-details", "licensor-emails-index"],
    notFound: "Licensor",
  },
  "/venues/:id": { ids: ["venue-details"], notFound: "Venue" },
  "/bookings/:id": { ids: ["booking-details"], notFound: "Booking" },
  "/virtual_bookings/:id": {
    ids: ["virtual-booking-details"],
    notFound: "Virtual booking",
  },
  "/bookers/:id": { ids: ["booker-details"], notFound: "Booker" },
  "/dvds/:id": {
    ids: ["dvd-details"],
    notFound: "DVD",
    backLink: {
      entity: "dvd",
      href: (dvd) => `/films/${dvd.featureFilmId}?tab=DVDs`,
      text: "Back to Film",
    },
  },
  "/dvd_customers/:id": {
    ids: ["dvd-customer-details"],
    notFound: "DVD customer",
  },
  "/sublicensors/:id": {
    ids: ["sublicensor-details", "sublicensor-rights-index"],
    notFound: "Sublicensor",
  },
  "/shipping_addresses/:id": {
    ids: ["shipping-address-details"],
    notFound: "Shipping Address",
  },
  "/purchase_orders/:id": {
    ids: ["purchase-order-details"],
    notFound: "Purchase Order",
  },
  "/giftboxes/:id": { ids: ["giftbox-details"], notFound: "Gift Box" },
  "/users/:id": { ids: ["user-details"], notFound: "User" },
  "/invoices/:id": { ids: ["invoice-details"], notFound: "Invoice" },
  "/returns/:id": { ids: ["return-details"], notFound: "Return" },
  "/credit_memos/:id": {
    ids: ["credit-memo-details"],
    notFound: "Credit memo",
  },
  "/countries/:id": { ids: ["country-details"], notFound: "Country" },
  "/languages/:id": { ids: ["language-details"], notFound: "Language" },
  "/genres/:id": { ids: ["genre-details"], notFound: "Genre" },
  "/topics/:id": { ids: ["topic-details"], notFound: "Topic" },
  "/quotes/:id": {
    ids: ["quote-details"],
    notFound: "Quote",
    backLink: backToFilm("quote", "marketing"),
  },
  "/formats/:id": { ids: ["format-details"], notFound: "Format" },
  "/territories/:id": { ids: ["territory-details"], notFound: "Territory" },
  "/digital_retailers/:id": {
    ids: ["digital-retailer-details"],
    notFound: "Digital retailer",
  },
  "/edu_platforms/:id": {
    ids: ["edu-platform-details"],
    notFound: "Educational platform",
  },
  "/film_rights/:id": {
    ids: ["film-right-details"],
    notFound: "Right",
    backLink: backToFilm("filmRight", "contract"),
  },
  "/digital_retailer_films/:id": {
    ids: ["digital-retailer-film-details"],
    notFound: "Digital retailer film",
    backLink: backToFilm("digitalRetailerFilm", "marketing"),
  },
  "/edu_platform_films/:id": {
    ids: ["edu-platform-film-details"],
    notFound: "Educational streaming platform film",
    backLink: backToFilm("eduPlatformFilm", "marketing"),
  },
  "/sub_rights/:id": {
    ids: ["sub-right-details"],
    notFound: "Sublicensed right",
    backLink: {
      entity: "subRight",
      href: (subRight) => `/sublicensors/${subRight.sublicensorId}`,
      text: "Back to Sublicensor",
    },
  },
  "/episodes/:id": {
    ids: ["episode-details"],
    notFound: "Episode",
    backLink: backToFilm("episode", "episodes", "Back to TV Series"),
  },
  "/merchandise_types/:id": {
    ids: ["merchandise-type-details"],
    notFound: "Merchandise type",
  },
  "/merchandise_items/:id": {
    ids: ["merchandise-item-details"],
    notFound: "Merchandise item",
  },
  "/aliases/:id": { ids: ["alias-details"], notFound: "Alias" },
  "/amazon_genres/:id": {
    ids: ["amazon-genre-details"],
    notFound: "Amazon genre",
  },
  "/amazon_languages/:id": {
    ids: ["amazon-language-details"],
    notFound: "Amazon language",
  },
  "/institutions/:id": {
    ids: ["institution-details"],
    notFound: "Institution",
  },
  "/institution_orders/:id": {
    ids: ["institution-order-details"],
    notFound: "Order",
  },
  "/royalty_reports/:id": {
    ids: ["royalty-details", "report-emails-index"],
    notFound: "Report",
    superAdmin: true,
  },
};

const Mounts = ({ ids }) => ids.map((id) => <Mount key={id} id={id} />);

// Matches the old RoyaltyReportsController check. The API enforces it too.
const RequireSuperAdmin = ({ children }) =>
  FM.user.hasSuperAdminAccess ? children : <Navigate to="/" replace />;

// Same check as the "Renewals" menu link. (The renewal API itself doesn't check it.)
const RequireAutoRenewApproval = ({ children }) =>
  document.querySelector("meta.current-user").dataset.hasAutoRenewApproval ===
  "true" ? (
    children
  ) : (
    <Navigate to="/" replace />
  );

const RoyaltyReportsPage = () => {
  const { search } = useLocation();
  const showJobs = !new URLSearchParams(search).has("no_jobs");
  return (
    <>
      {showJobs && <Mount id="jobs-index" />}
      <Mount id="reports-index" />
      <UploadForm
        id="upload-form-sage"
        action="/users/2"
        submitId="submit-button-sage"
      >
        <input id="quarter" name="quarter" type="hidden" />
        <input id="year" name="year" type="hidden" />
        <input id="label" name="label" type="hidden" />
      </UploadForm>
    </>
  );
};

const PurchaseOrdersPage = () => (
  <>
    <Mount id="import-inventory" />
    <Mount id="purchase-orders-index" />
    {/* left out in test, as before */}
    {FM.env !== "test" && (
      <UploadForm
        id="upload-form-inventory"
        action="/users/5"
        submitId="submit-button-inventory"
      />
    )}
  </>
);

const NotFound = () => <p>Page not found.</p>;

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {Object.entries(INDEX_PAGES).map(([path, ids]) => (
          <Route key={path} path={path} element={<Mounts ids={ids} />} />
        ))}
        {Object.entries(SHOW_PAGES).map(
          ([path, { ids, notFound, backLink, superAdmin }]) => {
            const page = (
              <ShowPage notFound={`${notFound} not found.`} backLink={backLink}>
                <Mounts ids={ids} />
              </ShowPage>
            );
            return (
              <Route
                key={path}
                path={path}
                element={
                  superAdmin ? (
                    <RequireSuperAdmin>{page}</RequireSuperAdmin>
                  ) : (
                    page
                  )
                }
              />
            );
          },
        )}
        <Route path="/purchase_orders" element={<PurchaseOrdersPage />} />
        <Route
          path="/royalty_reports"
          element={
            <RequireSuperAdmin>
              <RoyaltyReportsPage />
            </RequireSuperAdmin>
          }
        />
        <Route
          path="/royalty_reports/codes"
          element={
            <RequireSuperAdmin>
              <GlCodes />
            </RequireSuperAdmin>
          }
        />
        <Route
          path="/renewals"
          element={
            <RequireAutoRenewApproval>
              <Renewals />
            </RequireAutoRenewApproval>
          }
        />
        <Route
          path="/emails"
          element={
            <RequireSuperAdmin>
              <Mount id="emails-index" />
            </RequireSuperAdmin>
          }
        />
        <Route
          path="/convert"
          element={
            <ServerRenderedPage
              mountId="convert-digital-sales"
              component={ConvertDigitalSales}
            />
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

// Signed out, the only page is the public calendar, without the admin layout.
export function PublicRoutes() {
  return (
    <Routes>
      <Route path="/calendar" element={<Mount id="calendar" />} />
      <Route path="*" element={null} />
    </Routes>
  );
}
