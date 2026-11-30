"use client";

import { usePathname } from "next/navigation";
import { routes } from "@/app/resources";
import NotFound from "@/app/not-found";

interface RouteGuardProps {
	children: React.ReactNode;
}

const RouteGuard: React.FC<RouteGuardProps> = ({ children }) => {
  const pathname = usePathname();
  if (!pathname) return null;

  const isRouteEnabled = pathname in routes
    ? routes[pathname as keyof typeof routes]
    : (["/blog", "/projects"] as const).some(
        (route) => pathname.startsWith(`${route}/`) && routes[route],
      );

  if (!isRouteEnabled) {
		return <NotFound />;
	}

  return <>{children}</>;
};

export { RouteGuard };
