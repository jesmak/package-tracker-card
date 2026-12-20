import { beforeEach, describe, expect, it, vi } from "vitest";

import { browserLanguage, translate } from "../src/localize/localize";
import "../src/package-tracker-card";
import type { PackageTrackerCard } from "../src/package-tracker-card";
import type { HomeAssistant } from "../src/hass";
import type { PackageTrackerCardConfig, Shipment } from "../src/types";

const POSTI = "sensor.posti_omaposti";
const MATKAHUOLTO = "sensor.matkahuolto";

// A package shaped like the ones posti_tracking writes, with made-up details.
const WAITING: Shipment = {
    shipment_number: "JJFI0001",
    shipment_date: "2026-09-16T08:00:00Z",
    status: 1,
    raw_status: "WAITING",
    origin: "Example Shop",
    origin_city: "HELSINKI",
    destination: "Postin automaatti",
    destination_city: "TAMPERE",
    latest_event: "Olemme saaneet lähettäjältä tiedon tulevasta lähetyksestä",
    latest_event_city: null,
    latest_event_country: "FI",
    latest_event_date: "2026-09-16T08:00:00Z",
    source: "Posti",
    tracking_url: "https://carrier.example.com/track/JJFI0001",
};

function hass(packages: Record<string, Shipment[]> = { [POSTI]: [WAITING], [MATKAHUOLTO]: [] }): HomeAssistant {
    return {
        locale: { language: "fi" },
        states: Object.fromEntries(
            Object.entries(packages).map(([id, list]) => [
                id,
                {
                    entity_id: id,
                    state: "2026-09-16T08:00:00+00:00",
                    last_changed: "2026-09-16",
                    attributes: { packages: list },
                },
            ]),
        ),
    };
}

async function card(state: HomeAssistant, config: Partial<PackageTrackerCardConfig> = {}, layout?: string): Promise<PackageTrackerCard> {
    const element = document.createElement("package-tracker-card") as PackageTrackerCard;
    element.layout = layout;
    element.setConfig({
        type: "custom:package-tracker-card",
        entity: [POSTI, MATKAHUOLTO],
        ...config,
    } as never);
    element.hass = state;
    document.body.append(element);
    await element.updateComplete;
    return element;
}

function shadow(element: PackageTrackerCard): ShadowRoot {
    const root = element.shadowRoot;
    if (!root) {
        throw new Error("the card rendered nothing");
    }
    return root;
}

beforeEach(() => {
    document.body.innerHTML = "";
});

describe("the card's size", () => {
    it("follows its size again after a move that also hands it a new hass", async () => {
        const observed: Element[] = [];
        vi.stubGlobal(
            "ResizeObserver",
            class {
                observe = (element: Element) => observed.push(element);
                unobserve = () => undefined;
                disconnect = () => observed.splice(0);
            },
        );
        const element = await card(hass());
        const shown = element.shadowRoot!.querySelector("ha-card");
        expect(observed).toContain(shown);
        element.remove();
        expect(observed).toHaveLength(0);
        document.body.append(element);
        element.hass = { ...element.hass! };
        await element.updateComplete;
        expect(observed).toContain(shown);
        vi.unstubAllGlobals();
    });

    it("leaves its rows to its content in a sections view unless it has rows of its own", async () => {
        const element = await card(hass());
        expect(element.getGridOptions()).toEqual({ columns: 12, min_columns: 9, max_columns: 12, min_rows: 3 });
        const taller = await card(hass(), { rows: 7 });
        expect(taller.getGridOptions()).toMatchObject({ rows: 7, min_rows: 3 });
    });

    it.each([
        ["follows its content outside a sections view, its list six rows at most", undefined, {}, "--pt-list: 384px", "follows"],
        ["follows its content with the list's rows from its config", undefined, { list_rows: 2 }, "--pt-list: 128px", "follows"],
        ["is held to its own rows in pixels outside a sections view", undefined, { rows: 7 }, "height: 440px", "held"],
        ["is held to its own height in pixels", undefined, { height: 240 }, "height: 240px", "held"],
        ["follows its content in a sections view", "grid", {}, "--pt-list: 384px", "follows"],
        ["follows its content in a cell set to follow its card", "grid", { grid_options: { rows: "auto" } }, "--pt-list: 384px", "follows"],
        ["fills its cell on rows set in the layout tab", "grid", { grid_options: { rows: 8 } }, "height: 100%", "held"],
        ["fills its cell on rows set in the layout tab's older form", "grid", { layout_options: { grid_rows: 8 } }, "height: 100%", "held"],
    ])("%s", async (_name, layout, extra, style, mode) => {
        const element = await card(hass(), extra as Partial<PackageTrackerCardConfig>, layout);
        const box = shadow(element).querySelector("ha-card")!;
        expect(box.getAttribute("style")).toBe(style);
        expect(box.classList.contains(mode)).toBe(true);
    });

    it("sets no height of its own outside a sections view, where there are no rows to end on", async () => {
        const element = await card(hass(), {}, "");
        element["fillRows"]();
        expect((shadow(element).querySelector("ha-card") as HTMLElement).style.minHeight).toBe("");
    });

    it("counts its list full in a masonry view, or the height it is held to", async () => {
        expect((await card(hass())).getCardSize()).toBe(12);
        expect((await card(hass(), { rows: 4 })).getCardSize()).toBe(5);
    });

    it("keeps its texts to one line only while held, so wrap_text has no say then", async () => {
        const follows = shadow(await card(hass(), { wrap_text: true }));
        expect(follows.querySelector("ha-card")?.classList.contains("wrap")).toBe(true);
        const held = shadow(await card(hass(), { wrap_text: true, rows: 4 }));
        expect(held.querySelector("ha-card")?.classList.contains("wrap")).toBe(false);
    });

    it("fades its list's edges, and hides the scrollbar only with hide_scrollbar", async () => {
        const shown = shadow(await card(hass())).querySelector(".list");
        expect([shown?.classList.contains("fades"), shown?.classList.contains("scroll-hidden")]).toEqual([true, false]);
        const hidden = shadow(await card(hass(), { hide_scrollbar: true })).querySelector(".list");
        expect([hidden?.classList.contains("fades"), hidden?.classList.contains("scroll-hidden")]).toEqual([true, true]);
    });

    it("refuses the removed options by name, rows, height and list_rows out of range, and options of the wrong type", () => {
        const element = document.createElement("package-tracker-card") as PackageTrackerCard;
        const config = (extra: Record<string, unknown>) =>
            ({ type: "custom:package-tracker-card", entity: POSTI, ...extra }) as PackageTrackerCardConfig;
        expect(() => element.setConfig(config({ height_mode: "max", max_height: 300 }))).toThrow(/in use, height_mode, max_height\./);
        expect(() => element.setConfig(config({ row_step: "half" }))).toThrow(/in use, row_step\./);
        expect(() => element.setConfig(config({ scroll_indicator: "fade" }))).toThrow(/in use, scroll_indicator\./);
        expect(() => element.setConfig(config({ height: 180 }))).toThrow(
            translate(browserLanguage(), "common.invalid_height").replace("{min}", "184"),
        );
        expect(() => element.setConfig(config({ height: 240 }))).not.toThrow();
        for (const value of [0, 1.5, "2"]) {
            expect(() => element.setConfig(config({ list_rows: value }))).toThrow(translate(browserLanguage(), "common.invalid_list_rows"));
        }
        expect(() => element.setConfig(config({ list_rows: 1 }))).not.toThrow();
        const error = translate(browserLanguage(), "common.invalid_rows").replace("{min}", "3");
        for (const value of [2, 3.5, "4", 0]) {
            expect(() => element.setConfig(config({ rows: value }))).toThrow(error);
        }
        // Left empty in YAML, it is unset.
        expect(() => element.setConfig(config({ rows: null }))).not.toThrow();
        expect(() => element.setConfig(config({ rows: 3 }))).not.toThrow();
        for (const extra of [{ hide_scrollbar: "true" }, { title: 5 }, { icon: 5 }, { icon_mode: "own" }, { icon_color: "no" }]) {
            expect(() => element.setConfig(config(extra))).toThrow(translate(browserLanguage(), "common.invalid_configuration"));
        }
    });
});

