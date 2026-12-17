import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { overviewSize } from "../src/layouts";
import "../src/package-tracker-card";
import type { PackageTrackerCard } from "../src/package-tracker-card";
import { formatDay, formatShortDay, headlineOf, nameOf, whenOf } from "../src/packages";
import type { HomeAssistant } from "../src/hass";
import type { PackageTrackerCardConfig, Shipment } from "../src/types";

const POSTI = "sensor.posti_omaposti";
const NOW = new Date(2026, 11, 8, 12, 0).getTime();
const FI = { language: "fi" };

function shipment(values: Partial<Shipment> = {}): Shipment {
    return { shipment_number: "JJFI0001", status: 3, origin: "Example Shop", source: "Posti", ...values };
}

const READY = shipment({ shipment_number: "JJFI0002", status: 5, pickup_deadline: "2026-12-15", pickup_code: "4821" });
const SOONER = shipment({ shipment_number: "JJFI0003", status: 5, origin: "Kirjakauppa", pickup_deadline: "2026-12-10", pickup_qr: "QR" });
const EXCEPTION = shipment({ shipment_number: "JJFI0004", status: 7, latest_event: "Osoitteessa on virhe" });
const TODAY = shipment({ shipment_number: "JJFI0005", status: 4, origin: "Nordic Gadgets" });
const SENT = shipment({ shipment_number: "JJFI0006", status: 2, direction: "outgoing", recipient: "Maija Meikäläinen" });

describe("a day said short", () => {
    it("is yesterday, today or tomorrow in words", () => {
        expect(formatDay("2026-12-07", FI, NOW)).toBe("eilen");
        expect(formatDay("2026-12-08", FI, NOW)).toBe("tänään");
        expect(formatDay("2026-12-09", { language: "en" }, NOW)).toBe("tomorrow");
    });

    it("shortened, is the clock time today, today in words without one, and the date on another day", () => {
        expect(formatShortDay(new Date(2026, 11, 8, 14, 5).toISOString(), FI, NOW)).toBe("14.05");
        expect(formatShortDay("2026-12-08", FI, NOW)).toBe("tänään");
        expect(formatShortDay("2026-12-15", FI, NOW)).toBe("15.12.");
    });

    it("is the weekday and date further off, and nothing for no date", () => {
        expect(formatDay("2026-12-15", FI, NOW)).toBe("ti 15.12.");
        expect(formatDay(null, FI, NOW)).toBe("");
    });
});

describe("a package's moment and name", () => {
    it("is the last day to collect, the estimate on the way, and none once returned", () => {
        expect(whenOf(READY)).toBe("2026-12-15");
        expect(whenOf(shipment({ estimated_delivery: "2026-12-09" }))).toBe("2026-12-09");
        expect(whenOf(shipment({ status: 6, estimated_delivery: "2026-12-09" }))).toBeUndefined();
    });

    it("is who sent it, or who a sent one goes to", () => {
        expect(nameOf(READY)).toBe("Example Shop");
        expect(nameOf(SENT)).toBe("Maija Meikäläinen");
        expect(nameOf({ shipment_number: "JJFI0009", status: 1 })).toBe("JJFI0009");
    });
});

describe("the headline", () => {
    it("counts the packages ready for pickup first, the one whose pickup ends first at the top", () => {
        const headline = headlineOf([TODAY, READY, EXCEPTION, SOONER]);
        expect(headline.kind).toBe("ready");
        expect(headline.count).toBe(2);
        expect(headline.ready.map((item) => item.shipment_number)).toEqual(["JJFI0003", "JJFI0002"]);
    });

    it("leaves a sent package ready for pickup to its recipient", () => {
        expect(headlineOf([{ ...SENT, status: 5 }]).kind).toBe("moving");
    });

    it("goes on to exceptions, then today's deliveries, then whatever is on its way", () => {
        expect(headlineOf([TODAY, EXCEPTION]).kind).toBe("exception");
        expect(headlineOf([TODAY, SENT]).kind).toBe("today");
        expect(headlineOf([SENT]).kind).toBe("moving");
        expect(headlineOf([shipment({ status: 0 })]).kind).toBe("none");
    });
});

