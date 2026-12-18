import Link from "next/link";

const navigation = [
  { label: "Home", href: "/" },
  { label: "Explore Map", href: "/map" },
  { label: "Reports", href: "/reports" },
  { label: "Constituencies", href: "/constituencies" },
  { label: "About", href: "/about" },
];

export default function Navbar() {
  return (
    <header className="site-header">
      <nav className="navbar container" aria-label="Main navigation">
        <Link href="/" className="brand">
          FixMyCity<span>.</span>
        </Link>

        <div className="nav-links">
          {navigation.map((item) => (
            <Link key={item.label} href={item.href}>
              {item.label}
            </Link>
          ))}
        </div>

        <Link href="/report" className="button button-primary nav-report">
          <span aria-hidden="true">+</span> Report an Issue
        </Link>

        <Link href="/report" className="mobile-report" aria-label="Report an issue">
          +
        </Link>
      </nav>
    </header>
  );
}
