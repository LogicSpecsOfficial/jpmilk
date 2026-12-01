import { Navigate, Route, Routes } from "react-router-dom";
import { Shell } from "./components/Shell";
import { useAuth } from "./auth";
import { useStore } from "./store";
import { AuthPage, LoadingPage, SetupPage } from "./pages/AuthPage";
import { NoteFormPage } from "./pages/NoteFormPage";
import { PickMilkPage } from "./pages/PickMilkPage";
import { NotesPage } from "./pages/NotesPage";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { ProductFormPage } from "./pages/ProductFormPage";
import { ProductsPage } from "./pages/ProductsPage";

export function App() {
  const { configured, loading, session } = useAuth();
  const { ready } = useStore();
  if (!configured) return <SetupPage />;
  if (loading || (session && !ready)) return <LoadingPage />;
  if (!session) return <AuthPage />;

  return (
    <Routes>
      <Route element={<Shell />}>
        <Route index element={<ProductsPage />} />
        <Route path="notes" element={<NotesPage />} />
        <Route path="notes/new" element={<PickMilkPage />} />
        <Route path="products/new" element={<ProductFormPage />} />
        <Route path="products/:id/edit" element={<ProductFormPage />} />
        <Route path="products/:id/notes/new" element={<NoteFormPage />} />
        <Route path="notes/:noteId/edit" element={<NoteFormPage />} />
        <Route path="products/:id" element={<ProductDetailPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
