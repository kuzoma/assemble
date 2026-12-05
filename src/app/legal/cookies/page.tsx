import { redirect } from "next/navigation";

export default function CookieRedirectPage() {
  redirect("/legal#cookies");
}
