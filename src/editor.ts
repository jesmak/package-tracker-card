/**
 * The card's visual editor, one column: the layout, the header, the tracking sensors, which packages and how many of them
 * are listed, which lines a package shows, how tall the list grows, and what clicking does. A setting that does nothing
 * with the others, or in the layout chosen, is hidden.
 */
import { LitElement, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { DEFAULT_LIST_ROWS, STATUSES } from "./const";
import { dropdown, helperOf, layoutField, listRowsField, shownField } from "./editor-parts";
import type { HomeAssistant } from "./hass";
import { LAYOUTS } from "./layouts";
import { heightStyle } from "./list-size";
import { browserLanguage, translate } from "./localize/localize";
import { ICON_MODES, iconModeOf } from "./types";
import type { PackageTrackerCardConfig } from "./types";

interface SchemaEntry {
    name: string;
}

const DEFAULTS: Record<string, unknown> = {
    layout: "full",
    icon_mode: ICON_MODES[0],
    icon_color: true,
    show_progress: true,
    show_pickup: true,
    show_details: false,
    show_sensors: true,
    wrap_text: false,
    pickup_code: "hidden",
    tracking_link: "row",
    direction: "all",
    show_latest_event: true,
    show_latest_event_message: true,
    show_latest_event_location: true,
    show_origin: true,
    show_destination: true,
};

/**
 * The configuration with an old `name` read as its title. The editor then shows it in the title field,
 * and the next save writes it there.
 */
export function withTitle(config: PackageTrackerCardConfig): PackageTrackerCardConfig {
    const { name, ...rest } = config;
    return name === undefined || rest.title !== undefined ? { ...rest } : { ...rest, title: name };
}

/** The sensors that carry packages: the tracking integrations write them, whatever they are called. */
export function trackingEntities(hass: HomeAssistant): string[] {
    return Object.keys(hass.states)
        .filter((id) => Array.isArray(hass.states[id]?.attributes?.packages))
        .sort();
}

/**
 * The parts of a package in `full` that can be shown or left out, in the order the card shows them. The configuration
 * keeps a `show_*` switch for each, and the editor ticks them in one list.
 */
export const PARTS = [
    "show_progress",
    "show_latest_event",
    "show_details",
    "show_latest_event_message",
    "show_latest_event_location",
    "show_origin",
    "show_destination",
    "show_pickup",
] as const;

/** The parts the configuration shows, each by its switch or, left out, its default. */
export function shownParts(config: PackageTrackerCardConfig): string[] {
    return PARTS.filter((part) => (DEFAULTS[part] ? config[part] !== false : config[part] === true));
}

/** The switches of the parts ticked and left unticked. */
export function partSwitches(shown: readonly string[]): Record<string, boolean> {
    return Object.fromEntries(PARTS.map((part) => [part, shown.includes(part)]));
}

const toggle = (name: string) => ({ name, selector: { boolean: {} } });

/**
 * Only what the chosen layout reads: `line` its icon and the packages chosen, `overview` its title and codes besides, `compact` its
 * limits and list too, and `full` every line of a package. Options of another layout stay in the YAML, unread.
 */
function schema(hass: HomeAssistant, config: PackageTrackerCardConfig, text: (key: string) => string) {
    const layout = config.layout ?? "full";
    const full = layout === "full";
    const headed = layout !== "line";
    const listed = full || layout === "compact";
    const custom = iconModeOf(config) === "custom";
    const direction = config.direction ?? "all";
    // Held to rows or a height, the card is that tall whatever its list, and keeps its texts to one line.
    const held = heightStyle(config, "grid") !== "";
    const number = (name: string) => ({ name, selector: { number: { min: 1, max: 50, step: 1, mode: "box" } } });
    return [
        layoutField(LAYOUTS, text),
        ...(headed ? [{ name: "title", selector: { text: {} } }] : []),
        dropdown("icon_mode", ICON_MODES, text),
        ...(custom ? [{ name: "icon", selector: { icon: {} } }] : []),
        // Without an icon there is nothing to colour.
        ...(custom && !config.icon ? [] : [toggle("icon_color")]),
        {
            name: "entity",
            required: true,
            selector: { entity: { multiple: true, include_entities: trackingEntities(hass) } },
        },
        dropdown("direction", ["all", "incoming", "outgoing"], text),
        ...(listed && direction !== "outgoing" ? [number("max_events")] : []),
        ...(listed && direction !== "incoming" ? [number("max_sent_events")] : []),
        {
            name: "statuses",
            selector: {
                select: {
                    multiple: true,
                    mode: "list",
                    options: STATUSES.map((status) => ({ value: String(status), label: text(`statuses.${status}`) })),
                },
            },
        },
        ...(full ? [shownField(PARTS, (part) => text(`editor.${part}`))] : []),
        ...(headed ? [dropdown("pickup_code", ["hidden", "always", "toggle"], text)] : []),
        ...(full && !held ? [toggle("wrap_text")] : []),
        ...(headed ? [toggle("show_sensors")] : []),
        ...(listed ? listRowsField(held) : []),
        // Only `full` has a number to open the page from, and `line` opens nothing.
        ...(headed ? [dropdown("tracking_link", full ? ["row", "number", "none"] : ["row", "none"], text)] : []),
    ];
}

@customElement("package-tracker-card-editor")
export class PackageTrackerCardEditor extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: PackageTrackerCardConfig = { type: "custom:package-tracker-card", entity: [] };

    public setConfig(config: PackageTrackerCardConfig): void {
        this.config = withTitle(config);
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) {
            return nothing;
        }
        // One sensor named in YAML is a string; the picker works with a list.
        const entity = typeof this.config.entity === "string" ? [this.config.entity] : this.config.entity;
        // The form's options are text, and with none chosen in the configuration every status is shown.
        const statuses = (this.config.statuses?.length ? this.config.statuses : STATUSES).map(String);
        // Outside `full` a number left in the YAML opens the page from the whole package, which the form says.
        const link = this.config.tracking_link === "number" && (this.config.layout ?? "full") !== "full" ? { tracking_link: "row" } : {};
        return html`
            <ha-form
                .hass=${this.hass}
                .data=${{ ...DEFAULTS, list_rows: DEFAULT_LIST_ROWS, ...this.config, icon_mode: iconModeOf(this.config), entity, statuses, shown: shownParts(this.config), ...link }}
                .schema=${schema(this.hass, this.config, (key) => this.text(key))}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) => this.helper(entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>
        `;
    }

    private valueChanged(event: CustomEvent<{ value: PackageTrackerCardConfig }>): void {
        const { shown, ...value } = event.detail.value as PackageTrackerCardConfig & { shown?: string[] };
        const config: PackageTrackerCardConfig = { ...value, ...(shown ? partSwitches(shown) : {}) };

        // The form shows a `number` left in the YAML as `row` outside `full`, so it is kept for `full` when unchanged there,
        // and back in `full` when the layout is switched to it.
        if (this.config.tracking_link === "number" && config.tracking_link === "row" && (this.config.layout ?? "full") !== "full") {
            config.tracking_link = "number";
        }

        // Every status, or none at all, is the same as showing them all, which needs no setting.
        const chosen = (config.statuses ?? []).map(Number);
        const statuses = STATUSES.filter((status) => chosen.includes(status));
        if (statuses.length === 0 || statuses.length === STATUSES.length) {
            delete config.statuses;
        } else {
            config.statuses = statuses;
        }

        // The card's own icon needs no icon, and an icon kept in the YAML would turn the mode back.
        if (config.icon_mode === ICON_MODES[0]) {
            delete config.icon;
        }
        // An emptied number means "no limit", and an empty title or icon means none at all.
        if (config.list_rows === DEFAULT_LIST_ROWS) {
            delete config.list_rows;
        }
        for (const key of ["max_events", "max_sent_events", "list_rows", "title", "icon"] as const) {
            const value = config[key];
            if (value === undefined || value === null || String(value) === "") {
                delete config[key];
            }
        }
        // The defaults are shown in the form but left out of the configuration, so it stays short.
        for (const [key, value] of Object.entries(DEFAULTS)) {
            if (config[key] === value) {
                delete config[key];
            }
        }

        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
    }

    private text(key: string): string {
        return translate(this.language(), key);
    }

    private helper(name: string): string | undefined {
        return helperOf((key) => this.text(key), name, this.text("common.title"));
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "package-tracker-card-editor": PackageTrackerCardEditor;
    }
}
