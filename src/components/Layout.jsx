import { Outlet } from 'react-router-dom';
import Background from './Background';
import Navbar from './Navbar';
import Footer from './Footer';
import ScrollTopButton from './ScrollTopButton';
import useRevealAnimation from '../hooks/useRevealAnimation';

export default function Layout() {
  useRevealAnimation();
  return (
    <>
      <Background />
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
      <ScrollTopButton />
    </>
  );
}
