import { Navigate, Routes, Route } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import OnboardingLayout from "./layouts/OnboardingLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import PeerLayout from "./layouts/PeerLayout";
import ProLayout from "./layouts/ProLayout";
import RequireAuth from "./components/RequireAuth";
import GuestOnly from "./components/GuestOnly";
import VisitTracker from "./components/VisitTracker";
import FxLayer from "./components/FxLayer";
import Home from "./pages/Home";
import About from "./pages/About";
import Onboarding from "./pages/Onboarding";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Feed from "./pages/peer/Feed";
import Notifications from "./pages/peer/Notifications";
import MyPosts from "./pages/peer/MyPosts";
import LocationGate from "./pages/pro/LocationGate";
import ProHome from "./pages/pro/ProHome";
import Chat from "./pages/pro/Chat";
import RegistrationGuide from "./pages/pro/RegistrationGuide";
import ProfessionalPortalLayout from "./layouts/ProfessionalPortalLayout";
import ProfessionalHome from "./pages/professional/Home";
import ProfessionalHistory from "./pages/professional/History";
import ProfessionalProfile from "./pages/professional/Profile";
import ProfessionalConsultationRoom from "./pages/professional/TrialChat";
import TrialChatHistory from "./pages/TrialChatHistory";
import TrialChatHistoryDetail from "./pages/TrialChatHistoryDetail";
import TrialChatNotifications from "./pages/TrialChatNotifications";
import AdminPortal from "./pages/AdminPortal";
import Soundscape from "./pages/Soundscape";
import TestHub from "./pages/test/TestHub";
import TestQuiz from "./pages/test/TestQuiz";
import TestResult from "./pages/test/TestResult";
import { SelfCareHome, MoodTracker, JournalingLayout, JournalingPage, CollectionsPage, TrashPage } from "./pages/SelfCare";

// Alias URL lama diarahkan ke fitur Professional Help internal.
function SupportEntry() {
  return <Navigate to="/professional-help" replace />;
}

export default function App() {
  return (
    <>
      <VisitTracker />
      <FxLayer />
      <Routes>
        {/* Publik: boleh dibuka tanpa login */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/cari-dukungan" element={<SupportEntry />} />
          <Route path="/tentang" element={<About />} />
        </Route>

        <Route element={<OnboardingLayout />}>
          <Route path="/mulai" element={<Onboarding />} />
        </Route>

        {/* Portal Admin — prototipe frontend terpisah; RBAC backend perlu diaktifkan sebelum produksi */}
        <Route element={<RequireAuth role="admin" />}>
          <Route path="/portal-admin/*" element={<AdminPortal />} />
        </Route>

        {/* Portal kerja profesional — prototipe frontend terpisah dari akun pengguna */}
        <Route element={<RequireAuth role="professional" />}>
        <Route path="/portal-profesional" element={<ProfessionalPortalLayout />}>
          <Route index element={<ProfessionalHome />} />
          <Route path="jadwal" element={<Navigate to="/portal-profesional" replace />} />
          <Route path="riwayat" element={<ProfessionalHistory />} />
          <Route path="notifikasi" element={<TrialChatNotifications professional />} />
          <Route path="profil" element={<ProfessionalProfile />} />
          <Route path="ruang-konsultasi/:sessionId" element={<ProfessionalConsultationRoom />} />
        </Route>
        </Route>

        {/* Hanya untuk tamu: kalau sudah login diarahkan ke dashboard */}
        <Route element={<GuestOnly />}>
          <Route path="/daftar" element={<Register />} />
          <Route path="/masuk" element={<Login />} />
        </Route>

        {/* Wajib login */}
        <Route element={<RequireAuth />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/trial-chat/riwayat" element={<TrialChatHistory />} />
            <Route path="/trial-chat/riwayat/:id" element={<TrialChatHistoryDetail />} />
            <Route path="/trial-chat/notifikasi" element={<TrialChatNotifications />} />
            <Route path="/tes-mental" element={<TestHub />} />
            <Route path="/tes-mental/hasil/:id" element={<TestResult />} />
            <Route path="/tes-mental/:testKey" element={<TestQuiz />} />
          </Route>

          <Route path="/self-care" element={<SelfCareHome />} />
          <Route path="/self-care/mood-tracker" element={<MoodTracker />} />
          <Route path="/self-care/suara-relaksasi" element={<Soundscape />} />
          <Route path="/self-care/journaling" element={<JournalingLayout />}>
            <Route index element={<JournalingPage />} />
            <Route path="koleksi" element={<CollectionsPage />} />
            <Route path="sampah" element={<TrashPage />} />
          </Route>

          <Route path="/peer-support" element={<PeerLayout />}>
            <Route index element={<Feed />} />
            <Route path="notifikasi" element={<Notifications />} />
            <Route path="post-saya" element={<MyPosts />} />
          </Route>

          <Route path="/professional-help/lokasi" element={<LocationGate />} />
          <Route path="/professional-help/chat/:proId" element={<Chat />} />
          <Route path="/professional-help/riwayat" element={<Navigate to="/professional-help/panduan-pendaftaran" replace />} />
          <Route path="/professional-help" element={<ProLayout />}>
            <Route index element={<ProHome />} />
            <Route path="panduan-pendaftaran" element={<RegistrationGuide />} />
          </Route>
        </Route>

        <Route path="*" element={<MainLayout />}>
          <Route path="*" element={<Home />} />
        </Route>
      </Routes>
    </>
  );
}