describe("the list of packages", () => {
    it("shows a package with its number, status and places", async () => {
        const root = shadow(await card(hass()));
        expect(root.querySelectorAll(".pkg")).toHaveLength(1);
        expect(root.querySelector(".number")?.textContent).toContain("JJFI0001");
        expect(root.textContent).toContain("Odottaa");
        expect(root.textContent).toContain("Example Shop");
        expect(root.textContent).toContain("Postin automaatti");
    });

    it("gathers the packages of every sensor it was given", async () => {
        const other: Shipment = { ...WAITING, shipment_number: "MH-2", status: 3 };
        const root = shadow(await card(hass({ [POSTI]: [WAITING], [MATKAHUOLTO]: [other] })));
        expect(root.querySelectorAll(".pkg")).toHaveLength(2);
    });

    it("lists at most as many as max_events asks for", async () => {
        const packages = [1, 2, 3, 4].map((n) => ({ ...WAITING, shipment_number: `P${n}` }));
        const root = shadow(await card(hass({ [POSTI]: packages }), { max_events: 2 }));
        expect(root.querySelectorAll(".pkg")).toHaveLength(2);
    });

    it("lists only the statuses asked for, before counting them against max_events", async () => {
        const packages = [
            { ...WAITING, shipment_number: "P1", status: 5 },
            { ...WAITING, shipment_number: "P2", status: 3 },
            { ...WAITING, shipment_number: "P3", status: 5 },
            { ...WAITING, shipment_number: "P4", status: 5 },
        ];
        const root = shadow(await card(hass({ [POSTI]: packages }), { statuses: [5], max_events: 2 }));
        const numbers = [...root.querySelectorAll(".number")].map((number) => number.textContent);
        expect(numbers).toHaveLength(2);
        expect(numbers).not.toContain("P2");
    });

    it.each([
        ["statuses", { statuses: null }],
        ["tracking_link", { tracking_link: null }],
    ])("takes an empty %s as the default", async (_what, config) => {
        const root = shadow(await card(hass(), config as never));
        expect(root.querySelectorAll(".pkg.clickable")).toHaveLength(1);
    });

    it("lists every status when the list of them is empty", async () => {
        const root = shadow(await card(hass(), { statuses: [] }));
        expect(root.querySelectorAll(".pkg")).toHaveLength(1);
    });

    it("lists nothing, and counts nothing on its way, when no package has the statuses asked for", async () => {
        const root = shadow(await card(hass(), { statuses: [5] }));
        expect(root.querySelector(".list")).toBeNull();
        expect([...root.querySelectorAll(".counts .pill")].map((pill) => pill.textContent?.trim())).toEqual(["0", "0"]);
    });

    it("leaves out a line the configuration hides", async () => {
        const root = shadow(await card(hass(), { show_destination: false }));
        expect(root.textContent).not.toContain("Postin automaatti");
        expect(root.textContent).toContain("Example Shop");
    });

    it("gives every line that may be cut short its whole text as a tooltip", async () => {
        const root = shadow(await card(hass()));
        const lines = [...root.querySelectorAll(".pkg .text")];
        expect(lines.length).toBeGreaterThan(0);
        for (const line of lines) {
            expect(line.getAttribute("title")).toBe(line.textContent);
        }
    });

    it("leaves out a line the package has nothing for", async () => {
        // On its way, so the place of its latest event is a line it would have, but it has no place for it.
        const root = shadow(await card(hass({ [POSTI]: [{ ...WAITING, status: 3, latest_event_city: null }] })));
        expect(root.querySelector('ha-icon[icon="mdi:map-marker"]')).toBeNull();
        expect(root.textContent).not.toContain("null");
        expect(root.textContent).not.toContain("undefined");
        const withPlace = shadow(await card(hass({ [POSTI]: [{ ...WAITING, status: 3, latest_event_city: "Lappeenranta" }] })));
        expect(withPlace.querySelector('ha-icon[icon="mdi:map-marker"]')).not.toBeNull();
    });
});

describe("the title", () => {
    it("is Paketit unless one is given", async () => {
        expect(shadow(await card(hass())).querySelector(".look-title")?.textContent).toBe("Paketit");
        expect(shadow(await card(hass(), { title: "Lähetykset" })).querySelector(".look-title")?.textContent).toBe("Lähetykset");
    });

    it("is taken from name, as older versions documented it, unless a title is given too", async () => {
        const old = shadow(await card(hass(), { name: "Paketit" }));
        expect(old.querySelector(".look-title")?.textContent).toContain("Paketit");
        const both = shadow(await card(hass(), { name: "Paketit", title: "Lähetykset" }));
        expect(both.querySelector(".look-title")?.textContent).toContain("Lähetykset");
    });
});

