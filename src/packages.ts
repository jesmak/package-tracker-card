import { DELIVERED, FINISHED, IN_DELIVERY, READY_FOR_PICKUP, RETURNED, STEPS, UNKNOWN } from "./const";
import type { HassEntity, HomeAssistant } from "./hass";
import type { Direction, Shipment } from "./types";

/** One icon per status, in the order the tracking integrations number them. */
const ICONS = [
    "mdi:checkbox-marked",
    "mdi:file-document",
    "mdi:clock",
    "mdi:truck-delivery",
    "mdi:human-dolly",
    "mdi:check-decagram",
    "mdi:arrow-u-left-top-bold",
    "mdi:help-circle",
];
const UNKNOWN_ICON = "mdi:help-circle";

export function entities(entity: string | string[]): string[] {
    return typeof entity === "string" ? [entity] : entity;
}

/**
 * The packages of every sensor the card was given. Sensors that aren't there are passed over, and so
 * are entries that aren't packages, with a warning, so that one bad entry can't take the others with it.
 * A package that two sensors both list is shown once, as the one that moved last.
 */
export function packagesOf(hass: HomeAssistant, entity: string | string[]): Shipment[] {
    const found = new Map<string, Shipment>();
    let dropped = 0;
    for (const id of entities(entity)) {
        const packages = hass.states[id]?.attributes?.packages;
        if (!Array.isArray(packages)) {
            continue;
        }
        for (const raw of packages) {
            const item = shipmentOf(raw);
            if (!item) {
                dropped++;
                continue;
            }
            const seen = found.get(item.shipment_number);
            if (!seen || moment(item.latest_event_date) > moment(seen.latest_event_date)) {
                found.set(item.shipment_number, item);
            }
        }
    }
    // Once per change, not on every redraw, or one bad entry would fill the console for as long as it stays.
    if (dropped > 0 && dropped !== lastDropped) {
        console.warn(`package-tracker-card: left out ${dropped} entries that are not packages in the format README.md describes`);
    }
    lastDropped = dropped;
    return [...found.values()];
}

let lastDropped = 0;

/** Why a sensor can't be shown: it isn't there, it isn't a package sensor, or it has no data right now. */
export type Reason = "missing" | "wrong" | "unavailable";

function reasonOf(state: HassEntity | undefined): Reason | undefined {
    if (!state) {
        return "missing";
    }
    if (state.state === "unavailable") {
        return "unavailable";
    }
    if (Array.isArray(state.attributes.packages)) {
        return undefined;
    }
    return state.state === "unknown" ? "unavailable" : "wrong";
}

/** The card's sensors that can't be shown for the same reason. */
export interface Trouble {
    reason: Reason;
    ids: string[];
}

/** What is wrong with the card's sensors, one for each reason, the one the user can mend first. */
export function troublesOf(hass: HomeAssistant, entity: string | string[]): Trouble[] {
    const ids = [...new Set(entities(entity))];
    return (["missing", "wrong", "unavailable"] as const)
        .map((reason) => ({ reason, ids: ids.filter((id) => reasonOf(hass.states[id]) === reason) }))
        .filter((trouble) => trouble.ids.length > 0);
}

/** Kept, as making a formatter is slow and every package has several dates on every redraw. */
const formatters = new Map<string, unknown>();

export function formatter<T, O>(Kind: new (language?: string, options?: O) => T, language: string | undefined, options: O): T {
    const key = `${Kind.name} ${language} ${JSON.stringify(options)}`;
    const kept = (formatters.get(key) as T | undefined) ?? new Kind(language, options);
    formatters.set(key, kept);
    return kept;
}

/**
 * A sensor the card was given: its name, a short one for tight spots, whether it answers, and when it last read its
 * packages, if it tells.
 */
export interface Sensor {
    name: string;
    short: string;
    available: boolean;
    checked?: string;
}

