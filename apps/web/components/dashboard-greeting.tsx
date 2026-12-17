import { currentUser } from "@clerk/nextjs/server";

export async function DashboardGreeting() {
  const user = await currentUser();
  const name = user?.firstName?.trim() || user?.lastName?.trim() || user?.username?.trim();

  return (
    <h1 id="dashboard-title" className="text-3xl font-semibold tracking-tight wrap-anywhere sm:text-5xl">
      {name ? `Hi, ${name}` : "Welcome"} <span aria-hidden="true">👋🏽</span>
    </h1>
  );
}
