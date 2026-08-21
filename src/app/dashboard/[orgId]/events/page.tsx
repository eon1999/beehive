import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getMembership } from "@/lib/actions/org";
import { isOfficer } from "@/lib/permissions";
import { setVehicleInfo } from "@/lib/actions/carpool";
import { getCategoryColor, formatDateLabel, formatTime } from "@/lib/utils/helpers";
import { EventFilters } from "@/components/EventFilters";

export default async function EventsPage({
  params,
}: {
  params: Promise<{ orgId: string }>;
}) {
  const { orgId } = await params;
  const membership = await getMembership(orgId);
  if (!membership) notFound();

  const events = (await prisma.event.findMany({
    where: { organizationId: orgId },
    orderBy: { startsAt: "asc" },
    select: {
      id: true,
      title: true,
      description: true,
      location: true,
      startsAt: true,
      endsAt: true,
      capacity: true,
      _count: { select: { rsvps: true } },
    },
  })).map((event) => ({ ...event, category: null }));

  async function vehicleAction(formData: FormData) {
    "use server";
    await setVehicleInfo(orgId, formData);
  }

  const now = new Date();
  const nowTime = now.getTime();
  const upcoming = events.filter((e) => e.startsAt.getTime() >= nowTime);
  const past = events.filter((e) => e.startsAt.getTime() < nowTime);

  const officer = isOfficer(membership.role);

  // Get user's RSVPs for status badges
  const myRsvps = await prisma.rsvp.findMany({
    where: {
      membershipId: membership.id,
      eventId: { in: events.map((e) => e.id) },
    },
  });
  const rsvpMap = new Map(myRsvps.map((r) => [r.eventId, r.status]));

  const getStatusInfo = (event: typeof events[0]) => {
    const myStatus = rsvpMap.get(event.id);
    const isFull = event.capacity && event._count.rsvps >= event.capacity;

    if (officer) {
      if (isFull) {
        return {
          label: "Full",
          color: "text-hive-status-danger",
          bg: "bg-hive-status-danger-bg",
          border: "border-hive-status-danger-bg",
        };
      }
      return {
        label: `${event.capacity ? event.capacity - event._count.rsvps : "∞"} spots left`,
        color: "text-hive-status-success",
        bg: "bg-hive-status-success-bg",
        border: "border-hive-status-success-bg",
      };
    }

    if (myStatus === "GOING") {
      return {
        label: "Going",
        color: "text-hive-status-success",
        bg: "bg-hive-status-success-bg",
        border: "border-hive-status-success-bg",
      };
    }
    if (myStatus === "MAYBE") {
      return {
        label: "Maybe",
        color: "text-hive-accent-deep",
        bg: "bg-hive-bg-chip-active",
        border: "border-hive-bg-chip-border",
      };
    }
    if (isFull) {
      return {
        label: "Full",
        color: "text-hive-status-danger",
        bg: "bg-hive-status-danger-bg",
        border: "border-hive-status-danger-bg",
      };
    }
    return {
      label: event.startsAt.getTime() < nowTime ? "Past" : "Not going",
      color: "text-hive-text-tertiary",
      bg: "bg-hive-border-divider",
      border: "border-hive-border-divider",
    };
  };

  const getProgressPercent = (event: typeof events[0]) => {
    if (!event.capacity) return 0;
    return Math.round((event._count.rsvps / event.capacity) * 100);
  };

  return (
    <div className="space-y-6 float-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-page-title-lg">Events</h1>
        {officer && (
          <Link
            href={`/dashboard/${orgId}/events/new`}
            className="btn-primary text-[14px] px-4.5 py-2.5 rounded-[11px]"
          >
            + Create event
          </Link>
        )}
      </div>

      {/* Filter Chips - Client Component manages its own state */}
      <EventFilters defaultTab="upcoming" />

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {upcoming.length === 0 ? (
          <p className="col-span-2 text-hive-text-tertiary py-12 text-center">
            No upcoming events yet.
          </p>
        ) : (
          upcoming.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              statusInfo={getStatusInfo(event)}
              progress={getProgressPercent(event)}
              categoryColor={getCategoryColor(event.category)}
              orgId={orgId}
            />
          ))
        )}
      </div>

      {past.length > 0 && (
        <>
          <h2 className="text-body-xs font-bold text-hive-text-tertiary uppercase tracking-wider mb-2">
            Past
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {past.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                statusInfo={getStatusInfo(event)}
                progress={getProgressPercent(event)}
                categoryColor={getCategoryColor(event.category)}
                orgId={orgId}
                isPast
              />
            ))}
          </div>
        </>
      )}

      {upcoming.length === 0 && past.length === 0 && (
        <p className="text-hive-text-tertiary py-12 text-center">
          No events here yet.
        </p>
      )}
    </div>
  );
}

// Event Card Component
interface EventCardProps {
  event: {
    id: string;
    title: string;
    category: string | null;
    startsAt: Date;
    location: string | null;
    capacity: number | null;
    _count: { rsvps: number };
  };
  statusInfo: {
    label: string;
    color: string;
    bg: string;
    border: string;
  };
  progress: number;
  categoryColor: string;
  orgId: string;
  isPast?: boolean;
}

function EventCard({
  event,
  statusInfo,
  progress,
  categoryColor,
  orgId,
  isPast = false,
}: EventCardProps) {
  return (
    <Link
      href={`/dashboard/${orgId}/events/${event.id}`}
      className="block card-lg p-5 flex flex-col gap-2.5 transition-colors hover:bg-hive-bg-row-hover"
    >
      {/* Top row: category + status */}
      <div className="flex items-center justify-between">
        <span
          className="text-body-xs font-extrabold uppercase tracking-wider"
          style={{ color: categoryColor }}
        >
          {event.category || "Event"}
        </span>
        <span
          className={`pill pill-sm ${statusInfo.color} ${statusInfo.bg} ${statusInfo.border}`}
        >
          {statusInfo.label}
        </span>
      </div>

      {/* Title */}
      <h3 className="text-card-title-lg mt-0.5">{event.title}</h3>

      {/* Date & Location */}
      <p className="text-body-sm text-hive-text-secondary">
        {formatDateLabel(event.startsAt)} · {formatTime(event.startsAt)}
        {event.location ? ` · ${event.location}` : ""}
      </p>

      {/* Capacity Progress Bar */}
      {event.capacity && (
        <div className="mt-1">
          <div className="flex justify-between text-body-xs text-hive-text-tertiary mb-1">
            <span>{event._count.rsvps} / {event.capacity} spots</span>
            <span>{progress}%</span>
          </div>
          <div className="h-[6px] bg-hive-border-divider rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${progress}%`, background: "linear-gradient(90deg, #F5B23D, #E9950C)" }}
            />
          </div>
        </div>
      )}
    </Link>
  );
}
