import React, { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router";
import AccountTreeIcon from "@mui/icons-material/AccountTreeOutlined";
import AssignmentIcon from "@mui/icons-material/AssignmentOutlined";
import AutorenewIcon from "@mui/icons-material/AutorenewOutlined";
import BarChartIcon from "@mui/icons-material/BarChartOutlined";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonthOutlined";
import CampaignIcon from "@mui/icons-material/CampaignOutlined";
import CardGiftcardIcon from "@mui/icons-material/CardGiftcardOutlined";
import CheckroomIcon from "@mui/icons-material/CheckroomOutlined";
import EmailIcon from "@mui/icons-material/EmailOutlined";
import EventAvailableIcon from "@mui/icons-material/EventAvailableOutlined";
import GroupIcon from "@mui/icons-material/GroupOutlined";
import FourKIcon from "@mui/icons-material/FourKOutlined";
import HandshakeIcon from "@mui/icons-material/HandshakeOutlined";
import LabelIcon from "@mui/icons-material/LabelOutlined";
import LocalShippingIcon from "@mui/icons-material/LocalShippingOutlined";
import LocationOnIcon from "@mui/icons-material/LocationOnOutlined";
import MovieIcon from "@mui/icons-material/MovieOutlined";
import OndemandVideoIcon from "@mui/icons-material/OndemandVideoOutlined";
import PersonIcon from "@mui/icons-material/PersonOutlined";
import PaymentsIcon from "@mui/icons-material/PaymentsOutlined";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLongOutlined";
import RequestQuoteIcon from "@mui/icons-material/RequestQuoteOutlined";
import SchoolIcon from "@mui/icons-material/SchoolOutlined";
import SettingsIcon from "@mui/icons-material/SettingsOutlined";
import SwapHorizIcon from "@mui/icons-material/SwapHorizOutlined";
import TagIcon from "@mui/icons-material/TagOutlined";
import TvIcon from "@mui/icons-material/TvOutlined";
import VideocamIcon from "@mui/icons-material/VideocamOutlined";
import WarehouseIcon from "@mui/icons-material/WarehouseOutlined";
import KeyboardDoubleArrowLeftIcon from "@mui/icons-material/KeyboardDoubleArrowLeft";
import KeyboardDoubleArrowRightIcon from "@mui/icons-material/KeyboardDoubleArrowRight";
import LogoutIcon from "@mui/icons-material/Logout";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import { sendRequest } from "handy-components";
import FM from "../common.jsx";

// the truck faces right; mirrored, it's going out (POs) rather than coming back (returns)
const LocalShippingLeftIcon = ({ sx, ...props }) => (
  <LocalShippingIcon {...props} sx={{ ...sx, transform: "scaleX(-1)" }} />
);

const TOP_LINKS = [
  ["/films", "Feature Films", MovieIcon],
  ["/shorts", "Short Films", VideocamIcon],
  ["/tv_series", "TV Series", TvIcon],
  ["/calendar", "Calendar", CalendarMonthIcon],
];

// after a divider; the "Renewals" menu item goes after these
const LINKS_BEFORE_RENEWALS = [["/licensors", "Licensors", HandshakeIcon]];

const MAIN_LINKS = [
  ["/venues", "Venues", LocationOnIcon],
  ["/bookings", "Bookings", EventAvailableIcon],
  ["/virtual_bookings", "Virtual Bookings", OndemandVideoIcon],
  ["/institutions", "Edu Institutions", SchoolIcon],
  ["/institution_orders", "Edu Orders", AssignmentIcon],
  ["/bookers", "Bookers", PersonIcon],
  ["/in_theaters", "In Theaters", CampaignIcon],
];

// after a divider
const DVD_LINKS = [
  ["/dvd_customers", "DVD Customers", FourKIcon],
  ["/shipping_addresses", "DVD Ship Addresses", WarehouseIcon],
  ["/purchase_orders", "DVD POs", LocalShippingLeftIcon],
  ["/returns", "DVD Returns", LocalShippingIcon],
  ["/dvd_reports", "DVD Reports", BarChartIcon],
];

// between dividers
const INVOICE_LINKS = [
  ["/invoices", "Invoices", ReceiptLongIcon],
  ["/credit_memos", "Credit Memos", RequestQuoteIcon],
];

// after a divider
const OTHER_LINKS = [
  ["/giftboxes", "Gift Boxes", CardGiftcardIcon],
  ["/merchandise_items", "Merchandise", CheckroomIcon],
  ["/users", "Users", GroupIcon],
];

// after "Renewals"
const LINKS_AFTER_RENEWALS = [
  ["/sublicensors", "Sublicensors", AccountTreeIcon],
];
const SUPER_ADMIN_LINKS_AFTER_RENEWALS = [
  ["/royalty_reports", "Royalties", PaymentsIcon],
  ["/royalty_reports/codes", "GL Codes", TagIcon],
];

// after the other links
const SUPER_ADMIN_LINKS = [["/emails", "Emails", EmailIcon]];

// the root URL shows the films list, so its menu link counts as current there too
const ALSO_CURRENT_AT = { "/films": "/" };

// the icon to the left of each menu item
const NavIcon = ({ icon: Icon }) => (
  <Icon className="nav-icon" sx={{ fontSize: 18 }} />
);

const SidebarLink = ({ to, icon, children, reloadDocument }) => {
  const { pathname } = useLocation();
  return (
    <li>
      <NavLink
        to={to}
        end
        reloadDocument={reloadDocument}
        className={({ isActive }) =>
          isActive || ALSO_CURRENT_AT[to] === pathname ? "highlight" : undefined
        }
      >
        <NavIcon icon={icon} />
        <span>{children}</span>
      </NavLink>
    </li>
  );
};

const renderLinks = (links) =>
  links.map(([to, text, icon]) => (
    <SidebarLink key={to} to={to} icon={icon}>
      {text}
    </SidebarLink>
  ));

// remembered across page loads
const COLLAPSED_KEY = "sidebarCollapsed";

// pages that need more width, so get less padding around them
const COMPACT_PAGES = ["/dvd_reports"];

// The admin page frame: the sidebar, plus the current page in the right column.
export default function Layout() {
  const { pathname } = useLocation();
  const mainColumn = useRef(null);
  const compact = COMPACT_PAGES.includes(pathname);
  const [filmsDue, setFilmsDue] = useState(false);
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem(COLLAPSED_KEY) === "true",
  );
  const toggleCollapsed = () => {
    localStorage.setItem(COLLAPSED_KEY, String(!collapsed));
    setCollapsed(!collapsed);
  };
  const ToggleIcon = collapsed
    ? KeyboardDoubleArrowRightIcon
    : KeyboardDoubleArrowLeftIcon;

  // the main column scrolls on its own, so reset it for each new page
  useEffect(() => {
    mainColumn.current.scrollTop = 0;
  }, [pathname]);

  const currentUser = document.querySelector("meta.current-user").dataset;
  const csrfToken = document.querySelector('meta[name="csrf-token"]').content;
  const hasAutoRenewApproval = currentUser.hasAutoRenewApproval === "true";

  // for the icon next to "Renewals"; the Renewals page updates it after renewing
  useEffect(() => {
    if (hasAutoRenewApproval) {
      sendRequest("/api/films/auto_renew").then((response) => {
        setFilmsDue(response.films.length > 0);
      });
    }
  }, [hasAutoRenewApproval]);

  return (
    <div id="admin-framework">
      <div id="admin-row" className={collapsed ? "row collapsed" : "row"}>
        <div id="admin-sidebar" className="col-xs-2">
          <div id="admin-sidebar-header">
            <span className="app-name">Film Movement</span>
            <button
              type="button"
              className="sidebar-toggle"
              onClick={toggleCollapsed}
              title={collapsed ? "Expand menu" : "Condense menu"}
              aria-label={collapsed ? "Expand menu" : "Condense menu"}
            >
              <ToggleIcon sx={{ fontSize: 18, display: "block" }} />
            </button>
          </div>
          <div id="admin-sidebar-body">
            <ul>
              {renderLinks(TOP_LINKS)}
              <hr />
              {renderLinks(LINKS_BEFORE_RENEWALS)}
              {hasAutoRenewApproval && (
                <SidebarLink to="/renewals" icon={AutorenewIcon}>
                  Renewals
                  {filmsDue && (
                    <NotificationsActiveIcon
                      className="films-due"
                      titleAccess="Films are due for renewal"
                      color="error"
                      sx={{
                        fontSize: 16,
                        marginLeft: "6px",
                        verticalAlign: "-3px",
                      }}
                    />
                  )}
                </SidebarLink>
              )}
              {renderLinks(LINKS_AFTER_RENEWALS)}
              {FM.user.hasSuperAdminAccess &&
                renderLinks(SUPER_ADMIN_LINKS_AFTER_RENEWALS)}
              <hr />
              {renderLinks(MAIN_LINKS)}
              <hr />
              {renderLinks(DVD_LINKS)}
              <hr />
              {renderLinks(INVOICE_LINKS)}
              <hr />
              {renderLinks(OTHER_LINKS)}
              {FM.user.hasSuperAdminAccess && renderLinks(SUPER_ADMIN_LINKS)}
              <hr />
              {/* a server-rendered page, so load it from the server */}
              <SidebarLink to="/convert" icon={SwapHorizIcon} reloadDocument>
                Convert Digital Sales
              </SidebarLink>
              <SidebarLink to="/aliases" icon={LabelIcon}>
                Aliases
              </SidebarLink>
              <hr />
              <SidebarLink to="/settings" icon={SettingsIcon}>
                Settings
              </SidebarLink>
            </ul>
          </div>
          <div id="admin-sidebar-user">
            <span className="user-name" title={currentUser.name}>
              {currentUser.name}
            </span>
            {/* a form, so it can send DELETE (via Rails' _method) with the CSRF token */}
            <form className="log-out" method="post" action="/sign_out">
              <input type="hidden" name="_method" value="delete" />
              <input
                type="hidden"
                name="authenticity_token"
                value={csrfToken}
              />
              <button type="submit" title="Log out" aria-label="Log out">
                <LogoutIcon sx={{ fontSize: 18, display: "block" }} />
              </button>
            </form>
          </div>
        </div>
        <div id="admin-right-column" className="col-xs-10" ref={mainColumn}>
          <div
            id="admin-right-column-content"
            className={compact ? "compact" : undefined}
          >
            {/* keyed by path so each navigation mounts the page fresh: the
                handy-components read their ids from the URL when they mount */}
            <Outlet key={pathname} context={{ setFilmsDue }} />
          </div>
        </div>
      </div>
      <style jsx>{`
        #admin-framework {
          --sidebar-border: 1px solid rgba(0, 0, 0, 0.12);
          height: 100%;
        }
        #admin-row {
          margin: 0;
          height: 100%;
        }

        /* The sidebar and the main column scroll independently: each is the
           height of the window, so the page itself never scrolls. */
        #admin-sidebar,
        #admin-right-column {
          height: 100vh;
        }

        /* links on top, scrolling if they don't fit; the signed-in user below */
        #admin-sidebar {
          display: flex;
          flex-direction: column;
          padding: 0;
          background-color: white;
          border-right: var(--sidebar-border);
        }

        /* the top box, mirroring the user box at the bottom: the app name, and
           the condense/expand button */
        #admin-sidebar-header {
          flex-shrink: 0;
          padding: 16px;
          border-bottom: var(--sidebar-border);
          font-family: "TeachableSans-SemiBold";
          font-size: 13px;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .app-name {
          flex: 1;
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .sidebar-toggle {
          flex-shrink: 0;
          /* the padding gives the hover background some room; the negative
             margin keeps it from making the box taller than the user box */
          padding: 3px;
          margin: -3px;
          border: none;
          border-radius: 4px;
          background: transparent;
          color: rgba(0, 0, 0, 0.9);
          cursor: pointer;
        }
        .sidebar-toggle:hover {
          background: rgba(0, 0, 0, 0.06);
        }

        /* condensed: a narrow strip with only the expand button */
        #admin-row.collapsed #admin-sidebar {
          width: 48px;
        }
        #admin-row.collapsed #admin-right-column {
          width: calc(100% - 48px);
        }
        #admin-row.collapsed #admin-sidebar-body,
        #admin-row.collapsed #admin-sidebar-user,
        #admin-row.collapsed .app-name {
          display: none;
        }
        #admin-row.collapsed #admin-sidebar-header {
          justify-content: center;
          padding: 16px 0;
          border-bottom: none;
        }
        #admin-sidebar-body {
          flex: 1;
          overflow-y: auto;
          padding: 16px;
        }
        /* the <li>s and <a>s come from SidebarLink and NavLink, which styled-jsx
           doesn't scope to this component, hence :global */
        #admin-sidebar-body :global(li) {
          font-family: "TeachableSans-Regular", sans-serif;
          font-size: 13px;
          color: rgba(0, 0, 0, 0.9);
        }
        /* icon, then the text */
        #admin-sidebar-body :global(li a) {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        #admin-sidebar-body :global(li:not(:last-of-type)) {
          margin-bottom: 30px;
        }
        #admin-sidebar-body :global(li .highlight) {
          color: var(--highlight-color);
          cursor: default;
          font-family: "TeachableSans-Bold", sans-serif;
        }
        hr {
          margin-top: -10px;
          margin-bottom: 20px;
        }
        #admin-sidebar-user {
          flex-shrink: 0;
          padding: 16px;
          border-top: var(--sidebar-border);
          font-family: "TeachableSans-SemiBold";
          font-size: 13px;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .user-name {
          flex: 1;
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .log-out {
          flex-shrink: 0;
          margin: 0;
        }
        .log-out button {
          display: block;
          padding: 0;
          border: none;
          background: none;
          cursor: pointer;
          color: rgba(
            0,
            0,
            0,
            0.9
          ); /* same as the menu items and their icons */
        }

        #admin-right-column {
          padding: 0;
          overflow-y: auto;
        }
        #admin-right-column-content {
          padding: 12px 40px 40px;
        }
        #admin-right-column-content.compact {
          padding: 30px 20px;
        }
        /* Sections are spaced by a bottom margin on .handy-component (misc.scss). Not
           after the page's last one, so the space below the page is just this
           padding, the same as the sides. "Last" ignores the hidden upload forms some
           pages end with, and the .handy-component can be the page's last element
           (Renewals), inside it (most pages), or one div further in (Calendar,
           Royalties, DVD Reports). Only the last .handy-component at that level, so
           stacked ones keep their spacing. */
        #admin-right-column-content
          > :global(:not(.hidden):not(:has(~ :not(.hidden))).handy-component),
        #admin-right-column-content
          > :global(
            :not(.hidden):not(:has(~ :not(.hidden)))
              > .handy-component:not(:has(~ .handy-component))
          ),
        #admin-right-column-content
          > :global(
            :not(.hidden):not(:has(~ :not(.hidden)))
              > div
              > .handy-component:not(:has(~ .handy-component))
          ) {
          margin-bottom: 0;
        }
      `}</style>
    </div>
  );
}