describe("overview's rows", () => {
    it("list two or more packages to collect on 24 px rows, the card growing by the rows they need", () => {
        expect(overviewSize(undefined, 1)).toEqual({ rows: 3, pickupRows: 0, barRows: 2, spread: 0 });
        // 24 px left by two rows of 24 in a row of 64 and the headline's 8 px, spread over three gaps.
        expect(overviewSize(undefined, 2)).toEqual({ rows: 4, pickupRows: 2, barRows: 2, spread: 8 });
        expect(overviewSize(undefined, 3)).toEqual({ rows: 4, pickupRows: 3, barRows: 2, spread: 0 });
        expect(overviewSize(undefined, 6)).toEqual({ rows: 6, pickupRows: 6, barRows: 3, spread: 6 });
    });

    it("held, list the packages that fit and give the rest to rows of bars", () => {
        expect(overviewSize(3, 5)).toEqual({ rows: 3, pickupRows: 0, barRows: 2, spread: 0 });
        expect(overviewSize(4, 5)).toEqual({ rows: 4, pickupRows: 3, barRows: 2, spread: 0 });
        expect(overviewSize(5, 2)).toEqual({ rows: 5, pickupRows: 2, barRows: 4, spread: 24 / 5 });
        // 240 px is three rows and 56 px: one more row of bars, and 24 px spread.
        expect(overviewSize(3, 1, 56)).toEqual({ rows: 3, pickupRows: 0, barRows: 3, spread: 6 });
        expect(overviewSize(undefined, 1, 56)).toEqual({ rows: 3, pickupRows: 0, barRows: 2, spread: 0 });
    });

    it("always end on the card's rows", () => {
        for (const held of [undefined, 3, 4, 5, 6, 8]) {
            for (let pickups = 0; pickups < 12; pickups++) {
                const size = overviewSize(held, pickups);
                const headline = size.pickupRows ? 24 : 32;
                const used = 184 - 32 + headline + 24 * size.pickupRows + 32 * (size.barRows - 2) + size.spread * (size.barRows + 1);
                expect(used).toBeCloseTo(64 * size.rows - 8);
            }
        }
    });
});

function hass(packages: Shipment[]): HomeAssistant {
    return {
        locale: { language: "fi" },
        states: { [POSTI]: { entity_id: POSTI, state: "2026-12-08T10:00:00+00:00", last_changed: "2026-12-08", attributes: { packages } } },
    };
}

async function card(packages: Shipment[], config: Partial<PackageTrackerCardConfig>): Promise<PackageTrackerCard> {
    const element = document.createElement("package-tracker-card") as PackageTrackerCard;
    element.setConfig({ type: "custom:package-tracker-card", entity: POSTI, ...config } as never);
    element.hass = hass(packages);
    document.body.append(element);
    await element.updateComplete;
    return element;
}

const all = (element: PackageTrackerCard, selector: string) => [...(element.shadowRoot?.querySelectorAll(selector) ?? [])];

beforeEach(() => {
    document.body.innerHTML = "";
});

afterEach(() => {
    vi.useRealTimers();
});

/** Gives an element the sizes a browser would have laid it out to, as happy-dom lays nothing out. */
function size(element: Element | null | undefined, sizes: { clientWidth?: number; scrollWidth?: number; width?: number }): void {
    if (!element) {
        throw new Error("nothing to size");
    }
    for (const key of ["clientWidth", "scrollWidth"] as const) {
        if (sizes[key] !== undefined) {
            Object.defineProperty(element, key, { configurable: true, get: () => sizes[key] });
        }
    }
    if (sizes.width !== undefined) {
        element.getBoundingClientRect = () => ({ width: sizes.width }) as DOMRect;
    }
}

