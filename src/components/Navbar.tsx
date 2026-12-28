"use client";

import Link from "next/link";
import { authClient } from "../lib/auth-client";

export default function Navbar() {
  const { data: session, isPending } = authClient.useSession();

  async function handleLogout() {
    await authClient.signOut();
    window.location.href = "/";
  }

  return (
    <nav className="navbar">
      <Link href="/" className="logo">
        CoRoute <span>&#128663;</span>
      </Link>

      <div className="nav-links">
        <Link href="/">Find a Ride</Link>
        <Link href="/publish">Publish a Ride</Link>

        {session && (
          <>
            <Link href="/my-rides">My Rides</Link>
            <Link href="/my-bookings">My Bookings</Link>
          </>
        )}
      </div>

      <div className="account-section">
        {isPending ? (
          <span>Loading...</span>
        ) : session ? (
          <>
            <span className="account-name">{session.user.name}</span>

            <button className="account-button" onClick={handleLogout}>
              Log out
            </button>
          </>
        ) : (
          <>
            <Link href="/login">Log in</Link>

            <Link href="/register" className="account-button">
              Sign up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