/**
 * Every package sensor the card was given, in its order. One that is unavailable doesn't answer.
 * The short name is the carrier its device names as manufacturer, as the full name usually adds the account. It is the
 * full name when the user has renamed the device, or when another of the card's sensors has the same carrier.
 */
export function sensorsOf(hass: HomeAssistant, entity: string | string[]): Sensor[] {
    const shown = entities(entity).filter((id) => [undefined, "unavailable"].includes(reasonOf(hass.states[id])));
    const sensors = shown.map((id) => {
        const state = hass.states[id];
        // The name Home Assistant composes from the device's and the entity's own, where its frontend has that.
        const name =
            (state && hass.formatEntityName?.(state, [{ type: "device" }, { type: "entity" }])) || state?.attributes?.friendly_name;
        const checked = state?.attributes?.last_checked;
        const deviceId = hass.entities?.[id]?.device_id;
        const device = deviceId ? hass.devices?.[deviceId] : undefined;
        const carrier = device && !device.name_by_user ? device.manufacturer : undefined;
        // Home Assistant names an entity without a name by its ID in words too.
        const full = typeof name === "string" && name !== "" ? name : id.slice(id.indexOf(".") + 1).replaceAll("_", " ");
        return {
            name: full,
            short: carrier || full,
            available: !reasonOf(state),
            checked: typeof checked === "string" && !Number.isNaN(Date.parse(checked)) ? checked : undefined,
        };
    });
    return sensors.map((sensor) =>
        sensors.some((other) => other !== sensor && other.short === sensor.short) ? { ...sensor, short: sensor.name } : sensor,
    );
}

/** How long since a time, as short as it can be said ("8 min"), or undefined for under a minute. */
export function since(iso: string, language: string, now: number = Date.now()): string | undefined {
    const minutes = Math.floor((now - Date.parse(iso)) / 60_000);
    if (!(minutes >= 1)) {
        return undefined;
    }
    const format = (value: number, unit: string) =>
        formatter(Intl.NumberFormat, language, { style: "unit", unit, unitDisplay: "short" }).format(value);
    if (minutes < 60) {
        return format(minutes, "minute");
    }
    const hours = Math.floor(minutes / 60);
    return hours < 48 ? format(hours, "hour") : format(Math.floor(hours / 24), "day");
}

/**
 * How long ago a time was, in minutes, hours or days, as short as the language writes it: "5 min. ago", "3 hr. ago".
 * Under a minute, and a time ahead of the clock, is `undefined`, for the caller's own word for now.
 */
export function ago(iso: string, language: string, now: number = Date.now()): string | undefined {
    const minutes = Math.floor((now - Date.parse(iso)) / 60_000);
    if (!(minutes >= 1)) {
        return undefined;
    }
    const format = formatter(Intl.RelativeTimeFormat, language, { numeric: "always", style: "short" });
    if (minutes < 60) {
        return format.format(-minutes, "minute");
    }
    const hours = Math.floor(minutes / 60);
    return hours < 48 ? format.format(-hours, "hour") : format.format(-Math.floor(hours / 24), "day");
}

const TEXTS = [
    "shipment_date",
    "raw_status",
    "direction",
    "origin",
    "recipient",
    "origin_city",
    "destination",
    "destination_city",
    "latest_event",
    "latest_event_city",
    "latest_event_country",
    "latest_event_date",
    "source",
    "tracking_url",
    "estimated_delivery",
    "pickup_deadline",
] as const;
const NUMBERS = ["weight", "package_count"] as const;
const POINT_TEXTS = ["name", "street", "postal_code", "city", "type", "available"] as const;

/**
 * One package from a sensor, keeping only the fields that have the type the format gives them. A code
 * or a door written as a number is taken as text. Without a shipment number or a status it is no package at all.
 */