describe("measuring", () => {
    // The fits are private and run on a frame, so the tests call them as the frame would, with sizes given.
    type Fits = { fitOverview(): void; fitLine(): void };

    it("shortens overview's days when a bar can't keep its name, and lengthens them again when it can", async () => {
        const element = await card([READY, TODAY, shipment({ estimated_delivery: "2026-12-15" })], { layout: "overview" });
        const card_ = () => element.shadowRoot?.querySelector("ha-card");
        for (const day of all(element, ".when-long")) {
            size(day, { width: 60 });
        }
        // 14 px icon, 4 px gap, 64 px name, and the widest day with its gap: 146 px.
        size(element.shadowRoot?.querySelector(".bar-label"), { clientWidth: 145 });
        (element as unknown as Fits).fitOverview();
        await element.updateComplete;
        expect(card_()?.classList.contains("short")).toBe(true);

        size(element.shadowRoot?.querySelector(".bar-label"), { clientWidth: 146 });
        (element as unknown as Fits).fitOverview();
        await element.updateComplete;
        expect(card_()?.classList.contains("short")).toBe(false);
    });

    it("gives line words where they fit, else icons, else nothing, and words again once there is room", async () => {
        const element = await card([EXCEPTION, TODAY, SENT], { layout: "line" });
        const fitAt = async (long: number, short: number) => {
            size(element.shadowRoot?.querySelector(".look-rest-long"), { clientWidth: 100, scrollWidth: long });
            size(element.shadowRoot?.querySelector(".look-rest-short"), { clientWidth: 100, scrollWidth: short });
            (element as unknown as Fits).fitLine();
            await element.updateComplete;
            return element.shadowRoot?.querySelector("ha-card")?.className.match(/look-fit-(\w+)/)?.[1];
        };
        expect(await fitAt(160, 90)).toBe("icons");
        expect(await fitAt(160, 140)).toBe("none");
        expect(await fitAt(90, 60)).toBe("words");
    });
});

