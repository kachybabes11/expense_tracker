import { useQuery } from "@apollo/client/react";
import { Routes, Route, Navigate } from "react-router-dom";
import {Toaster} from "react-hot-toast";
import Header from "./components/Header";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import SignUpPage from "./pages/SignUpPage";
import TransactionPage from "./pages/TransactionPage";
import NotFound from "./pages/NotFound";
import {GET_AUTHENTICATED_USER} from "./graphql/queries/user.query";
function App() {
  const { data, loading } = useQuery(GET_AUTHENTICATED_USER);
  const authUser = data?.authUser;
 if (loading) {
    return (
      <div className="flex h-screen items-center justify-center" role="status">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-300/30 border-t-emerald-300" />
        <span className="sr-only">Checking your session</span>
      </div>
    );
  }
  return (
    <>
      {authUser && <Header user={authUser} />}
      <Routes>
        <Route path="/" element={authUser ? <HomePage /> : <Navigate to="/login" />} />
        <Route path="/login" element={!authUser ? <LoginPage /> : <Navigate to="/" />} />
        <Route path="/signup" element={!authUser ? <SignUpPage /> : <Navigate to="/" />} />
        <Route path="/transaction/:id" element={authUser ? <TransactionPage /> : <Navigate to="/login" />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Toaster position="top-center" />
    </>
  );
}
export default App;
