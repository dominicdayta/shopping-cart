export type CartItem = {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  addedAt: string;
  lastModifiedAt: string;
};

export type ActiveCart = {
  items: CartItem[];
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
};
