/**
 * The card's visual editor, one column: the tracking sensors, the header, which packages and how many of them are
 * listed, how tall the list grows, what clicking does, and which lines a package shows. A part's own settings come
 * right under it, and a setting that does nothing with the others is hidden.
 */
import { LitElement, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { DEFAULT_LIST_ROWS, STATUSES } from "./const";
import type { HomeAssistant } from "./hass";
import { heightStyle } from "./list-size";
import { browserLanguage, translate } from "./localize/localize";
import type { PackageTrackerCardConfig } from "./types";

interface SchemaEntry {
    name: string;
}

const DEFAULTS: Record<string, unknown> = {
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

function dropdown(name: string, values: string[], text: (key: string) => string): Record<string, unknown> {
    return {
        name,
        required: true,
        selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } },
    };
}

const toggle = (name: string) => ({ name, selector: { boolean: {} } });

function schema(hass: HomeAssistant, config: PackageTrackerCardConfig, text: (key: string) => string) {
    const direction = config.direction ?? "all";
    // Held to rows or a height, the card is that tall whatever its list, and keeps its texts to one line.
    const held = heightStyle(config, "grid") !== "";
    return [
        {
            name: "entity",
            required: true,
            selector: { entity: { multiple: true, include_entities: trackingEntities(hass) } },
        },
        { name: "title", selector: { text: {} } },
        { name: "icon", selector: { icon: {} } },
        dropdown("direction", ["all", "incoming", "outgoing"], text),
        ...(direction === "outgoing" ? [] : [{ name: "max_events", selector: { number: { min: 1, max: 50, step: 1, mode: "box" } } }]),
        ...(direction === "incoming" ? [] : [{ name: "max_sent_events", selector: { number: { min: 1, max: 50, step: 1, mode: "box" } } }]),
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
        ...(held ? [] : [{ name: "list_rows", selector: { number: { min: 1, max: 20, step: 1, mode: "box" } } }]),
        dropdown("tracking_link", ["row", "number", "none"], text),
        toggle("show_progress"),
        toggle("show_latest_event"),
        toggle("show_latest_event_message"),
        toggle("show_latest_event_location"),
        toggle("show_origin"),
        toggle("show_destination"),
        toggle("show_pickup"),
        dropdown("pickup_code", ["hidden", "always", "toggle"], text),
        toggle("show_details"),
        ...(held ? [] : [toggle("wrap_text")]),
        toggle("show_sensors"),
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
        return html`
            <ha-form
                .hass=${this.hass}
                .data=${{ ...DEFAULTS, list_rows: DEFAULT_LIST_ROWS, ...this.config, entity, statuses }}
                .schema=${schema(this.hass, this.config, (key) => this.text(key))}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) => this.helper(entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>
        `;
    }

    private valueChanged(event: CustomEvent<{ value: PackageTrackerCardConfig }>): void {
        const config: PackageTrackerCardConfig = { ...event.detail.value };

        // Every status, or none at all, is the same as showing them all, which needs no setting.
        const chosen = (config.statuses ?? []).map(Number);
        const statuses = STATUSES.filter((status) => chosen.includes(status));
        if (statuses.length === 0 || statuses.length === STATUSES.length) {
            delete config.statuses;
        } else {
            config.statuses = statuses;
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
        const key = `editor.${name}_helper`;
        const helper = translate(this.language(), key);
        return helper === key ? undefined : helper;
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
