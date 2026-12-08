import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ArrowUpRight,
  CarFront,
  Heart,
  Menu,
  X,
  UserRound,
  ArrowRight,
  MapPin,
} from 'lucide-react';
import { useApp } from '../lib/context';
import { dealer } from '../lib/data';
export function Logo() {
  return (
    <Link className="logo" to="/" aria-label={`${dealer.name} home`}>
      <span className="logo-icon">
        <CarFront size={25} strokeWidth={2} />
      </span>
      <span>
        Clemxod<span className="logo-light"> Auto</span>
        <i />
      </span>
    </Link>
  );
}
export function Header() {
  const [open, setOpen] = useState(false);
  const { saved, user } = useApp();
  const location = useLocation();
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);
  return (
    <>
      <div className="topbar">
        <span>A better way to find your next car.</span>
        <span>
          <MapPin size={12} />
          {dealer.address}
          <span className="top-divider" />
          Your journey. Our commitment.
        </span>
      </div>
      <header className="header">
        <div className="container header-inner">
          <Logo />
          <nav className={open ? 'nav open' : 'nav'} aria-label="Main navigation">
            <NavLink to="/" end>
              Home
            </NavLink>
            <NavLink to="/cars">Explore cars</NavLink>
            <NavLink to="/accessories">Accessories</NavLink>
            <NavLink to="/services">Auto services</NavLink>
            <NavLink to="/about">About us</NavLink>
          </nav>
          <div className="header-actions">
            <Link className="saved-link" to="/saved" aria-label={`Saved cars, ${saved.length}`}>
              <Heart size={20} />
              {saved.length > 0 && <b>{saved.length}</b>}
            </Link>
            <Link className="button dark small account-button" to={user ? '/dashboard' : '/auth'}>
              <UserRound size={15} />
              {user ? 'My garage' : 'My account'}
              <ArrowUpRight size={15} />
            </Link>
            <button
              className="menu-toggle icon-button"
              onClick={() => setOpen(!open)}
              aria-label={open ? 'Close menu' : 'Open menu'}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
export function Footer() {
  return (
    <footer>
      <div className="container">
        <div className="footer-top">
          <div>
            <Logo />
            <p>
              Good cars. Great people.
              <br />A better journey, together.
            </p>
          </div>
          <div>
            <h4>Find your next</h4>
            <Link to="/cars">Explore all cars</Link>
            <Link to="/cars?body=SUV">SUVs & crossovers</Link>
            <Link to="/saved">Your saved cars</Link>
          </div>
          <div>
            <h4>We’re here for you</h4>
            <Link to="/services">Auto services</Link>
            <Link to="/book">Book a visit</Link>
            <Link to="/dashboard">My garage</Link>
          </div>
          <div className="footer-contact">
            <h4>Let’s get you moving.</h4>
            <Link to="/contact">
              Talk to our team <ArrowUpRight size={18} />
            </Link>
            <span>{dealer.address}</span>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {dealer.name}. All rights reserved.
          </span>
          <div>
            <Link to="/privacy">Privacy policy</Link>
            <Link to="/terms">Terms of use</Link>
            <span>
              Made for the road ahead <ArrowRight size={14} />
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
