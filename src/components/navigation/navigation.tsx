"use client";

import { Menu, Search, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { BrandLogo } from "@/components/foundations/brand-logo";
import { Container } from "@/components/foundations/container";
import { IconButton } from "@/components/foundations/icon-button";
import { navigationLinks } from "@/constants/navigation";

type NavigationProps = {
  onSearch?: () => void;
  onAccount?: () => void;
};

function NavigationLinks({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <ul className="site-navigation-links">
      {navigationLinks.map(({ href, label }) => {
        const exact = pathname === href || pathname === href + "/";
        const active = exact || (href !== "/" && pathname.startsWith(href + "/"));

        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={exact ? "page" : undefined}
              data-section-active={!exact && active ? "" : undefined}
              onNavigate={onNavigate}
            >
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function Navigation({ onSearch, onAccount }: NavigationProps) {
  const pathname = usePathname();
  const drawerId = useId();
  const brand = useRef<HTMLAnchorElement>(null);
  const drawer = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  function openDrawer(trigger: HTMLButtonElement) {
    trigger.focus();
    drawer.current?.showModal();
    closeButton.current?.focus();
    setDrawerOpen(true);
  }

  function closeDrawer() {
    drawer.current?.close();
  }

  useEffect(() => {
    drawer.current?.close();
  }, [pathname]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 75rem)");

    function closeOnDesktop() {
      if (desktop.matches && drawer.current?.open) {
        drawer.current.close();
        brand.current?.focus();
      }
    }

    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <header className="site-navigation">
      <Container className="site-navigation-inner">
        <Link href="/" aria-label="APBA home" ref={brand} className="site-navigation-brand">
          <BrandLogo variant="symbol" tone="white-accent" size="sm" alt="" className="site-navigation-symbol" />
          <BrandLogo variant="wordmark" tone="white-accent" size="sm" alt="" className="site-navigation-wordmark" />
          <BrandLogo variant="compact" tone="white-accent" size="sm" alt="" className="site-navigation-compact-logo" />
          <span className="site-navigation-association" aria-hidden="true">
            ASEAN PROFESSIONAL<br />BASKETBALL<br />ASSOCIATION
          </span>
        </Link>

        <nav aria-label="Primary" className="site-navigation-desktop">
          <NavigationLinks pathname={pathname} />
        </nav>

        <div className="site-navigation-actions">
          <IconButton aria-label={onSearch ? "Search" : "Search unavailable"} variant="ghost" className="site-navigation-action" onClick={onSearch} disabled={!onSearch}>
            <Search />
          </IconButton>
          <IconButton aria-label={onAccount ? "Account" : "Account unavailable"} variant="ghost" className="site-navigation-action" onClick={onAccount} disabled={!onAccount}>
            <UserRound />
          </IconButton>
          <IconButton
            aria-label="Open navigation"
            aria-haspopup="dialog"
            aria-controls={drawerId}
            aria-expanded={drawerOpen}
            variant="ghost"
            className="site-navigation-action site-navigation-menu"
            onClick={(event) => openDrawer(event.currentTarget)}
          >
            <Menu />
          </IconButton>
        </div>
      </Container>

      <dialog
        id={drawerId}
        ref={drawer}
        className="site-navigation-drawer"
        data-navigation-drawer
        aria-labelledby={`${drawerId}-title`}
        onClose={() => setDrawerOpen(false)}
      >
        <div className="site-navigation-drawer-header">
          <h2 id={`${drawerId}-title`}>Navigation</h2>
          <IconButton aria-label="Close navigation" variant="ghost" className="site-navigation-action" ref={closeButton} onClick={closeDrawer}>
            <X />
          </IconButton>
        </div>
        <nav aria-label="Primary" className="site-navigation-drawer-nav">
          <NavigationLinks pathname={pathname} onNavigate={closeDrawer} />
        </nav>
      </dialog>
    </header>
  );
}