describe("when there is nothing to track", () => {
    it("says so with its counts, and shows its sensors instead of a list", async () => {
        const root = shadow(await card(hass({ [POSTI]: [], [MATKAHUOLTO]: [] })));
        expect(root.querySelector(".list")).toBeNull();
        expect([...root.querySelectorAll(".counts .pill")].map((pill) => pill.textContent?.trim())).toEqual(["0", "0"]);
        expect(root.querySelectorAll(".sensors .sensor")).toHaveLength(2);
    });

    it.each(["full", "compact"])("says in %s that nothing is on its way, and not while it lists packages", async (layout) => {
        const empty = shadow(await card(hass({ [POSTI]: [], [MATKAHUOLTO]: [] }), { layout } as never));
        expect(empty.querySelector(".nothing .headline-what")?.textContent?.trim()).toBe("ei paketteja matkalla");
        // The pills under it say when the sensors checked, so it doesn't.
        expect(empty.querySelector(".nothing .headline-sub")).toBeNull();
        const listing = shadow(await card(hass(), { layout } as never));
        expect(listing.querySelector(".nothing")).toBeNull();
    });

    it("says when the sensors checked under it when their pills are hidden", async () => {
        const state = hass({ [POSTI]: [], [MATKAHUOLTO]: [] });
        state.states[POSTI]!.attributes.last_checked = new Date().toISOString();
        const root = shadow(await card(state, { show_sensors: false }));
        expect(root.querySelector(".sensors")).toBeNull();
        expect(root.querySelector(".nothing .headline-sub")?.textContent?.trim()).toBe("Tarkistettu juuri nyt");
    });

    const NOW = Date.parse("2026-09-16T09:00:00Z");

    function sensor(id: string, state: string, attributes: Record<string, unknown>): HomeAssistant["states"][string] {
        return { entity_id: id, state, last_changed: "2026-09-16", attributes: { packages: [], ...attributes } };
    }

    it.each([
        [
            "when it last read its packages",
            sensor(POSTI, "2026-09-10T08:00:00+00:00", { friendly_name: "Posti", last_checked: "2026-09-16T08:55:00Z" }),
            "Posti · tarkistettu 5 min sitten",
            false,
        ],
        [
            "how many hours ago it last read them",
            sensor(POSTI, "unknown", { friendly_name: "Posti", last_checked: "2026-09-16T06:00:00Z" }),
            "Posti · tarkistettu 3 t sitten",
            false,
        ],
        [
            "under a minute ago as now",
            sensor(POSTI, "unknown", { friendly_name: "Posti", last_checked: "2026-09-16T08:59:30Z" }),
            "Posti · tarkistettu juuri nyt",
            false,
        ],
        ["its name alone when it doesn't tell the time", sensor(POSTI, "unknown", { friendly_name: "Posti" }), "Posti", false],
        ["its entity ID in words without a name", sensor(POSTI, "unknown", {}), "posti omaposti", false],
        [
            "that it doesn't answer",
            sensor(POSTI, "unavailable", { friendly_name: "Posti", restored: true }),
            "Posti · ei käytettävissä",
            true,
        ],
        [
            "that it doesn't answer, without the time it last had",
            sensor(POSTI, "unavailable", { friendly_name: "Posti", last_checked: "2026-09-16T08:55:00Z" }),
            "Posti · ei käytettävissä",
            true,
        ],
        [
            "its name alone when the time can't be read",
            sensor(POSTI, "unknown", { friendly_name: "Posti", last_checked: "never" }),
            "Posti",
            false,
        ],
    ])("shows each sensor and %s", async (_name, posti, text, down) => {
        vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
        try {
            const states = {
                [MATKAHUOLTO]: sensor(MATKAHUOLTO, "unknown", { friendly_name: "Matkahuolto" }),
                [POSTI]: posti,
            };
            const root = shadow(await card({ locale: { language: "fi" }, states }));
            const chips = [...root.querySelectorAll(".sensor")];
            expect(chips.map((chip) => chip.getAttribute("title"))).toEqual([text, "Matkahuolto"]);
            expect(chips[0].classList.contains("down")).toBe(down);
            expect(chips[0].querySelector("ha-icon")?.getAttribute("icon")).toBe(down ? "mdi:alert-circle-outline" : "mdi:check");
        } finally {
            vi.useRealTimers();
        }
    });

    it("names a sensor as Home Assistant composes its name, when it can", async () => {
        const states = { [POSTI]: sensor(POSTI, "unknown", { friendly_name: "Old name" }) };
        const formatEntityName = vi.fn(() => "Posti matti.meikalainen@example.com");
        const root = shadow(await card({ locale: { language: "fi" }, states, formatEntityName }, { entity: POSTI }));
        expect(root.querySelector(".sensor")?.getAttribute("title")).toBe("Posti matti.meikalainen@example.com");
        expect(formatEntityName).toHaveBeenCalledWith(states[POSTI], [{ type: "device" }, { type: "entity" }]);
    });

    it("names a sensor by its friendly name when Home Assistant composes none", async () => {
        const states = { [POSTI]: sensor(POSTI, "unknown", { friendly_name: "Posti" }) };
        const root = shadow(await card({ locale: { language: "fi" }, states, formatEntityName: () => "" }, { entity: POSTI }));
        expect(root.querySelector(".sensor")?.getAttribute("title")).toBe("Posti");
    });

    function chips(root: ShadowRoot): string[] {
        return [...root.querySelectorAll(".sensor")].map((chip) =>
            [chip.querySelector(".sensor-name")?.textContent, chip.querySelector(".sensor-time")?.textContent].filter(Boolean).join(" "),
        );
    }

    function registry(names: Record<string, { manufacturer?: string; name_by_user?: string }>): Partial<HomeAssistant> {
        return {
            entities: Object.fromEntries(Object.keys(names).map((id) => [id, { device_id: `device-${id}` }])),
            devices: Object.fromEntries(Object.entries(names).map(([id, device]) => [`device-${id}`, device])),
        };
    }

    it("shows each sensor by its carrier and how long since it read its packages", async () => {
        vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
        try {
            const states = {
                [POSTI]: sensor(POSTI, "unknown", { friendly_name: "Posti (matti@example.com)", last_checked: "2026-09-16T08:52:00Z" }),
                [MATKAHUOLTO]: sensor(MATKAHUOLTO, "unavailable", { friendly_name: "Matkahuolto (matti@example.com)" }),
            };
            const extra = registry({ [POSTI]: { manufacturer: "Posti" }, [MATKAHUOLTO]: { manufacturer: "Matkahuolto" } });
            const root = shadow(await card({ locale: { language: "fi" }, states, ...extra }));
            expect(chips(root)).toEqual(["Posti 8 min", "Matkahuolto ei käytettävissä"]);
        } finally {
            vi.useRealTimers();
        }
    });

    it.each<[string, { manufacturer: string; name_by_user?: string }, string[]]>([
        ["when another sensor has the same carrier", { manufacturer: "Posti" }, ["Posti (matti@example.com)", "Posti (maija@example.com)"]],
        ["when the device was renamed", { manufacturer: "Matkahuolto", name_by_user: "Mökin paketit" }, ["Posti", "Maija"]],
    ])("shows a sensor's full name %s", async (_name, other, names) => {
        const states = {
            [POSTI]: sensor(POSTI, "unknown", { friendly_name: "Posti (matti@example.com)" }),
            [MATKAHUOLTO]: sensor(MATKAHUOLTO, "unknown", {
                friendly_name: other.name_by_user ? "Maija" : "Posti (maija@example.com)",
            }),
        };
        const extra = registry({ [POSTI]: { manufacturer: "Posti" }, [MATKAHUOLTO]: other });
        const root = shadow(await card({ locale: { language: "fi" }, states, ...extra }));
        expect(chips(root)).toEqual(names);
    });

    it("keeps the time current between the sensors' updates, and stops once off the page", async () => {
        vi.useFakeTimers({ now: NOW, toFake: ["Date", "setInterval", "clearInterval"] });
        try {
            const states = { [POSTI]: sensor(POSTI, "unknown", { friendly_name: "Posti", last_checked: "2026-09-16T08:59:30Z" }) };
            const element = await card({ locale: { language: "fi" }, states }, { entity: POSTI });
            const line = () => shadow(element).querySelector(".sensor")?.getAttribute("title");
            expect(line()).toBe("Posti · tarkistettu juuri nyt");
            vi.advanceTimersByTime(60_000);
            await element.updateComplete;
            expect(line()).toBe("Posti · tarkistettu 1 min sitten");
            element.remove();
            vi.advanceTimersByTime(120_000);
            await element.updateComplete;
            expect(line()).toBe("Posti · tarkistettu 1 min sitten");
            // Back on the page, such as from another view, the clock runs again.
            document.body.append(element);
            await element.updateComplete;
            expect(line()).toBe("Posti · tarkistettu 3 min sitten");
            vi.advanceTimersByTime(60_000);
            await element.updateComplete;
            expect(line()).toBe("Posti · tarkistettu 4 min sitten");
        } finally {
            vi.useRealTimers();
        }
    });

    it("moves today's time to a date at midnight in the profile's time zone, in the full layout too", async () => {
        vi.useFakeTimers({ now: new Date("2026-09-16T20:58:00Z"), toFake: ["Date", "setInterval", "clearInterval"] });
        try {
            const late = { ...WAITING, latest_event_date: "2026-09-16T20:30:00Z" };
            const state = {
                ...hass({ [POSTI]: [late] }),
                locale: { language: "fi", time_zone: "server" as const },
                config: { time_zone: "Europe/Helsinki" },
            };
            const element = await card(state, { entity: POSTI }, "full");
            const short = () => shadow(element).querySelector(".when .short")?.textContent;
            expect(shadow(element).querySelector(".sensors")).toBeNull();
            expect(short()).toBe("23.30");
            vi.advanceTimersByTime(120_000);
            await element.updateComplete;
            expect(short()).toBe("16.9.");
        } finally {
            vi.useRealTimers();
        }
    });

    it("names the sensors in Home Assistant's language", async () => {
        vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
        try {
            const states = {
                [POSTI]: sensor(POSTI, "unknown", { friendly_name: "Posti", last_checked: "2026-09-16T08:55:00Z" }),
                [MATKAHUOLTO]: sensor(MATKAHUOLTO, "unknown", { friendly_name: "Matkahuolto", last_checked: "2026-09-16T08:59:30Z" }),
            };
            const root = shadow(await card({ locale: { language: "en" }, states }));
            expect(chips(root)).toEqual(["Posti 5 min", "Matkahuolto just now"]);
            expect([...root.querySelectorAll(".sensor")].map((chip) => chip.getAttribute("title"))).toEqual([
                "Posti · checked 5 min. ago",
                "Matkahuolto · checked just now",
            ]);
        } finally {
            vi.useRealTimers();
        }
    });
});

