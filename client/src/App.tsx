import './App.css'
import { Routes, Route, Link } from 'react-router'
import BookDetailPage from './pages/BookDetailPage'
import BookListPage from './pages/BookListPage'
import EditBookPage from './pages/EditBookPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import  AddBookPage from './pages/AddBookPage'
import { useMe } from './hooks/useMe'
import { useLogout } from './hooks/useLogout'
import AdminBooksPage from './pages/AdminBooksPage'
import MyLoanPage from './pages/MyLoanPage'

function App() {
  const { user, loading } = useMe()
  const  logout  = useLogout()


  return (
    <section className="app">
    <header>
     <h2 className="logo"><Link  to="/">Book Library</Link> </h2> 
    <div className="user-info">
  {!loading && !user && <Link to="/login">Sign in</Link>}
  {user && (
    <>
      <Link to="/my-loans">My Loans</Link>
          {(user.role === 'admin' || user.role === 'librarian') && <Link to="/admin/books">Manage books</Link>}
      <span>Welcome, {user.firstName}  </span>
      <button type="button" onClick={() => logout.mutate()} disabled={logout.isPending}>
        Sign out
      </button>
    </>
  )}
</div>
    </header>
    <Routes>
      <Route path="/books/:id" element={<BookDetailPage  />} />
      <Route path="/" element={<BookListPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="*" element={<p>Page not found. <Link to="/">Go home</Link></p>} />
      <Route path="/books/new" element={<AddBookPage />} />
      <Route path="/books/:id/edit" element={<EditBookPage />} />
      <Route path="/admin/books" element={<AdminBooksPage />} />
      <Route path="/my-loans" element={<MyLoanPage />} />
    </Routes>

    
    </section>
  )
}

export default App
