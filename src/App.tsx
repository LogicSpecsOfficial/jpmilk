import { Navigate, Route, Routes } from "react-router-dom";
import { Shell } from "./components/Shell";
import { NoteFormPage } from "./pages/NoteFormPage";
import { PickMilkPage } from "./pages/PickMilkPage";
import { NotesPage } from "./pages/NotesPage";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { ProductFormPage } from "./pages/ProductFormPage";
import { ProductsPage } from "./pages/ProductsPage";

export function App() {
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
