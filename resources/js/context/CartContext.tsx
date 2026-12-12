import React, { createContext, useContext, useEffect, useState } from 'react';

export interface CartTopping {
    id: number;
    name: string;
    price: number;
}

export interface CartItem {
    id: string; // unique cart item hash
    productId: number;
    productName: string;
    productImage: string;
    variantId?: number;
    variantName: string;
    variantPrice: number;
    basePrice: number;
    sugarLevel: string;
    iceLevel: string;
    toppings: CartTopping[];
    quantity: number;
    notes?: string;
    unitPrice: number; // base + variant + sum(toppings)
    totalPrice: number; // unitPrice * quantity
}

interface CartContextType {
    cart: CartItem[];
    addToCart: (item: Omit<CartItem, 'id' | 'unitPrice' | 'totalPrice'>) => void;
    updateQuantity: (id: string, delta: number) => void;
    removeFromCart: (id: string) => void;
    clearCart: () => void;
    totalItems: number;
    subtotal: number;
    isCartOpen: boolean;
    setIsCartOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [cart, setCart] = useState<CartItem[]>(() => {
        try {
            const saved = localStorage.getItem('dawetin_cart');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    const [isCartOpen, setIsCartOpen] = useState(false);

    useEffect(() => {
        try {
            localStorage.setItem('dawetin_cart', JSON.stringify(cart));
        } catch (e) {
            console.error('Failed to save cart to localStorage', e);
        }
    }, [cart]);

    const addToCart = (item: Omit<CartItem, 'id' | 'unitPrice' | 'totalPrice'>) => {
        const toppingIds = item.toppings.map((t) => t.id).sort().join(',');
        const id = `${item.productId}_${item.variantId || 0}_${item.sugarLevel}_${item.iceLevel}_${toppingIds}_${item.notes || ''}`;

        const toppingsTotal = item.toppings.reduce((acc, t) => acc + t.price, 0);
        const unitPrice = item.basePrice + item.variantPrice + toppingsTotal;
        const totalPrice = unitPrice * item.quantity;

        setCart((prev) => {
            const existingIndex = prev.findIndex((i) => i.id === id);
            if (existingIndex > -1) {
                const updated = [...prev];
                const existing = updated[existingIndex];
                const newQty = existing.quantity + item.quantity;
                updated[existingIndex] = {
                    ...existing,
                    quantity: newQty,
                    totalPrice: existing.unitPrice * newQty,
                };
                return updated;
            } else {
                return [...prev, { ...item, id, unitPrice, totalPrice }];
            }
        });
    };

    const updateQuantity = (id: string, delta: number) => {
        setCart((prev) =>
            prev
                .map((item) => {
                    if (item.id === id) {
                        const newQty = item.quantity + delta;
                        if (newQty <= 0) return null;
                        return {
                            ...item,
                            quantity: newQty,
                            totalPrice: item.unitPrice * newQty,
                        };
                    }
                    return item;
                })
                .filter(Boolean) as CartItem[],
        );
    };

    const removeFromCart = (id: string) => {
        setCart((prev) => prev.filter((i) => i.id !== id));
    };

    const clearCart = () => {
        setCart([]);
    };

    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
    const subtotal = cart.reduce((acc, item) => acc + item.totalPrice, 0);

    return (
        <CartContext.Provider
            value={{
                cart,
                addToCart,
                updateQuantity,
                removeFromCart,
                clearCart,
                totalItems,
                subtotal,
                isCartOpen,
                setIsCartOpen,
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};
