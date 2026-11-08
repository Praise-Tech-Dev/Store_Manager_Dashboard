import { createJSONStorage, persist } from 'zustand/middleware';
import type { ProductStoreState } from '@/types/products/productStore.types'
import { getUniqueDuplicateTitle } from '@/utils/products/productDuplicator';
import { create } from 'zustand'

export const useProductStore = create<ProductStoreState>()(
    persist(
        (set) => ({
            userEdits: {},
            userCreatedProducts: [],
            deletedIds: [],
            lastAssignedProductId: 0,
            reservedDuplicateTitles: [],
            recordEdit: (id, payload) =>
                set((state) => ({
                    userEdits: {
                        ...state.userEdits,
                        [id]: { ...(state.userEdits[id] || {}), ...payload },
                    },
                })),

            recordCreation: (newProduct) =>
                set((state) => ({
                    userCreatedProducts: [newProduct, ...state.userCreatedProducts],
                })),

            reserveNextProductId: (existingProducts, deletedIds) => {
                let reservedId = 0;
                set((state) => {
                    reservedId = Math.max(
                        0,
                        state.lastAssignedProductId,
                        ...existingProducts.map((product) => product.id),
                        ...state.userCreatedProducts.map((product) => product.id),
                        ...deletedIds,
                        ...state.deletedIds,
                    ) + 1;
                    return { lastAssignedProductId: reservedId };
                });
                return reservedId;
            },

            reserveDuplicateTitle: (sourceTitle, existingProducts) => {
                let reservedTitle = "";
                set((state) => {
                    reservedTitle = getUniqueDuplicateTitle(sourceTitle, [
                        ...existingProducts.map((product) => product.title),
                        ...state.userCreatedProducts.map((product) => product.title),
                        ...state.reservedDuplicateTitles,
                    ]);
                    return {
                        reservedDuplicateTitles: [
                            ...state.reservedDuplicateTitles,
                            reservedTitle,
                        ],
                    };
                });
                return reservedTitle;
            },

            releaseDuplicateTitle: (title) =>
                set((state) => ({
                    reservedDuplicateTitles: state.reservedDuplicateTitles.filter(
                        (reservedTitle) => reservedTitle !== title,
                    ),
                })),
            
            recordDeletion: (id) =>
                set((state) => {
                    const remainingEdits = {...state.userEdits };
                    delete remainingEdits[id];
                    const isUserCreated = state.userCreatedProducts.some((p) => p.id === id);
                    return {
                        deletedIds: isUserCreated || state.deletedIds.includes(id)
                            ? state.deletedIds
                            : [...state.deletedIds, id],
                        userEdits: remainingEdits,
                        userCreatedProducts: state.userCreatedProducts.filter((p) => p.id !== id),
                    }
                    }
                ),
        }),    
        {
            name: "product-catalog-storage",
            storage: createJSONStorage(() => localStorage),
            merge: (persistedState, currentState) => {
                const persisted =
                    (persistedState ?? {}) as Partial<ProductStoreState>;
                const persistedLocalMaxId = Math.max(
                    0,
                    ...(persisted.userCreatedProducts ?? []).map(
                        (product) => product.id,
                    ),
                    ...(persisted.deletedIds ?? []),
                );
                const persistedLastAssignedId =
                    persisted.lastAssignedProductId === 20
                        ? persistedLocalMaxId
                        : persisted.lastAssignedProductId ?? 0;
                return {
                    ...currentState,
                    ...persisted,
                    lastAssignedProductId: Math.max(
                        currentState.lastAssignedProductId,
                        persistedLastAssignedId,
                    ),
                    reservedDuplicateTitles: [],
                };
            },
        }
    )
)