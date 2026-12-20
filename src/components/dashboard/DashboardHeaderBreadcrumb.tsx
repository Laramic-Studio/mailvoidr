import { Link, useLocation } from 'react-router-dom';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { findNavPage } from '@/components/dashboard/sidebar/nav-groups';

/** "Sending › Email logs", in the sidebar's own words. Inside a list's item, the list's name leads back to it. */
export function DashboardHeaderBreadcrumb() {
  const { pathname } = useLocation();
  const page = findNavPage(pathname);
  if (!page) return null;

  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList className="flex-nowrap text-[13.5px] sm:gap-1.5">
        {page.group && (
          <>
            <BreadcrumbItem className="hidden whitespace-nowrap sm:inline-flex">{page.group}</BreadcrumbItem>
            <BreadcrumbSeparator className="hidden text-muted-foreground/50 sm:block" />
          </>
        )}
        <BreadcrumbItem className="min-w-0">
          {pathname === page.to ? (
            <BreadcrumbPage className="truncate font-medium">{page.label}</BreadcrumbPage>
          ) : (
            <BreadcrumbLink asChild>
              <Link to={page.to} className="truncate font-medium text-foreground underline-offset-4 hover:underline">
                {page.label}
              </Link>
            </BreadcrumbLink>
          )}
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