export function shipmentOf(raw: unknown): Shipment | undefined {
    if (
        !isRecord(raw) ||
        typeof raw.shipment_number !== "string" ||
        raw.shipment_number === "" ||
        raw.status == null ||
        raw.status === ""
    ) {
        return undefined;
    }
    const item: Record<string, unknown> = { shipment_number: raw.shipment_number, status: statusOf(raw.status) };
    for (const key of TEXTS) {
        if (typeof raw[key] === "string") {
            item[key] = raw[key];
        }
    }
    for (const key of NUMBERS) {
        if (typeof raw[key] === "number" && Number.isFinite(raw[key])) {
            item[key] = raw[key];
        }
    }
    item.pickup_code = textOf(raw.pickup_code);
    item.pickup_qr = textOf(raw.pickup_qr);
    if (isRecord(raw.pickup_point)) {
        const point: Record<string, unknown> = { compartment: textOf(raw.pickup_point.compartment) };
        for (const key of POINT_TEXTS) {
            if (typeof raw.pickup_point[key] === "string") {
                point[key] = raw.pickup_point[key];
            }
        }
        item.pickup_point = point;
    }
    return item as unknown as Shipment;
}

/** One of the statuses, also when written as text. Any other status is unknown. */
function statusOf(status: unknown): number {
    const value = typeof status === "string" && status.trim() !== "" ? Number(status) : status;
    return typeof value === "number" && Number.isInteger(value) && value >= DELIVERED && value <= UNKNOWN ? value : UNKNOWN;
}

function textOf(value: unknown): string | undefined {
    if (typeof value === "number" && Number.isFinite(value)) {
        return String(value);
    }
    return typeof value === "string" && value !== "" ? value : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** The packages with one of `statuses`, or all of them when no statuses are given. */
export function withStatuses(packages: Shipment[], statuses: number[] | undefined): Shipment[] {
    return statuses && statuses.length > 0 ? packages.filter((item) => statuses.includes(item.status)) : packages;
}

/** Whether the user sent the package. One whose direction the integration doesn't give is coming to them. */
export function isOutgoing(item: Shipment): boolean {
    return item.direction?.toLowerCase() === "outgoing";
}

/** The packages going the chosen way, or all of them. */
export function withDirection(packages: Shipment[], direction: Direction | undefined): Shipment[] {
    if (!direction || direction === "all") {
        return packages;
    }
    return packages.filter((item) => isOutgoing(item) === (direction === "outgoing"));
}

/**
 * The packages, in the order given, up to a limit of each direction: sent packages up to maxSent, the others up to
 * maxIncoming. No limit means all of them.
 */
export function withinLimits(packages: Shipment[], maxIncoming: number | null | undefined, maxSent: number | null | undefined): Shipment[] {
    let incoming = 0;
    let sent = 0;
    return packages.filter((item) => {
        if (isOutgoing(item)) {
            sent++;
            return maxSent == null || sent <= maxSent;
        }
        incoming++;
        return maxIncoming == null || incoming <= maxIncoming;
    });
}

/** Packages still on their way come first, and the most recently moved of them at the top. */
export function sortPackages(packages: Shipment[]): Shipment[] {
    return [...packages].sort((one, other) => {
        const oneDone = FINISHED.includes(one.status);
        const otherDone = FINISHED.includes(other.status);
        if (oneDone !== otherDone) {
            return oneDone ? 1 : -1;
        }
        return moment(other.latest_event_date) - moment(one.latest_event_date);
    });
}

function moment(date: string | null | undefined): number {
    const parsed = date ? Date.parse(date) : NaN;
    return Number.isNaN(parsed) ? 0 : parsed;
}

export function iconFor(status: number): string {
    return ICONS[status] ?? UNKNOWN_ICON;
}

/**
 * How a date is written: in the viewer's language, with a 12- or 24-hour clock when Home Assistant is set to one, and in
 * the time zone of the user's profile, the browser's when undefined.
 */
export interface DateStyle {
    language: string;
    hour12?: boolean;
    timeZone?: string;
}

type Moment = { at: Date; timed: boolean };

/**
 * A moment from the data. A date without a time is a day rather than a moment, so it is kept as midnight in UTC and
 * written in UTC, which gives that day in every time zone.
 */
function momentOf(date: string | null | undefined): Moment | undefined {
    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
        const [year, month, day] = date.split("-").map(Number);
        const at = new Date(Date.UTC(year, month - 1, day));
        // Date takes 2026-02-30 too, so the day has to come back as it went in.
        return at.getUTCMonth() === month - 1 && at.getUTCDate() === day ? { at, timed: false } : undefined;
    }
    const at = date ? new Date(date) : null;
    return at && !Number.isNaN(at.getTime()) ? { at, timed: true } : undefined;
}

