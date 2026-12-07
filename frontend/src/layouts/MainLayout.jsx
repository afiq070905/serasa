import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ScrollManager from "../components/ScrollManager";

export default function MainLayout() {
  return (
    <>
      <ScrollManager />
      <Navbar />
      <main><Outlet /></main>
      <Footer />
    </>
  );
}
