import Link from "next/link";
import { useRouter } from "next/router";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { FOOTER_SHIRT } from "../lib/art";
import { refit, useFit, useFitEvents } from "../lib/fit";
import { useMediaQuery } from "../lib/hooks";
import { HIRE } from "../lib/site";
import { Icon } from "./Icon";

const PAGES = [["/", "Home"], ["/showcase", "Showcase"]];

function Menu({ active, onClose }) {
  const dialog = useRef(null);
  const desktop = useMediaQuery("(min-width: 640px)");

  useEffect(() => {
    const menu = dialog.current;
    document.documentElement.classList.add("menu-locked");
    if (!menu.open) menu.showModal();
    return () => {
      document.documentElement.classList.remove("menu-locked");
      if (menu.open) menu.close();
    };
  }, []);

  useEffect(() => { if (desktop) onClose(); }, [desktop, onClose]);

  // Keeps Tab inside the menu.
  const trap = (event) => {
    if (event.key !== "Tab") return;
    const items = dialog.current.querySelectorAll("button, a");
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };

  return (
    <dialog className="menu" id="menu" aria-label="Menu" ref={dialog} onKeyDown={trap}
      onClose={() => { if (!dialog.current?.open) onClose(); }}>
      <button className="icon-btn menu-close" type="button" aria-label="Close menu" onClick={onClose}>
        <Icon name="close" />
      </button>
      <nav aria-label="Menu">
        {PAGES.map(([href, label]) => (
          <Link key={href} href={href} aria-current={href === active ? "page" : undefined} onClick={onClose}>{label}</Link>
        ))}
        <a href={HIRE} onClick={onClose}>Hire Us</a>
      </nav>
    </dialog>
  );
}

function Header({ ground, logo, active, pageKey }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pageKey]);

  useEffect(closeMenu, [pageKey, closeMenu]);

  return (
    <>
      <header className={"header" + (scrolled || ground === "light" ? " is-solid" : "")} data-ground={ground}>
        <div className="wrap header-row">
          <Link className="logo" href="/"><img src={logo} alt="Blankart Designs" width="53" height="66" /></Link>
          <nav className="nav" aria-label="Main">
            {PAGES.map(([href, label]) => (
              <Link key={href} className="nav-link" href={href} aria-current={href === active ? "page" : undefined}>{label}</Link>
            ))}
            <a className="hire" href={HIRE}>HIRE US</a>
            <button className="icon-btn menu-open" type="button" aria-label="Open menu" aria-expanded={menuOpen}
              aria-controls="menu" onClick={() => setMenuOpen(true)}>
              <Icon name="menu" />
            </button>
          </nav>
        </div>
      </header>
      {menuOpen && <Menu active={active} onClose={closeMenu} />}
    </>
  );
}

function Footer({ footer, upwork }) {
  const giant = useFit({ units: () => ".line" });
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="giant-wrap">
          <a className="giant" href={HIRE} ref={giant}><span className="line">HIRE US</span></a>
          <img className="giant-shirt" src={FOOTER_SHIRT.src} alt="" aria-hidden="true" width={FOOTER_SHIRT.w}
            height={FOOTER_SHIRT.h} loading="lazy" />
        </div>
        <div className="footer-row">
          <p>{footer}</p>
          <Link href="/">Home</Link>
          <Link href="/showcase">Showcase</Link>
          <a href={upwork} target="_blank" rel="noopener">Visit my Upwork Profile</a>
        </div>
      </div>
    </footer>
  );
}

export default function Layout({ children, ground, chrome, pageKey }) {
  const router = useRouter();
  const main = useRef(null);
  const shown = useRef(pageKey);
  const active = router.pathname === "/" ? "/" : router.pathname.startsWith("/showcase") ? "/showcase" : null;

  useFitEvents(main);
  useLayoutEffect(refit, [pageKey]);

  // After moving to another page, focus its heading.
  useEffect(() => {
    if (shown.current === pageKey) return;
    shown.current = pageKey;
    main.current.querySelector("h1")?.focus({ preventScroll: true });
  }, [pageKey]);

  const skip = (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: "instant" });
    main.current.querySelector("h1")?.focus();
  };

  return (
    <>
      <a className="skip" href="#main" onClick={skip}>Skip to content</a>
      <Header ground={ground} logo={chrome.logo} active={active} pageKey={pageKey} />
      <main id="main" tabIndex={-1} ref={main}>{children}</main>
      <Footer footer={chrome.footer} upwork={chrome.upwork} />
    </>
  );
}
