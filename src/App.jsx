import { Routes, Route } from 'react-router-dom'
import AdminLayout from './components/Layout/AdminLayout'
import LoginPage from './pages/LoginPage'
import Dashboard from './pages/Dashboard'
import NoticesPage from './pages/NoticesPage'
import NoticeFormPage from './pages/NoticeFormPage'
import NewsPage from './pages/NewsPage'
import NewsFormPage from './pages/NewsFormPage'
import EventsPage from './pages/EventsPage'
import EventFormPage from './pages/EventFormPage'
import TeachersPage from './pages/TeachersPage'
import TeacherFormPage from './pages/TeacherFormPage'
import StudentsPage from './pages/StudentsPage'
import StudentFormPage from './pages/StudentFormPage'
import GalleryPage from './pages/GalleryPage'
import DownloadsPage from './pages/DownloadsPage'
import DownloadFormPage from './pages/DownloadFormPage'
import MessagesPage from './pages/MessagesPage'
import PagesPage from './pages/PagesPage'
import PageFormPage from './pages/PageFormPage'
import UsersPage from './pages/UsersPage'
import UserFormPage from './pages/UserFormPage'
import SettingsPage from './pages/SettingsPage'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="notices" element={<NoticesPage />} />
        <Route path="notices/create" element={<NoticeFormPage />} />
        <Route path="notices/:id/edit" element={<NoticeFormPage />} />
        <Route path="news" element={<NewsPage />} />
        <Route path="news/create" element={<NewsFormPage />} />
        <Route path="news/:id/edit" element={<NewsFormPage />} />
        <Route path="events" element={<EventsPage />} />
        <Route path="events/create" element={<EventFormPage />} />
        <Route path="events/:id/edit" element={<EventFormPage />} />
        <Route path="teachers" element={<TeachersPage />} />
        <Route path="teachers/create" element={<TeacherFormPage />} />
        <Route path="teachers/:id/edit" element={<TeacherFormPage />} />
        <Route path="students" element={<StudentsPage />} />
        <Route path="students/create" element={<StudentFormPage />} />
        <Route path="students/:id/edit" element={<StudentFormPage />} />
        <Route path="gallery" element={<GalleryPage />} />
        <Route path="downloads" element={<DownloadsPage />} />
        <Route path="downloads/create" element={<DownloadFormPage />} />
        <Route path="downloads/:id/edit" element={<DownloadFormPage />} />
        <Route path="messages" element={<MessagesPage />} />
        <Route path="pages" element={<PagesPage />} />
        <Route path="pages/create" element={<PageFormPage />} />
        <Route path="pages/:id/edit" element={<PageFormPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="users/create" element={<UserFormPage />} />
        <Route path="users/:id/edit" element={<UserFormPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
    </Routes>
  )
}