describe("the layouts", () => {
    it("refuses a layout it doesn't have", async () => {
        await expect(card([], { layout: "wide" as never })).rejects.toThrow();
    });

    it("overview puts one package to collect in the headline, with its code", async () => {
        const element = await card([READY, TODAY], { layout: "overview", pickup_code: "always" });
        expect(element.shadowRoot?.querySelector(".headline-sub")).not.toBeNull();
        expect(all(element, ".pickup-row")).toHaveLength(0);
        expect(all(element, ".collect")).toHaveLength(1);
    });

    it("overview lists several packages to collect on rows alike under a headline of their count", async () => {
        const element = await card([READY, SOONER, TODAY], { layout: "overview", pickup_code: "always" });
        expect(element.shadowRoot?.querySelector(".headline-count")?.textContent).toBe("2");
        expect(element.shadowRoot?.querySelector(".headline-sub")).toBeNull();
        expect(all(element, ".pickup-row")).toHaveLength(2);
        expect(all(element, ".collect")).toHaveLength(2);
        expect(all(element, ".bar")).toHaveLength(3);
    });

    it("overview has a second headline line for packages on their way only when one has a date", async () => {
        const undated = await card([shipment({ status: 1 })], { layout: "overview" });
        expect(undated.shadowRoot?.querySelector(".headline-what")).not.toBeNull();
        expect(undated.shadowRoot?.querySelector(".headline-sub")).toBeNull();

        const dated = await card([shipment({ status: 1, estimated_delivery: "2026-12-09" })], { layout: "overview" });
        expect(dated.shadowRoot?.querySelector(".headline-sub")).not.toBeNull();
    });

    it("overview leaves the codes out when the card hides them", async () => {
        const element = await card([READY, SOONER], { layout: "overview" });
        expect(all(element, ".collect")).toHaveLength(0);
    });

    it("overview shows the sensors where the bars would be when it has nothing to list", async () => {
        const empty = await card([], { layout: "overview" });
        expect(all(empty, ".sensors .pill")).toHaveLength(1);
        expect(all(empty, ".bars")).toHaveLength(0);
        expect(empty.shadowRoot?.querySelector(".headline-sub")).toBeNull();

        const off = await card([], { layout: "overview", show_sensors: false });
        expect(all(off, ".sensors")).toHaveLength(0);
        expect(all(off, ".bars")).toHaveLength(1);
    });

    it("overview says when its sensors last checked, with nothing on the way and something delivered, and keeps it current", async () => {
        vi.useFakeTimers({ now: NOW, toFake: ["Date", "setInterval", "clearInterval"] });
        const element = document.createElement("package-tracker-card") as PackageTrackerCard;
        element.setConfig({ type: "custom:package-tracker-card", entity: POSTI, layout: "overview" } as never);
        const state = hass([shipment({ status: 0 })]);
        state.states[POSTI]!.attributes.last_checked = new Date(NOW - 8 * 60_000).toISOString();
        element.hass = state;
        document.body.append(element);
        await element.updateComplete;
        expect(element.shadowRoot?.querySelector(".headline-sub")?.textContent).toBe("Tarkistettu 8 min sitten");

        vi.advanceTimersByTime(2 * 60_000);
        await element.updateComplete;
        expect(element.shadowRoot?.querySelector(".headline-sub")?.textContent).toBe("Tarkistettu 10 min sitten");
    });

    it("overview names a sensor that doesn't answer in its header while a package is ready", async () => {
        const element = document.createElement("package-tracker-card") as PackageTrackerCard;
        element.setConfig({ type: "custom:package-tracker-card", entity: [POSTI, "sensor.down"], layout: "overview" } as never);
        const state = hass([shipment({ status: 5, pickup_code: "1234" })]);
        state.states["sensor.down"] = { entity_id: "sensor.down", state: "unavailable", attributes: {} } as never;
        element.hass = state;
        document.body.append(element);
        await element.updateComplete;
        expect(all(element, ".look-header .pill.down")).toHaveLength(1);
        expect(element.shadowRoot?.querySelector(".headline-sub")?.classList.contains("down")).toBe(false);
    });

    it("compact gives a button only to an incoming package with something to collect it with", async () => {
        const element = await card([READY, SOONER, TODAY, { ...SENT, status: 5, pickup_code: "1" }], {
            layout: "compact",
            pickup_code: "toggle",
        });
        expect(all(element, ".row")).toHaveLength(4);
        expect(all(element, ".row .icon-button")).toHaveLength(2);
    });

    it("compact puts what the limits leave out on a last row of its own", async () => {
        const element = await card([READY, SOONER, TODAY], { layout: "compact", max_events: 1 });
        expect(all(element, ".row:not(.more-row)")).toHaveLength(1);
        expect(element.shadowRoot?.querySelector(".more-row")?.textContent?.trim()).toBe("+2 muuta");
    });

    it("compact opens the code of a package without a QR code in the dialog", async () => {
        const element = await card([READY], { layout: "compact", pickup_code: "toggle" });
        (element.shadowRoot?.querySelector(".row .icon-button") as HTMLElement).click();
        await element.updateComplete;
        expect(element.shadowRoot?.querySelector(".qr-number")?.textContent).toBe("4821");
        expect(element.shadowRoot?.querySelector(".qr-code")).toBeNull();
    });

    it("line says the most pressing thing and the rest in short", async () => {
        const element = await card([READY, EXCEPTION, TODAY, SENT], { layout: "line" });
        expect(element.shadowRoot?.querySelector(".line-main")?.textContent).toBe("1 noudettavissa");
        expect(element.shadowRoot?.querySelector(".look-rest-long")?.textContent?.replace(/\s+/g, " ").trim()).toBe(
            "1 poikkeama · 1 matkalla · 1 lähetetty",
        );
    });

    it("line has the most pressing of the rest as icons with counts too, named for a screen reader", async () => {
        const element = await card([EXCEPTION, TODAY, SENT], { layout: "line" });
        expect(all(element, ".look-rest-item").map((item) => [item.getAttribute("aria-label"), item.textContent?.trim()])).toEqual([
            ["1 matkalla", "1"],
        ]);
    });

    it("colours a sent package's name while both directions are listed", async () => {
        const both = await card([READY, SENT], { layout: "compact" });
        expect(all(both, ".row .name").map((name) => name.classList.contains("sent"))).toEqual([false, true]);
        expect(all(both, ".pill.sent")).toHaveLength(1);
        const sent = await card([SENT], { layout: "compact", direction: "outgoing" });
        expect(all(sent, ".sent")).toHaveLength(0);
    });

    it("gives the rows no column for what none of them has", async () => {
        const element = await card([shipment({ status: 6 })], { layout: "compact", direction: "incoming" });
        expect(element.shadowRoot?.querySelector("ha-card")?.getAttribute("style")).toMatch(/--pt-columns: 18px minmax\(0, 1fr\) 58px$/);
        expect(all(element, ".row > *")).toHaveLength(3);
    });

    it("overview fills a height in pixels that ends between rows, and not one the rows already hold", async () => {
        const five = [1, 2, 3, 4, 5].map((n) => shipment({ shipment_number: `JJFI000${n}` }));
        const tall = await card(five, { layout: "overview", height: 240 });
        expect(all(tall, ".bar")).toHaveLength(5);
        expect(all(tall, ".bar.more")).toHaveLength(0);
        const held = await card(five, { layout: "overview", height: 240, rows: 3 });
        expect(all(held, ".bar.more")).toHaveLength(1);
    });

    it("line is always one row", async () => {
        const element = await card([], { layout: "line", grid_options: { rows: 4 } });
        expect(element.getGridOptions()).toMatchObject({ rows: 1, min_rows: 1, max_rows: 1 });
    });
});
