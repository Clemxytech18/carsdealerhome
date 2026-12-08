import { Routes, Route } from 'react-router-dom';
import { Header, Footer } from './components/Layout';
import { Chat } from './components/Chat';
import {
  Home,
  Inventory,
  CarDetails,
  Services,
  Accessories,
  About,
  Contact,
  Legal,
  NotFound,
} from './pages';
import { Auth, Booking, Dashboard } from './account';
import { Admin } from './admin';
export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cars" element={<Inventory />} />
          <Route path="/cars/:id" element={<CarDetails />} />
          <Route path="/saved" element={<Inventory savedOnly />} />
          <Route path="/services" element={<Services />} />
          <Route path="/accessories" element={<Accessories />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/book" element={<Booking />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/privacy" element={<Legal privacy />} />
          <Route path="/terms" element={<Legal />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <Chat />
    </>
  );
}
