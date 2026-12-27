import './App.css'
import { Routes, Route, Link } from 'react-router'
import BookDetailPage from './pages/BookDetailPage'
import BookListPage from './pages/BookListPage'
import EditBookPage from './pages/EditBookPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import AddBookPage from './pages/AddBookPage'
import AdminBooksPage from './pages/AdminBooksPage'
import MyLoanPage from './pages/MyLoanPage'
import Sidebar from './components/Sidebar'
import { DisplayControls } from './components/DisplayControls'

function App() {
  return (
    <div className="flex min-h-screen bg-paper font-sans text-ink">
      <aside className="sticky top-0 flex h-screen w-20 shrink-0 flex-col border-r border-line bg-surface lg:w-60">
        <Link
          to="/"
          aria-label="Book Library"
          className="flex h-16 items-center justify-center px-3 font-heading text-xl font-semibold text-rose lg:justify-start"
        >
          <span className="lg:hidden">BL</span>
          <span className="hidden lg:inline">Book Library</span>
        </Link>
        <div className="min-h-0 flex-1">
          <Sidebar />
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-6">
        <div className="mb-4 flex justify-end">
          <DisplayControls />
        </div>

        <Routes>
          <Route path="/books/:id" element={<BookDetailPage />} />
          <Route path="/" element={<BookListPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="*"
            element={
              <p>
                Page not found. <Link to="/">Go home</Link>
              </p>
            }
          />
          <Route path="/books/new" element={<AddBookPage />} />
          <Route path="/books/:id/edit" element={<EditBookPage />} />
          <Route path="/admin/books" element={<AdminBooksPage />} />
          <Route path="/my-loans" element={<MyLoanPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
