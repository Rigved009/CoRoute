
import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="navbar">
      <Link href="/" className="logo">
        CoRoute <span>&#128663;</span>
      </Link>

      <div className="nav-links">
        <Link href="/">Find a Ride</Link>
        <Link href="/publish">Publish a Ride</Link>
        <Link href="/my-rides">My Rides</Link>
      </div>

      <button className="account-button">
        My Account
      </button>
    </nav>
  );
}
