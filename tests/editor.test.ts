import { readFileSync } from "node:fs";
import { join } from "node:path";

import { beforeEach, describe, expect, it } from "vitest";

import { PARTS, partSwitches, shownParts, trackingEntities } from "../src/editor";
import type { PackageTrackerCardEditor } from "../src/editor";
import type { HomeAssistant } from "../src/hass";
import type { PackageTrackerCardConfig } from "../src/types";

const hass: HomeAssistant = {
    locale: { language: "fi" },
    states: {
        "sensor.posti_omaposti": {
            entity_id: "sensor.posti_omaposti",
            state: "2026-09-16T08:00:00+00:00",
            last_changed: "2026-09-16",
            attributes: { packages: [] },
        },
        "sensor.matkahuolto_account": {
            entity_id: "sensor.matkahuolto_account",
            state: "2026-09-16T08:00:00+00:00",
            last_changed: "2026-09-16",
            attributes: { packages: [] },
        },
        "sensor.kitchen": {
            entity_id: "sensor.kitchen",
            state: "21",
            last_changed: "2026-09-16",
            attributes: {},
        },
    },
};

async function editor(config: Partial<PackageTrackerCardConfig> = {}): Promise<PackageTrackerCardEditor> {
    const element = document.createElement("package-tracker-card-editor") as PackageTrackerCardEditor;
    element.setConfig({
        type: "custom:package-tracker-card",
        entity: ["sensor.posti_omaposti"],
        ...config,
    } as never);
    element.hass = hass;
    document.body.append(element);
    await element.updateComplete;
    return element;
}

function form(element: PackageTrackerCardEditor): HTMLElement & { schema: Array<Record<string, unknown>>; data: Record<string, unknown> } {
    const found = element.shadowRoot?.querySelector("ha-form");
    if (!found) {
        throw new Error("the editor rendered no form");
    }
    return found as HTMLElement & { schema: Array<Record<string, unknown>>; data: Record<string, unknown> };
}

function changesOf(element: PackageTrackerCardEditor): PackageTrackerCardConfig[] {
    const changes: PackageTrackerCardConfig[] = [];
    element.addEventListener("config-changed", (event) => {
        changes.push((event as CustomEvent<{ config: PackageTrackerCardConfig }>).detail.config);
    });
    return changes;
}

beforeEach(() => {
    document.body.innerHTML = "";
});

