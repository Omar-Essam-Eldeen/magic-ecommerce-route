export interface Category {
  _id: string;
  name: string;
  slug: string;
  image: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SubCategory {
  _id: string;
  name: string;
  slug: string;
  category: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Brand {
  _id: string;
  name: string;
  slug: string;
  image: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  _id: string;
  id?: string;
  title: string;
  slug: string;
  description: string;
  quantity: number;
  price: number;
  priceAfterDiscount?: number;
  imageCover: string;
  images: string[];
  category: Category;
  brand: Brand;
  subcategory: SubCategory[];
  sold: number;
  ratingsAverage: number;
  ratingsQuantity: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ListMeta {
  currentPage: number;
  numberOfPages: number;
  limit: number;
  nextPage?: number;
}

export interface ListResponse<T> {
  results: number;
  metadata: ListMeta;
  data: T[];
}

/** Contract name for paginated list responses. */
export type Paginated<T> = ListResponse<T>;

export interface User {
  _id?: string;
  name: string;
  email: string;
  role: string;
  phone?: string;
}

/** User shape stored in the fc_user cookie / passed to the header. */
export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
}

export interface CartItem {
  _id: string;
  count: number;
  price: number;
  product: Product;
}

export interface Cart {
  _id: string;
  cartOwner: string;
  products: CartItem[];
  totalCartPrice: number;
  totalPriceAfterDiscount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartResponse {
  status: string;
  message?: string;
  numOfCartItems: number;
  cartId: string | null;
  data: Cart;
}

export interface WishlistResponse {
  status: string;
  count: number;
  data: Product[];
}

export interface Address {
  _id: string;
  name: string;
  details: string;
  phone: string;
  city: string;
}

export interface AddressListResponse {
  results: number;
  status: string;
  data: Address[];
}

export interface AddressResponse {
  status: string;
  message?: string;
  data?: Address;
}

export interface Review {
  _id: string;
  review: string;
  rating: number;
  product: string;
  user: { _id: string; name: string };
  createdAt: string;
  updatedAt: string;
}

export interface ShippingAddress {
  details: string;
  phone: string;
  city: string;
  postalCode?: string;
}

export interface OrderItem {
  _id: string;
  count: number;
  price: number;
  product: Product;
}

export interface Order {
  _id: string;
  id?: number;
  user: { _id: string; name: string; email: string; phone?: string };
  cartItems: OrderItem[];
  shippingAddress: ShippingAddress;
  taxPrice: number;
  shippingPrice: number;
  totalOrderPrice: number;
  paymentMethodType: "cash" | "card";
  isPaid: boolean;
  paidAt?: string;
  isDelivered: boolean;
  deliveredAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderResponse {
  status: string;
  data: Order;
}

export interface CheckoutSessionResponse {
  status: string;
  session: { url: string };
}

export interface ProductQuery {
  page?: number;
  limit?: number;
  sort?: string;
  fields?: string;
  keyword?: string;
  brand?: string;
  category?: string;
  subcategory?: string;
  priceGte?: number;
  priceLte?: number;
  ratingsGte?: number;
  /** Contract alias for ratingsGte. */
  ratingGte?: number;
}

/** Item stored in the fc_guest_cart cookie. */
export interface GuestCartItem {
  productId: string;
  count: number;
}

/** Return state for useActionState forms. */
export interface ActionState {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string[]>;
}