describe("show_sensors", () => {
    it.each([
        ["on by default, names both with nothing to list", undefined, false, ["Posti", "Matkahuolto · ei käytettävissä"]],
        ["on, names both with nothing to list", true, false, ["Posti", "Matkahuolto · ei käytettävissä"]],
        ["off, still names the one that doesn't answer", false, false, ["Matkahuolto · ei käytettävissä"]],
        ["on by default, names only the one down above packages", undefined, true, ["Matkahuolto · ei käytettävissä"]],
        ["on, names only the one down above packages", true, true, ["Matkahuolto · ei käytettävissä"]],
        ["off, names the one down above packages too", false, true, ["Matkahuolto · ei käytettävissä"]],
    ])("%s", async (_name, show, listed, lines) => {
        const state = hass({ [POSTI]: listed ? [WAITING] : [], [MATKAHUOLTO]: [] });
        state.states[POSTI]!.attributes.friendly_name = "Posti";
        state.states[MATKAHUOLTO] = {
            entity_id: MATKAHUOLTO,
            state: "unavailable",
            last_changed: "2026-09-16",
            attributes: { friendly_name: "Matkahuolto" },
        };
        const root = shadow(await card(state, show === undefined ? {} : { show_sensors: show }));
        // The sensors are pills, with their line as the tooltip.
        const named = [...root.querySelectorAll(".sensor")].map((el) => el.getAttribute("title"));
        expect(named).toEqual(lines);
        expect(root.querySelectorAll(".pkg")).toHaveLength(listed ? 1 : 0);
    });
});

describe("a sensor that doesn't answer", () => {
    it("is named above the packages of the others, which are still listed", async () => {
        const state = hass();
        state.states[MATKAHUOLTO] = {
            entity_id: MATKAHUOLTO,
            state: "unavailable",
            last_changed: "2026-09-16",
            attributes: { friendly_name: "Matkahuolto" },
        };
        const root = shadow(await card(state));
        const sensors = root.querySelector(".sensors");
        expect(sensors?.nextElementSibling?.classList.contains("list")).toBe(true);
        expect([...root.querySelectorAll(".sensor")].map((pill) => pill.getAttribute("title"))).toEqual(["Matkahuolto · ei käytettävissä"]);
        expect(root.querySelectorAll(".pkg")).toHaveLength(1);
    });

    it("is not named while every sensor answers", async () => {
        const root = shadow(await card(hass()));
        expect(root.querySelector(".sensor")).toBeNull();
    });
});

describe("when the configuration is wrong", () => {
    it("refuses a configuration without an entity", () => {
        const element = document.createElement("package-tracker-card") as PackageTrackerCard;
        expect(() => element.setConfig({ type: "custom:package-tracker-card" } as never)).toThrow();
        expect(() => element.setConfig({ type: "custom:package-tracker-card", entity: [""] } as never)).toThrow();
    });

    it("shows its picker stub with no tracking sensor as a hint", async () => {
        const state = { ...hass(), states: {} };
        const stub = (customElements.get("package-tracker-card") as unknown as typeof PackageTrackerCard).getStubConfig(state);
        expect(stub).toEqual({ entity: [] });
        const root = shadow(await card(state, stub as Partial<PackageTrackerCardConfig>));
        expect(root.querySelector(".look-middle .look-message-words")?.textContent).toBe(translate("fi", "common.no_entities"));
    });

    it("takes an empty max_events as no limit", async () => {
        const root = shadow(await card(hass(), { max_events: null as never }));
        expect(root.querySelectorAll(".pkg")).toHaveLength(1);
    });

    it.each([0, -1, 2.5])("refuses %s packages at most", (count) => {
        const element = document.createElement("package-tracker-card") as PackageTrackerCard;
        expect(() => element.setConfig({ type: "custom:package-tracker-card", entity: POSTI, max_events: count } as never)).toThrow();
    });

    it.each([
        ["a status that isn't one", { statuses: [8] }],
        ["a status as text", { statuses: ["5"] }],
        ["statuses that aren't a list", { statuses: 5 }],
        ["an unknown tracking link", { tracking_link: "title" }],
        ["an unknown pickup code setting", { pickup_code: "yes" }],
        ["an entity that isn't an ID", { entity: 5 }],
        ["an entity list with something else than IDs in it", { entity: [POSTI, { id: 1 }] }],
    ])("refuses %s", (_what, config) => {
        const element = document.createElement("package-tracker-card") as PackageTrackerCard;
        expect(() => element.setConfig({ type: "custom:package-tracker-card", entity: POSTI, ...config } as never)).toThrow();
    });

    const said = (root: ShadowRoot) => ({
        words: [...root.querySelectorAll(".look-message-words")].map((words) => words.textContent),
        ids: [...root.querySelectorAll(".look-ids div")].map((id) => id.textContent),
    });
    const down = { entity_id: MATKAHUOLTO, state: "unavailable", last_changed: "2026-09-16", attributes: {} };
    const other = { entity_id: POSTI, state: "21.5", last_changed: "2026-09-16", attributes: {} };

    it.each<[string, HomeAssistant["states"], string[], string[]]>([
        ["missing", {}, ["2 pakettianturia ei löydy"], [POSTI, MATKAHUOLTO]],
        ["missing, the rest unavailable", { [MATKAHUOLTO]: down }, ["Pakettianturia ei löydy"], [POSTI]],
        [
            "of the wrong kind, the rest unavailable",
            { [POSTI]: other, [MATKAHUOLTO]: down },
            ["Valittu anturi ei ole pakettianturi"],
            [POSTI],
        ],
        [
            "unavailable",
            { [POSTI]: { ...down, entity_id: POSTI }, [MATKAHUOLTO]: down },
            ["Pakettien tiedot eivät ole juuri nyt saatavilla"],
            [],
        ],
    ])("says why in every layout when every sensor is %s, with only its icon and title over it", async (_why, states, words, ids) => {
        for (const layout of ["full", "overview", "compact", "line"] as const) {
            const root = shadow(await card({ ...hass({}), states }, { layout }));
            expect(said(root), layout).toEqual({ words, ids });
            expect(root.querySelector(".look-middle"), layout).not.toBeNull();
            expect(root.querySelector(".counts, .nothing, .headline, .sensors"), layout).toBeNull();
            expect(root.querySelector(".look-title")?.textContent, layout).toBe(layout === "line" ? undefined : "Paketit");
        }
        const bare = shadow(await card({ ...hass({}), states }, { title: " ", icon_mode: "custom" }));
        expect(bare.querySelector(".look-header")).toBeNull();
    });

    it("tells of the sensors it can't show beside those it can, on a line or as an icon", async () => {
        const config = { entity: [POSTI, "sensor.gone", "sensor.lost"] };
        for (const layout of ["full", "compact"] as const) {
            const root = shadow(await card(hass({ [POSTI]: [WAITING] }), { ...config, layout }));
            expect(said(root), layout).toEqual({ words: ["2 pakettianturia ei löydy"], ids: ["sensor.gone", "sensor.lost"] });
            expect(root.querySelector(".look-middle, .sensor"), layout).toBeNull();
        }
        for (const [layout, icon] of [
            ["overview", ".counts .pill:first-child"],
            ["line", ".look-rest-long ha-icon"],
        ] as const) {
            const root = shadow(await card(hass({ [POSTI]: [WAITING] }), { ...config, layout }));
            expect(root.querySelector(icon)?.getAttribute("title"), layout).toBe("2 pakettianturia ei löydy\nsensor.gone, sensor.lost");
        }
    });

    it("still lists the packages of the sensors that are there", async () => {
        const root = shadow(await card(hass({ [POSTI]: [WAITING] }), { entity: [POSTI, "sensor.gone"] }));
        expect(root.querySelectorAll(".pkg")).toHaveLength(1);
    });
});

