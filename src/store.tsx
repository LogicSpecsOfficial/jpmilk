import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { createSampleStore } from "./sampleData";
import {
  loadStore,
  newId,
  noteFromInput,
  persistStore,
  productFromInput,
} from "./storage";
import type { NoteInput, Product, ProductInput, StoreData, TastingNote } from "./types";

type StoreValue = {
  products: Product[];
  notes: TastingNote[];
  persistError: boolean;
  hasSamples: boolean;
  addProduct: (input: ProductInput) => Product;
  updateProduct: (id: string, input: ProductInput) => void;
  deleteProduct: (id: string) => void;
  addNote: (input: NoteInput) => TastingNote;
  updateNote: (id: string, input: NoteInput) => void;
  deleteNote: (id: string) => void;
  clearSamples: () => void;
  restoreSamples: () => void;
  eraseAll: () => void;
};

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<StoreData>(loadStore);
  const [persistError, setPersistError] = useState(false);

  useEffect(() => {
    setPersistError(!persistStore(store));
  }, [store]);

  const api = useMemo<StoreValue>(() => {
    const commit = (recipe: (current: StoreData) => StoreData) => {
      setStore((current) => recipe(current));
    };

    return {
      products: store.products,
      notes: store.notes,
      persistError,
      hasSamples: store.products.some((product) => product.sample) || store.notes.some((note) => note.sample),
      addProduct: (input) => {
        const product = productFromInput(newId(), input);
        commit((current) => ({ ...current, products: [product, ...current.products] }));
        return product;
      },
      updateProduct: (id, input) => {
        commit((current) => ({
          ...current,
          products: current.products.map((product) =>
            product.id === id ? productFromInput(id, input, product) : product,
          ),
        }));
      },
      deleteProduct: (id) => {
        commit((current) => ({
          ...current,
          products: current.products.filter((product) => product.id !== id),
          notes: current.notes.filter((note) => note.productId !== id),
        }));
      },
      addNote: (input) => {
        const note = noteFromInput(newId(), input);
        commit((current) => ({
          ...current,
          notes: [note, ...current.notes],
          products: current.products.map((product) =>
            product.id === input.productId && product.sample
              ? { ...product, sample: false, updatedAt: note.updatedAt }
              : product,
          ),
        }));
        return note;
      },
      updateNote: (id, input) => {
        commit((current) => {
          const notes = current.notes.map((note) => (note.id === id ? noteFromInput(id, input, note) : note));
          const saved = notes.find((note) => note.id === id);
          if (!saved || saved.sample) return { ...current, notes };
          const touchedAt = saved.updatedAt;
          const productId = saved.productId;
          return {
            ...current,
            notes,
            products: current.products.map((product) =>
              product.id === productId && product.sample ? { ...product, sample: false, updatedAt: touchedAt } : product,
            ),
          };
        });
      },
      deleteNote: (id) => {
        commit((current) => ({ ...current, notes: current.notes.filter((note) => note.id !== id) }));
      },
      clearSamples: () => {
        commit((current) => {
          const products = current.products.filter((product) => !product.sample);
          const ids = new Set(products.map((product) => product.id));
          return {
            ...current,
            samplesDismissed: true,
            products,
            notes: current.notes.filter((note) => !note.sample && ids.has(note.productId)),
          };
        });
      },
      restoreSamples: () => {
        commit((current) => {
          const seed = createSampleStore();
          const productIds = new Set(current.products.map((product) => product.id));
          const noteIds = new Set(current.notes.map((note) => note.id));
          return {
            ...current,
            samplesDismissed: false,
            products: [...current.products, ...seed.products.filter((product) => !productIds.has(product.id))],
            notes: [...current.notes, ...seed.notes.filter((note) => !noteIds.has(note.id))],
          };
        });
      },
      eraseAll: () => {
        commit(() => ({ version: 1, samplesDismissed: true, products: [], notes: [] }));
      },
    };
  }, [store, persistError]);

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore must be used within StoreProvider");
  return value;
}