const zoneOf = (moment: Moment, style: DateStyle) => (moment.timed ? style.timeZone : "UTC");

/** The day a moment falls on in a time zone, as days since 1970, for counting days between. */
export function zoneDay(time: number, timeZone?: string): number {
    const options = { timeZone, year: "numeric", month: "2-digit", day: "2-digit" } as const;
    const parts = formatter(Intl.DateTimeFormat, "en-CA", options).formatToParts(time);
    const part = (type: string) => Number(parts.find((p) => p.type === type)?.value);
    return Date.UTC(part("year"), part("month") - 1, part("day")) / 86_400_000;
}

const dayOf = (moment: Moment, style: DateStyle) => zoneDay(moment.at.getTime(), zoneOf(moment, style));

function clock(at: Date, style: DateStyle): string {
    const options = { hour: "numeric", minute: "2-digit", hour12: style.hour12, timeZone: style.timeZone } as const;
    return formatter(Intl.DateTimeFormat, style.language, options).format(at);
}

/**
 * A date and time in the viewer's language, its day in the language's own order and its time by their clock: 8.12.2026
 * 9.14 in Finnish, 12/8/2026 9:14 AM in English. The two are joined by a space, without the language's own words between
 * them. A date without a time is the day alone.
 */
export function formatDateTime(date: string | null | undefined, style: DateStyle): string {
    const moment = momentOf(date);
    if (!moment) {
        return "";
    }
    const options = { day: "numeric", month: "numeric", year: "numeric", timeZone: zoneOf(moment, style) } as const;
    const day = formatter(Intl.DateTimeFormat, style.language, options).format(moment.at);
    return moment.timed ? `${day} ${clock(moment.at, style)}` : day;
}

/** How many of its six steps a package has taken. */
export function stepsOf(status: number): number {
    return STEPS[status] ?? STEPS[UNKNOWN];
}

/**
 * A moment shortened for a narrow card: the time alone on the day it is, else the day and month in the language's own
 * order, without the year.
 */
export function formatShort(date: string | null | undefined, style: DateStyle, now: number = Date.now()): string {
    const moment = momentOf(date);
    if (!moment) {
        return "";
    }
    if (moment.timed && dayOf(moment, style) === zoneDay(now, style.timeZone)) {
        return clock(moment.at, style);
    }
    const options = { day: "numeric", month: "numeric", timeZone: zoneOf(moment, style) } as const;
    return formatter(Intl.DateTimeFormat, style.language, options).format(moment.at);
}

/**
 * A day shortened for a narrow bar: as `formatShort`, but a day without a time that is today is said in words, as its
 * date would read like any other.
 */
export function formatShortDay(date: string | null | undefined, style: DateStyle, now: number = Date.now()): string {
    const moment = momentOf(date);
    if (moment && !moment.timed && dayOf(moment, style) === zoneDay(now, style.timeZone)) {
        return formatter(Intl.RelativeTimeFormat, style.language, { numeric: "auto" }).format(0, "day");
    }
    return formatShort(date, style, now);
}

/**
 * The carrier's own page for a package, as the integration gives it in `tracking_url`.
 * Only web addresses are opened, so a package can't carry a script or another app's link.
 */