describe("how far a package has got", () => {
    const done = (root: ShadowRoot) => root.querySelectorAll(".steps .done").length;

    it("shows its step of six, its status and the time it last moved, in full and short", async () => {
        const root = shadow(await card(hass()));
        expect(root.querySelectorAll(".steps span")).toHaveLength(6);
        expect(done(root)).toBe(1);
        expect(root.querySelector(".steps")?.getAttribute("aria-valuenow")).toBe("1");
        expect(root.querySelector(".status-text")?.textContent?.trim()).toBe("Odottaa");
        expect(root.querySelector(".when .full")?.textContent?.trim()).toMatch(/^16\.9\.2026 \d{1,2}\.\d\d$/);
        expect(root.querySelector(".when .short")?.textContent?.trim()).toBe("16.9.");
    });

    it("takes every step for a delivered or returned package, and none for an exception", async () => {
        for (const [status, steps] of [
            [0, 6],
            [6, 6],
            [7, 0],
        ]) {
            const root = shadow(await card(hass({ [POSTI]: [{ ...WAITING, status }] })));
            expect(done(root)).toBe(steps);
        }
    });

    it("keeps every status of the language in the status's cell, hidden, so the cell is as wide as the longest", async () => {
        const root = shadow(await card(hass()));
        const hidden = [...root.querySelectorAll(".status-cell > [aria-hidden]")].map((text) => text.textContent);
        expect(hidden).toContain("Palautettu lähettäjälle");
        expect(hidden).toHaveLength(8);
    });

    it("is left out when the configuration hides it", async () => {
        const root = shadow(await card(hass(), { show_progress: false, show_latest_event: false }));
        expect(root.querySelector(".progress")).toBeNull();
    });
});

describe("opening a package", () => {
    it("opens the page the integration gives for the package", async () => {
        const opened: string[] = [];
        const openWindow = vi.spyOn(window, "open").mockImplementation((url) => {
            opened.push(String(url));
            return null;
        });
        const other = {
            ...WAITING,
            shipment_number: "70012345678",
            source: "Another Carrier",
            tracking_url: "https://other.example.net/?parcel=70012345678",
        };
        const root = shadow(await card(hass({ [POSTI]: [WAITING], [MATKAHUOLTO]: [other] })));

        const items = [...root.querySelectorAll(".pkg")] as HTMLElement[];
        items.forEach((item) => item.dispatchEvent(new Event("click")));

        expect(opened).toEqual(["https://carrier.example.com/track/JJFI0001", "https://other.example.net/?parcel=70012345678"]);
        openWindow.mockRestore();
    });

    it("opens it with the keyboard as well", async () => {
        const openWindow = vi.spyOn(window, "open").mockImplementation(() => null);
        const root = shadow(await card(hass()));
        root.querySelector(".number")?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
        expect(openWindow).toHaveBeenCalledWith("https://carrier.example.com/track/JJFI0001", "_blank", "noopener");
        openWindow.mockRestore();
    });

    it.each([
        ["no tracking_url", undefined],
        ["an empty one", ""],
        ["a script", "javascript:alert(1)"],
        ["something that is no address", "not a url"],
    ])("stays put for a package with %s", async (_what, url) => {
        const openWindow = vi.spyOn(window, "open").mockImplementation(() => null);
        const root = shadow(await card(hass({ [POSTI]: [{ ...WAITING, tracking_url: url }] })));
        const item = root.querySelector(".pkg") as HTMLElement;

        expect(item.classList.contains("clickable")).toBe(false);
        item.dispatchEvent(new Event("click"));
        expect(openWindow).not.toHaveBeenCalled();
        openWindow.mockRestore();
    });
});

describe("the tracking_link setting", () => {
    it("opens the page from the number only, when asked to", async () => {
        const openWindow = vi.spyOn(window, "open").mockImplementation(() => null);
        const root = shadow(await card(hass(), { tracking_link: "number" }));
        const item = root.querySelector(".pkg") as HTMLElement;

        expect(item.classList.contains("clickable")).toBe(false);
        item.dispatchEvent(new Event("click"));
        expect(openWindow).not.toHaveBeenCalled();

        root.querySelector(".number")?.dispatchEvent(new Event("click", { bubbles: true }));
        expect(openWindow).toHaveBeenCalledTimes(1);
        expect(openWindow).toHaveBeenCalledWith("https://carrier.example.com/track/JJFI0001", "_blank", "noopener");
        openWindow.mockRestore();
    });

    it("opens nothing, and offers no link, when turned off", async () => {
        const openWindow = vi.spyOn(window, "open").mockImplementation(() => null);
        const root = shadow(await card(hass(), { tracking_link: "none" }));
        const number = root.querySelector(".number") as HTMLElement;

        expect(number.getAttribute("role")).toBeNull();
        expect(number.getAttribute("tabindex")).toBeNull();
        root.querySelector(".pkg")?.dispatchEvent(new Event("click"));
        number.dispatchEvent(new Event("click", { bubbles: true }));
        number.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
        expect(openWindow).not.toHaveBeenCalled();
        openWindow.mockRestore();
    });
});

describe("redrawing", () => {
    it("follows a change of language, even when no package moved", async () => {
        const state = hass();
        const element = await card(state);
        element.hass = { ...state, locale: { language: "en" } };
        await element.updateComplete;
        expect(shadow(element).querySelector(".status-text")?.textContent?.trim()).toBe("Waiting");
    });
});

describe("where a package came from", () => {
    it("leaves out the date it was sent when there is no sender to go with it", async () => {
        const anonymous = { ...WAITING, origin: null, origin_city: null };
        const root = shadow(await card(hass({ [POSTI]: [anonymous] })));
        expect(root.querySelector('ha-icon[icon="mdi:arrow-up-bold-box"]')).toBeNull();
    });
});

