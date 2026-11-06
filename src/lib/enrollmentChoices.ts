import type { ClassEnrollment, ClassEnrollmentList } from "../types/class-enrollment.types";
import { allCalendarPages } from "./bookingCalendar";

// Filter after traversal so a course cannot appear empty just because its
// enrollments occur on a later transport page.
export async function loadReservationEnrollments(
  load: (page: number) => Promise<ClassEnrollmentList>,
  scope: { branchId: string; serviceId: string; courseId?: string },
) {
  const all = await allCalendarPages(async (page) => {
    const data = await load(page);
    return { ...data, pageSize: data.page_size, has_more: page * data.page_size < data.total };
  });
  return all.filter(e => e.status === "ACTIVE" && e.branch_id === scope.branchId &&
    e.service_id === scope.serviceId && (!scope.courseId || e.series_id === scope.courseId));
}

export function searchReservationEnrollments(items: ClassEnrollment[], search: string, page: number) {
  const query = search.trim().toLocaleLowerCase();
  const filtered = items.filter(e => `${e.customer.first_name} ${e.customer.last_name ?? ""}`.toLocaleLowerCase().includes(query));
  const start = (page - 1) * 50;
  return { items: filtered.slice(start, start + 50), has_more: start + 50 < filtered.length };
}