export function trackingUrl(item: Shipment): string | undefined {
    if (typeof item.tracking_url !== "string") {
        return undefined;
    }
    try {
        const url = new URL(item.tracking_url);
        return url.protocol === "https:" || url.protocol === "http:" ? url.href : undefined;
    } catch {
        return undefined;
    }
}

/**
 * The moment a package shows where there is room for one: the last day to collect it while it waits for pickup, when it is
 * expected while it is on its way, and the day it arrived once it is delivered. A returned package and one with an
 * exception have none.
 */
export function whenOf(item: Shipment): string | null | undefined {
    if (item.status === READY_FOR_PICKUP) {
        return item.pickup_deadline;
    }
    if (item.status === DELIVERED) {
        return item.latest_event_date;
    }
    return item.status === RETURNED || item.status === UNKNOWN ? undefined : item.estimated_delivery;
}

/** A day as short as it can be said in the viewer's language: yesterday, today or tomorrow, else its weekday and date. */
export function formatDay(date: string | null | undefined, style: DateStyle, now: number = Date.now()): string {
    const moment = momentOf(date);
    if (!moment) {
        return "";
    }
    const days = dayOf(moment, style) - zoneDay(now, style.timeZone);
    if (Math.abs(days) <= 1) {
        return formatter(Intl.RelativeTimeFormat, style.language, { numeric: "auto" }).format(days, "day");
    }
    const options = { weekday: "short", day: "numeric", month: "numeric", timeZone: zoneOf(moment, style) } as const;
    return formatter(Intl.DateTimeFormat, style.language, options).format(moment.at);
}

/** What names a package where its number would be too long: who sent it, or who a sent one goes to, else its carrier. */
export function nameOf(item: Shipment): string {
    return (isOutgoing(item) ? item.recipient : item.origin) || item.origin_city || item.source || item.shipment_number;
}

export type HeadlineKind = "ready" | "exception" | "today" | "moving" | "none";

/**
 * The most pressing thing about the packages, for the layouts that say it in a few words. Incoming packages ready for
 * pickup come first, as collecting them is the user's to do, a sent one being the recipient's. Then exceptions, then
 * incoming packages being delivered today, then whatever else is on its way.
 */
export interface Headline {
    kind: HeadlineKind;
    /** How many packages the kind counts. */
    count: number;
    /** The incoming packages ready for pickup, the one whose pickup ends first at the top. */
    ready: Shipment[];
    exceptions: Shipment[];
    today: Shipment[];
    /** Everything on its way that is neither ready for pickup to the user nor an exception. */
    moving: Shipment[];
    /** Of those, the one expected first. */
    next?: Shipment;
}

export function headlineOf(packages: Shipment[]): Headline {
    const live = packages.filter((item) => !FINISHED.includes(item.status));
    const deadline = (item: Shipment) => Date.parse(item.pickup_deadline ?? "") || Infinity;
    const ready = live
        .filter((item) => item.status === READY_FOR_PICKUP && !isOutgoing(item))
        .sort((one, other) => deadline(one) - deadline(other));
    const exceptions = live.filter((item) => item.status === UNKNOWN);
    const today = live.filter((item) => item.status === IN_DELIVERY && !isOutgoing(item));
    const moving = live.filter((item) => !ready.includes(item) && !exceptions.includes(item));
    const expected = (item: Shipment) => momentOf(whenOf(item))?.at.getTime() ?? Infinity;
    const next = [...moving].sort((one, other) => expected(one) - expected(other)).find((item) => expected(item) !== Infinity);
    const [kind, count]: [HeadlineKind, number] = ready.length
        ? ["ready", ready.length]
        : exceptions.length
          ? ["exception", exceptions.length]
          : today.length
            ? ["today", today.length]
            : moving.length
              ? ["moving", moving.length]
              : ["none", 0];
    return { kind, count, ready, exceptions, today, moving, next };
}