describe("the destination line", () => {
    const waiting = (extra: Partial<Shipment> = {}): Shipment => ({
        ...WAITING,
        status: 5,
        pickup_deadline: "2026-09-23T20:59:00Z",
        estimated_delivery: "2026-09-17T07:00:00Z",
        pickup_point: { name: "K-Market Keskusta", city: "TAMPERE" },
        ...extra,
    });

    // The package's own line is the last of the secondary rows.
    const line = (root: ShadowRoot | DocumentFragment): Element => {
        const rows = root.querySelectorAll(".line");
        return rows[rows.length - 1];
    };

    it("shows the pickup point and the deadline once a package is waiting", async () => {
        const root = shadow(await card(hass({ [POSTI]: [waiting()] })));
        expect(line(root).textContent).toContain("K-Market Keskusta, TAMPERE");
        expect(line(root).textContent).toContain("Nouda viimeistään 23.9.2026");
        expect(line(root).textContent).not.toContain("Arvio");
    });

    it("shows the estimate while the package is still on its way", async () => {
        const root = shadow(await card(hass({ [POSTI]: [waiting({ status: 3 })] })));
        expect(line(root).textContent).toContain("Arvio 17.9.2026");
        expect(line(root).textContent).not.toContain("Nouda viimeistään");
    });

    it("never shows the estimate once the package is at the pickup point", async () => {
        // Posti gives no deadline, so there is simply no time to show.
        const root = shadow(await card(hass({ [POSTI]: [waiting({ pickup_deadline: null })] })));
        expect(line(root).textContent).toContain("K-Market Keskusta");
        expect(line(root).textContent).not.toContain("17.9.2026");
    });

    it("falls back to the destination when there is no pickup point", async () => {
        const root = shadow(await card(hass({ [POSTI]: [waiting({ pickup_point: null })] })));
        expect(line(root).textContent).toContain("Postin automaatti");
        expect(line(root).textContent).toContain("Nouda viimeistään");
    });

    it("shows the time alone when the place is hidden", async () => {
        const state = hass({ [POSTI]: [waiting()] });
        const root = shadow(await card(state, { show_destination: false }));
        expect(line(root).textContent).not.toContain("K-Market Keskusta");
        expect(line(root).textContent).toContain("Nouda viimeistään");
    });

    it("keeps the place but drops the time for a delivered package, and when it is hidden", async () => {
        const delivered = shadow(await card(hass({ [POSTI]: [waiting({ status: 0 })] })));
        expect(line(delivered).textContent).toContain("K-Market Keskusta");
        expect(line(delivered).textContent).not.toContain("Nouda viimeistään");
        const hidden = shadow(await card(hass({ [POSTI]: [waiting()] }), { show_pickup: false }));
        expect(line(hidden).textContent).toContain("K-Market Keskusta");
        expect(line(hidden).textContent).not.toContain("Nouda viimeistään");
    });
});

describe("the pickup code", () => {
    const withCode: Shipment = {
        ...WAITING,
        status: 5,
        pickup_point: { name: "K-Market Keskusta" },
        pickup_code: "12345678",
    };

    it("is not shown by default", async () => {
        const root = shadow(await card(hass({ [POSTI]: [withCode] })));
        expect(root.querySelector(".code")).toBeNull();
    });

    it("is shown outright when asked for", async () => {
        const root = shadow(await card(hass({ [POSTI]: [withCode] }), { pickup_code: "always" }));
        expect(root.querySelector(".code")?.textContent).toContain("12345678");
    });

    // The row an icon belongs to.
    const rowOf = (root: ShadowRoot | DocumentFragment, icon: string): Element | null =>
        root.querySelector(`ha-icon[icon="${icon}"]`)?.parentElement ?? null;

    it("sits with the message that says the package can be collected", async () => {
        const root = shadow(await card(hass({ [POSTI]: [withCode] }), { pickup_code: "always" }));
        expect(rowOf(root, "mdi:text-box")?.querySelector(".code")).not.toBeNull();
        expect(rowOf(root, "mdi:map-marker-radius")?.querySelector(".code")).toBeNull();
    });

    it("keeps a line of its own when the message is hidden and the destination line has nothing else", async () => {
        const bare = { ...withCode, pickup_point: null, destination: null, destination_city: null };
        const root = shadow(await card(hass({ [POSTI]: [bare] }), { pickup_code: "always", show_latest_event_message: false }));
        expect(root.querySelector(".code")?.textContent).toContain("12345678");
    });

    it("moves to the destination line when that message is hidden", async () => {
        const root = shadow(
            await card(hass({ [POSTI]: [withCode] }), {
                pickup_code: "always",
                show_latest_event_message: false,
            }),
        );
        expect(rowOf(root, "mdi:map-marker-radius")?.querySelector(".code")).not.toBeNull();
    });

    it("is covered until clicked, and covers again when clicked once more", async () => {
        const element = await card(hass({ [POSTI]: [withCode] }), { pickup_code: "toggle" });
        const root = shadow(element);
        const field = () => root.querySelector(".code") as HTMLElement;
        expect(field().textContent).toContain("••••");
        expect(field().textContent).not.toContain("12345678");

        field().dispatchEvent(new Event("click"));
        await element.updateComplete;
        expect(field().textContent).toContain("12345678");

        field().dispatchEvent(new Event("click"));
        await element.updateComplete;
        expect(field().textContent).toContain("••••");
    });

    it("comes after the locker door, which stays covered with it", async () => {
        const atDoor = { ...withCode, pickup_point: { name: "K-Market Keskusta", compartment: "17" } };
        const element = await card(hass({ [POSTI]: [atDoor] }), { pickup_code: "toggle" });
        const root = shadow(element);
        const field = () => root.querySelector(".code") as HTMLElement;
        expect(field().textContent).not.toContain("17");

        field().dispatchEvent(new Event("click"));
        await element.updateComplete;
        expect(field().textContent).toContain("17 · 12345678");
        expect(field().title).toBe("Lokero 17");
    });

    it("is not shown for a package that is finished", async () => {
        for (const status of [0, 6]) {
            const root = shadow(await card(hass({ [POSTI]: [{ ...withCode, status }] }), { pickup_code: "always" }));
            expect(root.querySelector(".code")).toBeNull();
        }
    });

    it.each(["toggle", "always"] as const)("does not open the carrier page when the code is clicked, with %s", async (setting) => {
        const openWindow = vi.spyOn(window, "open").mockImplementation(() => null);
        const element = await card(hass({ [POSTI]: [withCode] }), { pickup_code: setting });
        const code = shadow(element).querySelector(".code") as HTMLElement;

        code.dispatchEvent(new Event("click", { bubbles: true }));
        await element.updateComplete;

        expect(openWindow).not.toHaveBeenCalled();
        openWindow.mockRestore();
    });

    it("is revealed with the keyboard as well, without opening the carrier page", async () => {
        const openWindow = vi.spyOn(window, "open").mockImplementation(() => null);
        const element = await card(hass({ [POSTI]: [withCode] }), { pickup_code: "toggle" });
        const field = () => shadow(element).querySelector(".code") as HTMLElement;

        field().dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
        await element.updateComplete;

        expect(field().textContent).toContain("12345678");
        expect(openWindow).not.toHaveBeenCalled();
        openWindow.mockRestore();
    });
});

