import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "./auth";
import { signedPhotoUrls } from "./photos";
import {
  bootstrapNotebook,
  eraseNotebook,
  fetchNotebook,
  removeNote,
  removeProduct,
  removeSamples,
  restoreSampleRows,
  saveExistingNote,
  saveNewNote,
  saveNewProduct,
  saveProductUpdate,
} from "./remote";
import type { NoteInput, Product, ProductInput, TastingNote } from "./types";

type StoreValue = {
  products: Product[];
  notes: TastingNote[];
  photoUrls: Record<string, string>;
  ready: boolean;
  persistError: boolean;
  hasSamples: boolean;
  addProduct: (id: string, input: ProductInput) => Promise<Product>;
  updateProduct: (id: string, input: ProductInput) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  addNote: (input: NoteInput) => Promise<TastingNote>;
  updateNote: (id: string, input: NoteInput) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  clearSamples: () => Promise<void>;
  restoreSamples: () => Promise<void>;
  eraseAll: () => Promise<void>;
  rememberPhoto: (path: string) => Promise<void>;
};

const StoreContext = createContext<StoreValue | null>(null);

async function withPhotos(products: Product[], notes: TastingNote[]) {
  const photoUrls = await signedPhotoUrls(products.map((product) => product.cartonPhotoPath ?? ""));
  return { products, notes, photoUrls };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const { configured, session } = useAuth();
  const userId = session?.user.id ?? null;
  const [products, setProducts] = useState<Product[]>([]);
  const [notes, setNotes] = useState<TastingNote[]>([]);
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});
  const [ready, setReady] = useState(!configured);
  const [persistError, setPersistError] = useState(false);

  useEffect(() => {
    if (!configured || !userId) {
      setProducts([]);
      setNotes([]);
      setPhotoUrls({});
      setReady(true);
      return;
    }
    let cancel = false;
    setReady(false);
    bootstrapNotebook(userId)
      .then((notebook) => withPhotos(notebook.products, notebook.notes))
      .then((loaded) => {
        if (cancel) return;
        setProducts(loaded.products);
        setNotes(loaded.notes);
        setPhotoUrls(loaded.photoUrls);
        setPersistError(false);
        setReady(true);
      })
      .catch(() => {
        if (cancel) return;
        setPersistError(true);
        setReady(true);
      });
    return () => {
      cancel = true;
    };
  }, [configured, userId]);

  const reload = async () => {
    const notebook = await fetchNotebook();
    const loaded = await withPhotos(notebook.products, notebook.notes);
    setProducts(loaded.products);
    setNotes(loaded.notes);
    setPhotoUrls(loaded.photoUrls);
  };

  const api = useMemo<StoreValue>(() => {
    const run = async (work: () => Promise<void>) => {
      try {
        await work();
        setPersistError(false);
      } catch (error) {
        setPersistError(true);
        throw error;
      }
    };

    return {
      products,
      notes,
      photoUrls,
      ready,
      persistError,
      hasSamples: products.some((product) => product.sample) || notes.some((note) => note.sample),
      addProduct: async (id, input) => {
        try {
          const product = await saveNewProduct(id, input);
          await reload();
          setPersistError(false);
          return product;
        } catch (error) {
          setPersistError(true);
          throw error;
        }
      },
      updateProduct: (id, input) =>
        run(async () => {
          const previous = products.find((product) => product.id === id);
          if (!previous) throw new Error("missing");
          await saveProductUpdate(id, input, previous);
          await reload();
        }),
      deleteProduct: (id) =>
        run(async () => {
          const previous = products.find((product) => product.id === id);
          await removeProduct(id, previous?.cartonPhotoPath ?? null);
          await reload();
        }),
      addNote: async (input) => {
        try {
          const note = await saveNewNote(input);
          await reload();
          setPersistError(false);
          return note;
        } catch (error) {
          setPersistError(true);
          throw error;
        }
      },
      updateNote: (id, input) =>
        run(async () => {
          const previous = notes.find((note) => note.id === id);
          if (!previous) throw new Error("missing");
          await saveExistingNote(id, input, previous);
          await reload();
        }),
      deleteNote: (id) =>
        run(async () => {
          await removeNote(id);
          await reload();
        }),
      clearSamples: () =>
        run(async () => {
          await removeSamples();
          await reload();
        }),
      restoreSamples: () =>
        run(async () => {
          await restoreSampleRows();
          await reload();
        }),
      eraseAll: () =>
        run(async () => {
          await eraseNotebook();
          await reload();
        }),
      rememberPhoto: async (path) => {
        const urls = await signedPhotoUrls([path]);
        setPhotoUrls((current) => ({ ...current, ...urls }));
      },
    };
  }, [products, notes, photoUrls, ready, persistError]);

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore must be used within StoreProvider");
  return value;
}
