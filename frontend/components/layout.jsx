import React, { useEffect } from "react";
import { NavLink, Outlet, useLocation } from "react-router";
import FM from "../common.jsx";
import CurrentUserDropDown from "./current-user-dropdown.jsx";

const MAIN_LINKS = [
  ["/films", "Films"],
  ["/shorts", "Shorts"],
  ["/tv_series", "TV Series"],
  ["/licensors", "Licensors"],
  ["/calendar", "Calendar"],
  ["/venues", "Venues"],
  ["/bookings", "Bookings"],
  ["/virtual_bookings", "Virtual Bookings"],
  ["/institutions", "Edu Institutions"],
  ["/institution_orders", "Edu Orders"],
  ["/bookers", "Bookers"],
  ["/in_theaters", "In Theaters"],
  ["/dvd_customers", "DVD Customers"],
  ["/shipping_addresses", "DVD Ship Addresses"],
  ["/purchase_orders", "DVD POs"],
  ["/returns", "DVD Returns"],
  ["/credit_memos", "Credit Memos"],
  ["/dvd_reports", "DVD Reports"],
  ["/invoices", "Invoices"],
  ["/sublicensors", "Sublicensors"],
  ["/giftboxes", "Gift Boxes"],
  ["/merchandise_items", "Merchandise"],
  ["/users", "Users"],
];

const SUPER_ADMIN_LINKS = [
  ["/royalty_reports", "Royalties"],
  ["/emails", "Emails"],
  ["/royalty_reports/codes", "GL Codes"],
];

const SidebarLink = ({ to, children, reloadDocument }) => (
  <li>
    <NavLink
      to={to}
      end
      reloadDocument={reloadDocument}
      className={({ isActive }) => (isActive ? "highlight" : undefined)}
    >
      {children}
    </NavLink>
  </li>
);

const renderLinks = (links) =>
  links.map(([to, text]) => (
    <SidebarLink key={to} to={to}>
      {text}
    </SidebarLink>
  ));

// The admin page frame: the sidebar, plus the current page in the right column.
export default function Layout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const hasAutoRenewApproval =
    document.querySelector("meta.current-user").dataset
      .hasAutoRenewApproval === "true";

  return (
    <div id="admin-framework">
      <div id="admin-row" className="row">
        <div id="admin-sidebar-background" className="col-xs-2"></div>
        <div id="admin-sidebar" className="col-xs-2">
          <div id="current-user-dropdown">
            <CurrentUserDropDown hasAutoRenewApproval={hasAutoRenewApproval} />
          </div>
          <div id="admin-sidebar-body">
            <ul>
              <SidebarLink to={`/users/${FM.user.id}`}>My profile</SidebarLink>
              <li>
                {/* jquery_ujs turns this into a DELETE request */}
                <a rel="nofollow" data-method="delete" href="/sign_out">
                  Log out
                </a>
              </li>
              <hr />
              {renderLinks(MAIN_LINKS)}
              {FM.user.hasSuperAdminAccess && renderLinks(SUPER_ADMIN_LINKS)}
              <hr />
              {/* a server-rendered page, so load it from the server */}
              <SidebarLink to="/convert" reloadDocument>
                Convert Digital Sales
              </SidebarLink>
              <SidebarLink to="/aliases">Aliases</SidebarLink>
              <hr />
              <SidebarLink to="/settings">Settings</SidebarLink>
            </ul>
          </div>
        </div>
        <div id="admin-right-column" className="col-xs-10">
          <div id="admin-right-column-content">
            {/* keyed by path so each navigation mounts the page fresh: the
                handy-components read their ids from the URL when they mount */}
            <Outlet key={pathname} />
          </div>
        </div>
      </div>
    </div>
  );
}