describe("the QR code", () => {
    const atCounter: Shipment = {
        ...WAITING,
        status: 5,
        pickup_point: { name: "K-Market Keskusta", city: "TAMPERE" },
        pickup_code: "582917",
        pickup_qr: "582917",
        pickup_deadline: "2026-09-30",
    };

    const button = (root: ShadowRoot) => root.querySelector(".qr-button") as HTMLButtonElement | null;
    const dialog = (root: ShadowRoot) => root.querySelector("dialog.qr") as HTMLDialogElement | null;

    it("has a button with the code, whether the code is shown always or when clicked", async () => {
        for (const setting of ["always", "toggle"] as const) {
            const root = shadow(await card(hass({ [POSTI]: [atCounter] }), { pickup_code: setting }));
            expect(button(root)).not.toBeNull();
        }
    });

    it("has no button when the code is never shown, the package is finished, or there is no QR code", async () => {
        const cases: Array<[Shipment, PackageTrackerCardConfig["pickup_code"]]> = [
            [atCounter, "hidden"],
            [{ ...atCounter, status: 0 }, "always"],
            [{ ...atCounter, pickup_qr: null }, "always"],
        ];
        for (const [item, setting] of cases) {
            const root = shadow(await card(hass({ [POSTI]: [item] }), { pickup_code: setting }));
            expect(button(root)).toBeNull();
        }
    });

    it("opens with the code, the place and the deadline, without opening the carrier page", async () => {
        const openWindow = vi.spyOn(window, "open").mockImplementation(() => null);
        const element = await card(hass({ [POSTI]: [atCounter] }), { pickup_code: "toggle" });
        const root = shadow(element);
        expect(dialog(root)).toBeNull();

        button(root)?.click();
        await element.updateComplete;

        const open = dialog(root);
        expect(open?.querySelector(".qr-title")?.textContent).toBe("JJFI0001");
        expect(open?.querySelector("svg.qr-code path")?.getAttribute("d")).toContain("M4 4h1v1h-1z");
        expect(open?.querySelector(".qr-number")?.textContent).toBe("582917");
        expect(open?.textContent).toContain("K-Market Keskusta, TAMPERE");
        expect(open?.textContent).toContain("Nouda viimeistään");
        expect(openWindow).not.toHaveBeenCalled();
        openWindow.mockRestore();
    });

    it("closes from its button", async () => {
        const element = await card(hass({ [POSTI]: [atCounter] }), { pickup_code: "always" });
        const root = shadow(element);
        button(root)?.click();
        await element.updateComplete;

        (root.querySelector(".qr-close") as HTMLButtonElement).click();
        await element.updateComplete;
        expect(dialog(root)).toBeNull();
    });

    it("lies over the card, and follows it while the page scrolls until it closes", async () => {
        const element = await card(hass({ [POSTI]: [atCounter] }), { pickup_code: "always" });
        const root = shadow(element);
        let top = 100;
        const haCard = root.querySelector("ha-card")!;
        haCard.getBoundingClientRect = () => ({ left: 40, top, width: 400, height: 300, right: 440, bottom: top + 300 }) as DOMRect;
        button(root)?.click();
        await element.updateComplete;
        const open = dialog(root)!;
        expect([open.style.left, open.style.top, open.style.width]).toEqual(["40px", "100px", "400px"]);

        top = 60;
        window.dispatchEvent(new Event("scroll"));
        expect(open.style.top).toBe("60px");

        (root.querySelector(".qr-close") as HTMLButtonElement).click();
        top = 20;
        window.dispatchEvent(new Event("scroll"));
        expect(open.style.top).toBe("60px");
    });

    it("is closed when the card leaves the page, and doesn't come back open", async () => {
        const element = await card(hass({ [POSTI]: [atCounter] }), { pickup_code: "always" });
        const root = shadow(element);
        button(root)?.click();
        await element.updateComplete;
        const open = dialog(root)!;

        element.remove();
        expect(open.open).toBe(false);
        document.body.append(element);
        await element.updateComplete;
        expect(dialog(root)).toBeNull();
    });

    it("leaves the code covered in the list", async () => {
        const element = await card(hass({ [POSTI]: [atCounter] }), { pickup_code: "toggle" });
        const root = shadow(element);
        button(root)?.click();
        await element.updateComplete;
        expect(root.querySelector(".code")?.textContent).toContain("••••");
    });
});

describe("the weight and parcels", () => {
    const heavy: Shipment = { ...WAITING, weight: 2.4, package_count: 2 };

    it("are left out by default", async () => {
        const root = shadow(await card(hass({ [POSTI]: [heavy] })));
        expect(root.textContent).not.toContain("kg");
    });

    it("are shown when asked for", async () => {
        const root = shadow(await card(hass({ [POSTI]: [heavy] }), { show_details: true }));
        const text = root.textContent?.replace(/\s+/g, " ");
        expect(text).toContain("2,4 kg");
        expect(text).toContain("2 kollia");
    });

    it("leave out a single parcel, which says nothing", async () => {
        const one = { ...heavy, package_count: 1 };
        const root = shadow(await card(hass({ [POSTI]: [one] }), { show_details: true }));
        const text = root.textContent?.replace(/\s+/g, " ");
        expect(text).toContain("2,4 kg");
        expect(text).not.toContain("kollia");
    });
});

describe("which way a package goes", () => {
    const SENT: Shipment = { ...WAITING, shipment_number: "JJFI0002", direction: "outgoing", latest_event_date: "2026-09-16T09:00:00Z" };
    const COMING: Shipment = { ...WAITING, shipment_number: "JJFI0003", direction: "incoming", latest_event_date: "2026-09-16T07:00:00Z" };

    function badges(root: ShadowRoot): Record<string, string> {
        return Object.fromEntries(
            [...root.querySelectorAll(".pkg")].map((item) => [
                item.querySelector(".number")?.textContent ?? "",
                item.querySelector(".number")?.classList.contains("sent") ? "sent" : "",
            ]),
        );
    }

    it("colours a sent package's number when the card lists both ways, one without a direction as incoming", async () => {
        const root = shadow(await card(hass({ [POSTI]: [WAITING, SENT] })));
        expect(badges(root)).toEqual({ JJFI0002: "sent", JJFI0001: "" });
        expect(root.querySelectorAll(".source")).toHaveLength(2);
    });

    it("lists only the packages going the chosen way, and colours none of them", async () => {
        const sent = shadow(await card(hass({ [POSTI]: [WAITING, SENT, COMING] }), { direction: "outgoing" }));
        expect(Object.keys(badges(sent))).toEqual(["JJFI0002"]);
        expect(sent.querySelectorAll(".sent")).toHaveLength(0);

        document.body.innerHTML = "";
        const incoming = shadow(await card(hass({ [POSTI]: [WAITING, SENT, COMING] }), { direction: "incoming" }));
        expect(Object.keys(badges(incoming))).toEqual(["JJFI0001", "JJFI0003"]);
        expect(incoming.querySelectorAll(".sent")).toHaveLength(0);
    });

    it("lists at most max_events incoming packages and max_sent_events sent ones", async () => {
        const sent2: Shipment = { ...SENT, shipment_number: "JJFI0004", latest_event_date: "2026-09-16T10:00:00Z" };
        const all = hass({ [POSTI]: [WAITING, COMING, SENT, sent2] });
        const incomingOnly = shadow(await card(all, { max_events: 1 }));
        expect(Object.keys(badges(incomingOnly))).toEqual(["JJFI0004", "JJFI0002", "JJFI0001"]);

        document.body.innerHTML = "";
        const both = shadow(await card(all, { max_events: 1, max_sent_events: 1 }));
        expect(Object.keys(badges(both))).toEqual(["JJFI0004", "JJFI0001"]);
    });

    it("names the recipient of a sent package where the sender would be, and never shows its code", async () => {
        const sentWithCode: Shipment = { ...SENT, status: 5, recipient: "Maija Mallikas", pickup_code: "123456", pickup_qr: "123456" };
        const root = shadow(await card(hass({ [POSTI]: [sentWithCode] }), { pickup_code: "always" }));
        expect(root.textContent).toContain("Maija Mallikas");
        expect(root.textContent).not.toContain("Example Shop");
        expect(root.querySelector(".code")).toBeNull();
        expect(root.querySelector(".qr-button")).toBeNull();
    });

    it.each([0, -1, 2.5])("refuses %s sent packages at most", (count) => {
        const element = document.createElement("package-tracker-card") as PackageTrackerCard;
        expect(() => element.setConfig({ type: "custom:package-tracker-card", entity: POSTI, max_sent_events: count } as never)).toThrow();
    });

    it("takes an empty max_sent_events as no limit", async () => {
        const sent2: Shipment = { ...SENT, shipment_number: "JJFI0004" };
        const root = shadow(await card(hass({ [POSTI]: [SENT, sent2] }), { max_sent_events: null as never }));
        expect(root.querySelectorAll(".pkg")).toHaveLength(2);
    });

    it("leaves the recipient out when the card hides the sender, and when the package doesn't name one", async () => {
        const named: Shipment = { ...SENT, recipient: "Maija Mallikas" };
        const hidden = shadow(await card(hass({ [POSTI]: [named] }), { show_origin: false }));
        expect(hidden.textContent).not.toContain("Maija Mallikas");

        document.body.innerHTML = "";
        // A sent package's origin is the user, so with no recipient the row is left out rather than showing that.
        const unnamed = shadow(await card(hass({ [POSTI]: [SENT] })));
        expect(unnamed.querySelector('ha-icon[icon="mdi:account-arrow-right"]')).toBeNull();
        expect(unnamed.querySelector('ha-icon[icon="mdi:arrow-up-bold-box"]')).toBeNull();
    });

    it("never shows a shelf for a sent package", async () => {
        const onShelf: Shipment = { ...SENT, status: 5, pickup_point: { name: "Example Service Point", compartment: "B12" } };
        const root = shadow(await card(hass({ [POSTI]: [onShelf] }), { pickup_code: "always" }));
        expect(root.querySelector(".shelf")).toBeNull();
    });

    it("refuses a direction it doesn't know", () => {
        const element = document.createElement("package-tracker-card") as PackageTrackerCard;
        expect(() => element.setConfig({ type: "custom:package-tracker-card", entity: POSTI, direction: "sideways" } as never)).toThrow();
    });
});

