export type CartItem = {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  addedAt: string;
  lastModifiedAt: string;
};

export type ActiveCart = {
  id: string;
  items: CartItem[];
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
};

export type CartDeck = {
  activeCartId: string;
  carts: ActiveCart[];
};
