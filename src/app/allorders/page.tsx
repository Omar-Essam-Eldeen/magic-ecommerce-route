import { redirect } from "next/navigation";

// The Route API's Stripe checkout-session builds its success_url as
// `${url}/allorders`, so after a successful card payment Stripe sends the
// shopper here. Our orders page lives at /orders — forward them there.
export default function AllOrdersPage() {
  redirect("/orders");
}