describe("the visual editor", () => {
    it("offers the sensors that carry packages, whatever they are called", () => {
        expect(trackingEntities(hass)).toEqual(["sensor.matkahuolto_account", "sensor.posti_omaposti"]);
    });

    it("asks for the layout, a title, the sensors, the sizes and the lines", async () => {
        const schema = form(await editor()).schema;
        const custom = form(await editor({ icon: "mdi:package-variant" })).schema.filter((entry) => entry.name === "icon");
        expect(schema.slice(0, 4).map((entry) => entry.name)).toEqual(["layout", "title", "icon_mode", "icon_color"]);
        // The list of parts stands for their switches.
        const names = [...schema, ...custom].flatMap((entry) => (entry.name === "shown" ? [...PARTS] : [entry.name as string]));
        // The rows, the height and the scrollbar are set in YAML only, for a dashboard fitted by hand.
        expect(names).not.toContain("rows");
        expect(names).not.toContain("height");
        // Every other option in the README's table is in the editor.
        const readme = readFileSync(join(process.cwd(), "README.md"), "utf8");
        const table = readme.slice(readme.indexOf("## Options"), readme.indexOf("\n## ", readme.indexOf("## Options") + 1));
        const options = [...table.matchAll(/^\| `([a-z_]+)`/gm)].map((match) => match[1]);
        const yamlOnly = ["type", "rows", "height", "hide_scrollbar"];
        expect([...new Set(names)].sort()).toEqual(options.filter((option) => !yamlOnly.includes(option)).sort());
    });

    it.each([
        ["no height", {}, true],
        ["rows of its own", { rows: 4 }, false],
        ["a height of its own", { height: 300 }, false],
        ["rows set in the layout tab", { grid_options: { rows: 5 } }, false],
    ])("offers the list's rows and wrapping with %s only when the card isn't held", async (_name, config, offered) => {
        const names = form(await editor(config)).schema.map((entry) => entry.name);
        expect(names.includes("list_rows")).toBe(offered);
        expect(names.includes("wrap_text")).toBe(offered);
    });

    it.each([
        ["all", true, true],
        ["incoming", true, false],
        ["outgoing", false, true],
    ] as const)("offers the limits of the directions listed: %s", async (direction, incoming, sent) => {
        const names = form(await editor({ direction })).schema.map((entry) => entry.name);
        expect(names.includes("max_events")).toBe(incoming);
        expect(names.includes("max_sent_events")).toBe(sent);
    });

    it("marks the dropdowns that can't be empty as required", async () => {
        const schema = form(await editor()).schema;
        for (const name of ["direction", "tracking_link", "pickup_code"]) {
            expect(schema.find((entry) => entry.name === name)?.required).toBe(true);
        }
    });

    it("shows every status chosen when the configuration names none", async () => {
        expect(form(await editor()).data.statuses).toEqual(["1", "2", "3", "4", "5", "0", "6", "7"]);
        expect(form(await editor({ statuses: [5] })).data.statuses).toEqual(["5"]);
    });

    it.each([
        ["some of them, as numbers in the order a package goes", ["0", "5"], [5, 0]],
        ["all of them, as no setting", ["1", "2", "3", "4", "5", "0", "6", "7"], undefined],
        ["none of them, as no setting", [], undefined],
    ])("saves %s", async (_what, chosen, saved) => {
        const element = await editor();
        const changes = changesOf(element);
        form(element).dispatchEvent(
            new CustomEvent("value-changed", {
                detail: { value: { type: "custom:package-tracker-card", entity: ["sensor.posti_omaposti"], statuses: chosen } },
            }),
        );
        expect(changes[0].statuses).toEqual(saved);
        expect("statuses" in changes[0]).toBe(saved !== undefined);
    });

    it("shows an old name in the title field, so the next save writes it as the title", async () => {
        const data = form(await editor({ name: "Paketit" })).data;
        expect(data.title).toBe("Paketit");
        expect(data.name).toBeUndefined();
    });

    it("shows one sensor as a list, the way the picker works", async () => {
        expect(form(await editor({ entity: "sensor.posti_omaposti" })).data.entity).toEqual(["sensor.posti_omaposti"]);
    });

    it.each<[string, Record<string, unknown>, Record<string, unknown>]>([
        ["no heights", {}, {}],
        ["rows set in YAML, kept as they are", { rows: 4 }, { rows: 4 }],
        ["a height set in YAML, kept as it is", { height: 300 }, { height: 300 }],
    ])("keeps the defaults and the empty fields out of the configuration, with %s", async (_name, heights, saved) => {
        const element = await editor();
        const changes = changesOf(element);
        form(element).dispatchEvent(
            new CustomEvent("value-changed", {
                detail: {
                    value: {
                        type: "custom:package-tracker-card",
                        entity: ["sensor.posti_omaposti"],
                        title: "",
                        max_events: "",
                        max_sent_events: null,
                        show_progress: true,
                        show_origin: false,
                        ...heights,
                    },
                },
            }),
        );
        expect(changes[0]).toEqual({
            type: "custom:package-tracker-card",
            entity: ["sensor.posti_omaposti"],
            show_origin: false,
            ...saved,
        });
    });

    it("keeps the pickup defaults out, and a chosen code setting in", async () => {
        const element = await editor();
        const changes = changesOf(element);
        form(element).dispatchEvent(
            new CustomEvent("value-changed", {
                detail: {
                    value: {
                        type: "custom:package-tracker-card",
                        entity: ["sensor.posti_omaposti"],
                        show_pickup: true,
                        show_details: false,
                        pickup_code: "toggle",
                        tracking_link: "row",
                    },
                },
            }),
        );
        expect(changes[0]).toEqual({
            type: "custom:package-tracker-card",
            entity: ["sensor.posti_omaposti"],
            pickup_code: "toggle",
        });
    });

    it("keeps both directions out as the default, and a chosen one in", async () => {
        const element = await editor();
        const changes = changesOf(element);
        for (const direction of ["all", "outgoing"]) {
            form(element).dispatchEvent(
                new CustomEvent("value-changed", {
                    detail: { value: { type: "custom:package-tracker-card", entity: ["sensor.posti_omaposti"], direction } },
                }),
            );
        }
        expect(changes).toEqual([
            { type: "custom:package-tracker-card", entity: ["sensor.posti_omaposti"] },
            { type: "custom:package-tracker-card", entity: ["sensor.posti_omaposti"], direction: "outgoing" },
        ]);
        expect(form(element).schema.map((entry) => entry.name)).toContain("direction");
    });

    it("shows the list's rows in force, keeps the default out and a chosen number in", async () => {
        const element = await editor();
        expect(form(element).data.list_rows).toBe(6);
        const changes = changesOf(element);
        for (const list_rows of [6, 3]) {
            form(element).dispatchEvent(
                new CustomEvent("value-changed", {
                    detail: { value: { type: "custom:package-tracker-card", entity: ["sensor.posti_omaposti"], list_rows } },
                }),
            );
        }
        expect(changes).toEqual([
            { type: "custom:package-tracker-card", entity: ["sensor.posti_omaposti"] },
            { type: "custom:package-tracker-card", entity: ["sensor.posti_omaposti"], list_rows: 3 },
        ]);
    });

    it("shows only what the chosen layout reads", async () => {
        const names = async (layout: string) => form(await editor({ layout: layout as never })).schema.map((entry) => entry.name);
        expect(await names("line")).toEqual(["layout", "icon_mode", "icon_color", "entity", "direction", "statuses"]);
        expect(await names("overview")).toEqual([
            "layout",
            "title",
            "icon_mode",
            "icon_color",
            "entity",
            "direction",
            "statuses",
            "pickup_code",
            "show_sensors",
            "tracking_link",
        ]);
        expect(await names("compact")).toEqual([
            "layout",
            "title",
            "icon_mode",
            "icon_color",
            "entity",
            "direction",
            "max_events",
            "max_sent_events",
            "statuses",
            "pickup_code",
            "show_sensors",
            "list_rows",
            "tracking_link",
        ]);
        expect(await names("full")).toEqual([
            "layout",
            "title",
            "icon_mode",
            "icon_color",
            "entity",
            "direction",
            "max_events",
            "max_sent_events",
            "statuses",
            "shown",
            "pickup_code",
            "wrap_text",
            "show_sensors",
            "list_rows",
            "tracking_link",
        ]);
    });

    it("offers the icon only in the custom mode, and its colour only while there is one", async () => {
        const fields = async (config: Partial<PackageTrackerCardConfig>) =>
            form(await editor(config))
                .schema.map((entry) => entry.name as string)
                .filter((name) => name.startsWith("icon"));
        expect(await fields({})).toEqual(["icon_mode", "icon_color"]);
        expect(await fields({ icon_mode: "custom" })).toEqual(["icon_mode", "icon"]);
        expect(await fields({ icon: "mdi:package-variant" })).toEqual(["icon_mode", "icon", "icon_color"]);
        expect(form(await editor({ icon: "mdi:package-variant" })).data.icon_mode).toBe("custom");

        const element = await editor({ icon: "mdi:package-variant" });
        const changes = changesOf(element);
        const set = (value: object) =>
            form(element).dispatchEvent(new CustomEvent("value-changed", { detail: { value: { ...form(element).data, ...value } } }));
        set({ icon_mode: "auto", icon_color: false });
        set({ icon: "" });
        const rest = { type: "custom:package-tracker-card", entity: ["sensor.posti_omaposti"] };
        expect(changes).toEqual([
            { ...rest, icon_color: false },
            { ...rest, icon_mode: "custom" },
        ]);
    });

    it("offers a link on the shipment number only in the full layout", async () => {
        const options = async (layout: string) => {
            const entry = form(await editor({ layout: layout as never })).schema.find((field) => field.name === "tracking_link");
            return (entry?.selector as { select: { options: Array<{ value: string }> } }).select.options.map((option) => option.value);
        };
        expect(await options("full")).toEqual(["row", "number", "none"]);
        expect(await options("compact")).toEqual(["row", "none"]);
    });

    it("shows a number link outside the full layout as the whole package, and keeps it in the YAML", async () => {
        const element = await editor({ layout: "compact", tracking_link: "number" });
        expect(form(element).data.tracking_link).toBe("row");
        const changes = changesOf(element);
        form(element).dispatchEvent(
            new CustomEvent("value-changed", {
                detail: { value: { ...form(element).data, title: "Paketit" } },
            }),
        );
        expect(changes[0].tracking_link).toBe("number");
        expect(changes[0].layout).toBe("compact");
    });

    it("lets a number link be changed to the whole package in the full layout", async () => {
        const element = await editor({ layout: "full", tracking_link: "number" });
        const changes = changesOf(element);
        form(element).dispatchEvent(
            new CustomEvent("value-changed", { detail: { value: { ...form(element).data, tracking_link: "row" } } }),
        );
        expect(changes[0].tracking_link).toBeUndefined();
    });

    it("brings a number link back when the layout is switched to full", async () => {
        const element = await editor({ layout: "compact", tracking_link: "number" });
        const changes = changesOf(element);
        form(element).dispatchEvent(new CustomEvent("value-changed", { detail: { value: { ...form(element).data, layout: "full" } } }));
        expect(changes[0].tracking_link).toBe("number");
    });

    it("keeps the full layout out as the default", async () => {
        const element = await editor();
        const changes = changesOf(element);
        form(element).dispatchEvent(
            new CustomEvent("value-changed", {
                detail: { value: { type: "custom:package-tracker-card", entity: ["sensor.posti_omaposti"], layout: "full" } },
            }),
        );
        expect(changes[0]).toEqual({ type: "custom:package-tracker-card", entity: ["sensor.posti_omaposti"] });
    });

    it.each<[string, Partial<PackageTrackerCardConfig>, string[]]>([
        [
            "the defaults",
            {},
            [
                "show_progress",
                "show_latest_event",
                "show_latest_event_message",
                "show_latest_event_location",
                "show_origin",
                "show_destination",
                "show_pickup",
            ],
        ],
        [
            "switches of their own",
            { show_progress: false, show_details: true },
            [
                "show_latest_event",
                "show_details",
                "show_latest_event_message",
                "show_latest_event_location",
                "show_origin",
                "show_destination",
                "show_pickup",
            ],
        ],
        [
            "every part hidden",
            {
                show_progress: false,
                show_latest_event: false,
                show_latest_event_message: false,
                show_latest_event_location: false,
                show_origin: false,
                show_destination: false,
                show_pickup: false,
            },
            [],
        ],
    ])("ticks the parts shown with %s, and turns the ticks back into the same switches", (_name, config, ticked) => {
        const full = { type: "custom:package-tracker-card", entity: [], ...config } as PackageTrackerCardConfig;
        expect(shownParts(full)).toEqual(ticked);
        const switches = partSwitches(ticked);
        expect(Object.keys(switches)).toEqual([...PARTS]);
        expect(shownParts({ ...full, ...switches })).toEqual(ticked);
    });

    it("saves the parts ticked as their switches, leaving the defaults out", async () => {
        const element = await editor();
        const changes = changesOf(element);
        form(element).dispatchEvent(
            new CustomEvent("value-changed", {
                detail: {
                    value: {
                        ...form(element).data,
                        shown: [
                            "show_latest_event",
                            "show_details",
                            "show_latest_event_message",
                            "show_latest_event_location",
                            "show_origin",
                            "show_destination",
                            "show_pickup",
                        ],
                    },
                },
            }),
        );
        expect(changes[0]).toEqual({
            type: "custom:package-tracker-card",
            entity: ["sensor.posti_omaposti"],
            show_progress: false,
            show_details: true,
        });
    });

    // The card draws the latest event's message and place whether its status and time are shown or not.
    it("ticks the latest event's message and place apart from its status and time", () => {
        expect(shownParts({ type: "custom:package-tracker-card", entity: [], show_latest_event: false })).toEqual(
            PARTS.filter((part) => part !== "show_latest_event" && part !== "show_details"),
        );
    });
});