describe("a counter shelf", () => {
    const onShelf: Shipment = {
        ...WAITING,
        status: 5,
        pickup_point: { name: "Example Service Point", compartment: "B12" },
        pickup_qr: "ITEM-1",
    };

    it("is shown beside the QR code when the package has no code", async () => {
        const root = shadow(await card(hass({ [POSTI]: [onShelf] }), { pickup_code: "toggle" }));
        expect(root.querySelector(".shelf")?.textContent?.trim()).toBe("Hylly B12");
        expect(root.querySelector(".qr-button")).not.toBeNull();
        expect(root.querySelector(".code")).toBeNull();
    });

    it("is shown without a QR code too", async () => {
        const root = shadow(await card(hass({ [POSTI]: [{ ...onShelf, pickup_qr: null }] }), { pickup_code: "always" }));
        expect(root.querySelector(".shelf")?.textContent?.trim()).toBe("Hylly B12");
    });

    it("is not shown when the card hides the pickup details", async () => {
        const root = shadow(await card(hass({ [POSTI]: [onShelf] })));
        expect(root.querySelector(".shelf")).toBeNull();
    });

    it("is no shelf when the package has a code: the compartment is then the locker door, with the code", async () => {
        const locker = { ...onShelf, pickup_code: "123456", pickup_qr: null };
        const root = shadow(await card(hass({ [POSTI]: [locker] }), { pickup_code: "always" }));
        expect(root.querySelector(".shelf")).toBeNull();
        expect(root.querySelector(".code")?.textContent).toContain("B12 · 123456");
    });
});

describe("the header", () => {
    const SENT: Shipment = { ...WAITING, shipment_number: "JJFI0002", direction: "outgoing", recipient: "Matti Meikäläinen" };
    const DELIVERED: Shipment = { ...WAITING, shipment_number: "JJFI0003", status: 0 };
    const counts = (root: ShadowRoot) => [...root.querySelectorAll(".counts .pill")].map((pill) => pill.textContent?.trim());

    it("counts the packages on their way in each direction, never the finished ones", async () => {
        const root = shadow(await card(hass({ [POSTI]: [WAITING, SENT, DELIVERED], [MATKAHUOLTO]: [] })));
        expect(counts(root)).toEqual(["1", "1"]);
        expect(root.querySelector(".counts .pill")?.getAttribute("title")).toBe(`${translate("fi", "common.incoming_moving")} 1`);
    });

    it("counts every package the card would list, past max_events", async () => {
        const second = { ...WAITING, shipment_number: "JJFI0004" };
        const root = shadow(await card(hass({ [POSTI]: [WAITING, second], [MATKAHUOLTO]: [] }), { max_events: 1 }));
        expect(root.querySelectorAll(".pkg")).toHaveLength(1);
        expect(counts(root)).toEqual(["2", "0"]);
    });

    it.each([
        ["incoming", ["1"]],
        ["outgoing", ["1"]],
    ] as const)("counts only the direction listed: %s", async (direction, expected) => {
        const root = shadow(await card(hass({ [POSTI]: [WAITING, SENT], [MATKAHUOLTO]: [] }), { direction }));
        expect(counts(root)).toEqual(expected);
        const icon = root.querySelector(".counts ha-icon")?.getAttribute("icon");
        expect(icon).toBe(direction === "incoming" ? "mdi:arrow-down" : "mdi:arrow-up");
    });

    it("has the icon and the colour of the most pressing thing, the user's own icon or none, in every layout", async () => {
        const state = hass({ [POSTI]: [WAITING, { ...WAITING, shipment_number: "JJFI0003", status: 5 }], [MATKAHUOLTO]: [] });
        for (const layout of ["full", "overview", "compact", "line"] as const) {
            const icon = async (config: Partial<PackageTrackerCardConfig>) => {
                const disc = shadow(await card(state, { layout, ...config })).querySelector(".look-disc");
                return disc && [disc.querySelector("ha-icon")!.getAttribute("icon"), disc.classList.contains("tone-ready")];
            };
            expect(await icon({}), layout).toEqual(["mdi:check-decagram", true]);
            expect(await icon({ icon_color: false }), layout).toEqual(["mdi:check-decagram", false]);
            expect(await icon({ icon: "mdi:package-variant" }), layout).toEqual(["mdi:package-variant", true]);
            expect(await icon({ icon: "mdi:package-variant", icon_mode: "auto" }), layout).toEqual(["mdi:check-decagram", true]);
            expect(await icon({ icon_mode: "custom" }), layout).toBeNull();
        }
    });

    it("takes a title of only spaces as none, and keeps its counts", async () => {
        const root = shadow(await card(hass(), { title: "  " }));
        expect(root.querySelector(".look-title")?.textContent).toBe("");
        expect(counts(root)).toEqual(["1", "0"]);
    });
});

describe("a package's first line", () => {
    const SENT: Shipment = { ...WAITING, shipment_number: "JJFI0002", direction: "outgoing", source: "PostNord" };

    it("has the service's pill, and no arrow, the direction being the number's colour", async () => {
        const root = shadow(await card(hass({ [POSTI]: [WAITING, SENT], [MATKAHUOLTO]: [] })));
        const tops = [...root.querySelectorAll(".pkg .top")];
        expect(root.querySelector('.top ha-icon[icon^="mdi:arrow"]')).toBeNull();
        expect(tops.map((top) => top.querySelector(".source")?.textContent)).toEqual(["Posti", "PostNord"]);
    });

    it.each(["row", "number", "none"] as const)(
        "has the whole number as its tooltip, as it may be cut short, with tracking_link %s",
        async (link) => {
            const root = shadow(await card(hass(), { tracking_link: link }));
            expect(root.querySelector(".number")?.getAttribute("title")).toBe("JJFI0001");
        },
    );

    it("has no pill without a service", async () => {
        const root = shadow(await card(hass({ [POSTI]: [{ ...WAITING, source: null }], [MATKAHUOLTO]: [] }), { direction: "incoming" }));
        expect(root.querySelector(".source")).toBeNull();
    });
});
