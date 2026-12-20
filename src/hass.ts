/** The little of Home Assistant a card needs, so the unmaintained custom-card-helpers isn't a dependency. */

export interface HassEntity {
    entity_id: string;
    state: string;
    last_changed: string;
    attributes: Record<string, unknown>;
}

/** One part of an entity's name, as `formatEntityName` puts them together. */
export interface NamePart {
    type: "entity" | "device" | "area" | "floor";
}

export interface HomeAssistant {
    states: Record<string, HassEntity | undefined>;
    language?: string;
    /**
     * `time_format` is the user's choice of a 12- or 24-hour clock, or the language's own, or the system's. `time_zone` is
     * "server" for Home Assistant's own time zone, in `config`, and "local" for the browser's.
     */
    locale?: { language?: string; time_format?: "language" | "system" | "12" | "24"; time_zone?: "local" | "server" };
    config?: { time_zone?: string };
    /** Missing in older versions of Home Assistant. */
    formatEntityName?(state: HassEntity, parts: NamePart[]): string;
    entities?: Record<string, { device_id?: string | null } | undefined>;
    devices?: Record<string, { manufacturer?: string | null; name_by_user?: string | null } | undefined>;
}

export interface LovelaceCardConfig {
    type: string;
    [key: string]: unknown;
}
