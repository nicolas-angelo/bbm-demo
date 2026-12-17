export const adminPath = "/admin";
export const localAdminOrigin = "http://admin.localhost:3000";
const localDashboardOrigin = "http://localhost:3000";

const root = process.env.BBM_ROOT_DOMAIN?.trim().toLowerCase();
const productionRoot = root && /^(?:[a-z0-9-]+\.)+[a-z0-9-]+$/.test(root) ? root : null;
const productionAdminOrigin = productionRoot ? `https://admin.${productionRoot}` : null;

export const adminRedirectOrigins = productionAdminOrigin ? [localAdminOrigin, productionAdminOrigin] : [localAdminOrigin];

export function adminOrigins(host: string | null) {
  const hostname = host?.toLowerCase();
  if (hostname === "localhost:3000" || hostname === "admin.localhost:3000") {
    return { dashboard: localDashboardOrigin, admin: localAdminOrigin, isAdminHost: hostname.startsWith("admin."), local: true };
  }

  if (!productionRoot || !productionAdminOrigin) return null;
  if (hostname !== productionRoot && hostname !== `admin.${productionRoot}`) return null;
  return { dashboard: `https://${productionRoot}`, admin: productionAdminOrigin, isAdminHost: hostname !== productionRoot, local: false };
}

export function isAdminPath(pathname: string) {
  return pathname === adminPath || pathname.startsWith(`${adminPath}/`);
}
