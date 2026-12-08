/**
 * A dashboard card that lists the packages on their way to you, or sent by you, from any
 * tracking integration whose sensor lists them in a `packages` attribute in the
 * format README.md documents. Packages still moving are listed first, finished
 * ones last.
 *
 * Each package is one row: where it has got to, as a bar, and the latest thing
 * that happened to it. Clicking it, or only its number, opens the carrier's own page for it.
 */
import { LitElement, css, html, nothing } from "lit";
import type { CSSResultGroup, PropertyValues, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";

import { AT_PICKUP_POINT, CARD_VERSION, DEFAULT_LIST_ROWS, FINISHED, STATUSES, STEP_COUNT } from "./const";
import { trackingEntities, withTitle } from "./editor";
import { ScrollFade, fadeStyles } from "./fade";
import type { HomeAssistant } from "./hass";
import {
    cardSize,
    filledHeights,
    gridRows,
    heightStyle,
    listHeight,
    removedOptions,
    rowsHeight,
    validHeight,
    validListRows,
    validRows,
    wholeRows,
} from "./list-size";
import { lookHeader, lookScroll, markBar } from "./look";
import { browserLanguage, translate } from "./localize/localize";
import {
    ago,
    entities,
    formatDateTime,
    formatShort,
    iconFor,
    isOutgoing,
    missingEntities,
    packagesOf,
    stepsOf,
    type Sensor,
    sensorsOf,
    since,
    sortPackages,
    trackingUrl,
    withDirection,
    withinLimits,
    withStatuses,
} from "./packages";
import type { DateStyle } from "./packages";
import { qrPath } from "./qr";
import type { PackageTrackerCardConfig, PickupPoint, Shipment } from "./types";

console.info(
    `%c  PACKAGE-TRACKER-CARD \n%c  ${CARD_VERSION}    `,
    "color: orange; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray",
);

interface CardRegistration {
    type: string;
    name: string;
    description: string;
    documentationURL?: string;
    preview?: boolean;
}

/**
 * The least rows the card can be held to: its header and the first package's number, bar and two of its lines, at the
 * narrowest its columns give, with the rest scrolling under them.
 */
const MIN_ROWS = 3;

/** Under this width of card its padding is 12 px, as the look's. */
const NARROW_PX = 400;

/** The progress line's steps are segments while they get this much, and dots below it. */
const SEGMENTS_PX = 100;

/** The six dots and the gaps between them, and the gap between the parts of the progress line. */
const DOTS_PX = 56;
const GAP_PX = 8;

/** Room for a measure read in fractions of a pixel, smaller than the 1/64 px a browser lays out in. */
const SLACK_PX = 0.01;

const px = (value: string | undefined) => Number.parseFloat(value ?? "") || 0;

const registry = window as unknown as { customCards?: CardRegistration[] };
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
    type: "package-tracker-card",
    name: translate(browserLanguage(), "common.name"),
    description: translate(browserLanguage(), "common.description"),
    documentationURL: "https://github.com/jesmak/package-tracker-card",
    preview: true,
});

@customElement("package-tracker-card")
export class PackageTrackerCard extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    /** Set by the dashboard: "grid" in a sections view. */
    @property({ attribute: false }) public layout?: string;
    @state() private config?: PackageTrackerCardConfig;
    /** The packages whose pickup code has been revealed by clicking it. */
    @state() private revealed = new Set<string>();
    /** The package whose QR code is open. */
    @state() private qr?: Shipment;
    /** Under 400 px of card, which gives it the look's narrower padding. */
    @state() private narrow = false;

    /**
     * How the progress line fits its width, measured: its steps are dots rather than segments that fill the line, and its
     * time is short.
     */
    @state() private dots = false;

    @state() private shortTime = false;
    private frame?: number;
    private readonly resizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.measureSoon());
    /** Keeps the times of the sensors' checks current between their updates. */
    private clock?: ReturnType<typeof setInterval>;

    constructor() {
        super();
        // Fades the edges of the list where it scrolls, through the card's own lifecycle.
        new ScrollFade(
            this,
            () => this.renderRoot.querySelectorAll<HTMLElement>(".list"),
            () => (this.config?.hide_scrollbar ? "fade" : "both"),
        );
    }

    public static getConfigElement(): HTMLElement {
        return document.createElement("package-tracker-card-editor");
    }

    /** Offers the tracking sensors that are there when the card is added from the picker. */
    public static getStubConfig(hass?: HomeAssistant): Record<string, unknown> {
        return { entity: hass ? trackingEntities(hass) : [] };
    }

    public setConfig(config: PackageTrackerCardConfig): void {
        const entity: unknown = config?.entity;
        // An empty list is the picker's stub when there is no tracking sensor yet, and the card says so.
        const noEntity =
            !entity ||
            (typeof entity !== "string" && !(Array.isArray(entity) && entity.every((id) => typeof id === "string" && id !== "")));
        // An empty `max_events:` in YAML is null, which means no limit, as leaving it out does.
        const badCount = [config?.max_events, config?.max_sent_events].some(
            (limit) => limit != null && !(Number.isInteger(limit) && limit > 0),
        );
        const badStatuses =
            config?.statuses != null && !(Array.isArray(config.statuses) && config.statuses.every((status) => STATUSES.includes(status)));
        const badLink = config?.tracking_link != null && !["row", "number", "none"].includes(config.tracking_link);
        const badDirection = config?.direction != null && !["all", "incoming", "outgoing"].includes(config.direction);
        const badCode = config?.pickup_code != null && !["hidden", "always", "toggle"].includes(config.pickup_code);
        // A quoted "false" would otherwise count as set, and a number as a title or an icon would fail later.
        const badTypes =
            (config?.hide_scrollbar != null && typeof config.hide_scrollbar !== "boolean") ||
            (config?.title != null && typeof config.title !== "string") ||
            (config?.icon != null && typeof config.icon !== "string");
        if (noEntity || badCount || badStatuses || badLink || badDirection || badCode || badTypes) {
            throw new Error(translate(browserLanguage(), "common.invalid_configuration"));
        }
        const removed = removedOptions(config);
        if (removed.length > 0) {
            throw new Error(translate(browserLanguage(), "common.removed_options").replace("{options}", removed.join(", ")));
        }
        if (!validRows(config, MIN_ROWS)) {
            throw new Error(translate(browserLanguage(), "common.invalid_rows").replace("{min}", String(MIN_ROWS)));
        }
        if (!validHeight(config, MIN_ROWS)) {
            throw new Error(translate(browserLanguage(), "common.invalid_height").replace("{min}", String(rowsHeight(MIN_ROWS))));
        }
        if (!validListRows(config)) {
            throw new Error(translate(browserLanguage(), "common.invalid_list_rows"));
        }
        this.config = withTitle(config);
    }

    /** The configuration with the card's own default for the list's greatest height. */
    private sized(): PackageTrackerCardConfig | Record<string, never> {
        return this.config ? { ...this.config, list_rows: this.config.list_rows ?? DEFAULT_LIST_ROWS } : {};
    }

    public getCardSize(): number {
        return cardSize(this.sized());
    }

    /**
     * In a sections view the card takes a whole section by default and is never narrower than three quarters of one. With
     * no rows or height of its own it follows its content, which the layout tab calls automatic.
     */
    public getGridOptions(): Record<string, unknown> {
        const rows = gridRows(this.config ?? {});
        return { columns: 12, min_columns: 9, min_rows: MIN_ROWS, ...(rows === undefined ? {} : { rows }) };
    }

    /** Back on the page, such as from another view, the card is followed and measured again without waiting for its data. */
    public connectedCallback(): void {
        super.connectedCallback();
        if (this.hasUpdated) {
            this.requestUpdate();
        }
        this.clock = setInterval(() => {
            if (this.renderRoot.querySelector(".sensors")) {
                this.requestUpdate();
            }
        }, 60_000);
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        clearInterval(this.clock);
        this.resizes?.disconnect();
        cancelAnimationFrame(this.frame ?? 0);
    }

    /**
     * Measured after every render and every change in the card's size, on the next frame and once however often it is
     * asked. A hidden card measures nothing, and measures again when it is shown, as its size changes.
     */
    private measureSoon(): void {
        cancelAnimationFrame(this.frame ?? 0);
        this.frame = requestAnimationFrame(() => {
            markBar(this, this.renderRoot.querySelector<HTMLElement>(".look-scroll"));
            const width = this.renderRoot.querySelector<HTMLElement>("ha-card")?.offsetWidth ?? 0;
            if (width > 0 && width < NARROW_PX !== this.narrow) {
                this.narrow = !this.narrow;
                return;
            }
            if (this.fitProgress()) {
                return;
            }
            this.alignEnds();
            this.fillRows();
        });
    }

    /**
     * The progress line keeps to one line at any width, its status in a column as wide as the language's longest. While
     * the full time leaves them 100 px, the steps are segments that fill the line. Below that they are dots, and when even
     * the dots don't fit beside the full time, the time is short. Last of all the status is cut short. Says whether that
     * changed, as the card then draws itself again and is measured once more.
     */
    private fitProgress(): boolean {
        const line = this.renderRoot.querySelector<HTMLElement>(".progress");
        let dots = false;
        let shortTime = false;
        if (line?.querySelector(".steps") && line.querySelector(".latest")) {
            const style = getComputedStyle(line);
            const room = line.clientWidth - parseFloat(style.paddingInlineStart) - parseFloat(style.paddingInlineEnd);
            const status = Math.max(...[...line.querySelectorAll<HTMLElement>(".status-cell > *")].map((text) => text.scrollWidth));
            const widest = (form: string) =>
                Math.max(
                    0,
                    ...[...this.renderRoot.querySelectorAll<HTMLElement>(`.when .${form}`)].map(
                        (time) => time.getBoundingClientRect().width,
                    ),
                );
            const full = widest("full");
            const left = room - status - full - 2 * GAP_PX;
            dots = left < SEGMENTS_PX;
            shortTime = left < DOTS_PX;
            // The times are as wide as the widest, which varies with the date, so the steps beside them end together.
            this.style.setProperty("--pt-when", `${Math.ceil(shortTime ? widest("short") : full)}px`);
        }
        if (dots === this.dots && shortTime === this.shortTime) {
            return false;
        }
        this.dots = dots;
        this.shortTime = shortTime;
        return true;
    }

    /**
     * A time against the card's right edge is pulled out by the room its font leaves after its last character, so its last
     * stroke ends at the edge, as on `departures-card`. Every time is pulled as little as the one that needs least, so the
     * times stay as wide as one another and the steps beside them end together.
     */
    private alignEnds(): void {
        const context = document.createElement("canvas").getContext("2d");
        const ends = [...this.renderRoot.querySelectorAll<HTMLElement>(".when")];
        const rooms: number[] = [];
        for (const end of ends) {
            end.style.removeProperty("margin-inline-end");
            const last = end.querySelector(this.shortTime ? ".short" : ".full")?.lastChild;
            const text = last?.textContent?.trimEnd() ?? "";
            if (!context || !(last instanceof Text) || !text) {
                continue;
            }
            const range = document.createRange();
            range.setStart(last, text.length - 1);
            range.setEnd(last, text.length);
            const style = getComputedStyle(end);
            context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
            rooms.push(range.getBoundingClientRect().width - context.measureText(text.slice(-1)).actualBoundingBoxRight);
        }
        const room = Math.min(...rooms);
        if (room > 0 && Number.isFinite(room)) {
            for (const end of ends) {
                end.style.marginInlineEnd = `${-room}px`;
            }
        }
    }

    /**
     * Following its content in a sections view, the card ends on a whole row, so the cards under it stay on the rows. What
     * that leaves over goes to a list that scrolls, and otherwise is under the list. Held, by rows or a height, it is that
     * tall and its list scrolls.
     */
    private fillRows(): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        const list = card?.querySelector<HTMLElement>(":scope > .list");
        if (!card) {
            return;
        }
        if (this.layout !== "grid" || heightStyle(this.config ?? {}, this.layout) !== "") {
            card.style.minHeight = "";
            list?.style.removeProperty("max-height");
            return;
        }
        const box = card.getBoundingClientRect();
        const style = getComputedStyle(card);
        const foot = px(style.paddingBottom) + px(style.borderBottomWidth);
        if (!list) {
            const end = card.lastElementChild?.getBoundingClientRect().bottom ?? box.top;
            card.style.minHeight = `${wholeRows(end - box.top + foot - SLACK_PX)}px`;
            return;
        }
        const listBox = list.getBoundingClientRect();
        // A scroll height is a whole number, so a list that shows all of its content is measured by its box.
        const tall = list.scrollHeight > list.clientHeight ? list.scrollHeight : listBox.height;
        const fill = filledHeights(listBox.top - box.top + foot, tall, listHeight(this.sized()));
        card.style.minHeight = `${fill.card}px`;
        if (fill.list === undefined) {
            list.style.removeProperty("max-height");
        } else {
            list.style.maxHeight = `${fill.list}px`;
        }
    }

    protected shouldUpdate(changed: PropertyValues): boolean {
        if (!this.config || [...changed.keys()].some((key) => key !== "hass")) {
            return true;
        }
        const previous = changed.get("hass") as HomeAssistant | undefined;
        if (!previous || previous.locale !== this.hass?.locale || previous.language !== this.hass?.language) {
            return true;
        }
        // Otherwise redraw only when one of the sensors the card was given has changed.
        return entities(this.config.entity).some((id) => previous.states[id] !== this.hass?.states[id]);
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass || !this.config) {
            return nothing;
        }
        const held = heightStyle(this.config, this.layout) !== "";
        const classes = [
            held ? "held" : "follows",
            this.narrow && "narrow",
            this.config.wrap_text && !held && "wrap",
            this.dots && "dots",
            this.shortTime && "short-time",
        ]
            .filter(Boolean)
            .join(" ");

        if (entities(this.config.entity).length === 0) {
            return html`<ha-card class=${classes} style=${this.cardStyle()}>
                ${this.header([])}
                <div class="message">${this.text("common.no_entities")}</div>
            </ha-card>`;
        }
        const missing = missingEntities(this.hass, this.config.entity);
        if (missing.length === entities(this.config.entity).length) {
            return html`<ha-card class=${classes} style=${this.cardStyle()}>
                ${this.header([])}
                <div class="message">${this.text("common.no_entity")} ${missing.join(", ")}</div>
            </ha-card>`;
        }

        const packages = this.shown(this.hass, this.config);
        const sensors = sensorsOf(this.hass, this.config.entity);
        // A card with nothing to list shows each sensor, so it can be told apart from a broken one, and with show_sensors
        // off only those that don't answer. A sensor that doesn't answer is shown whatever the card lists.
        const named = packages.length === 0 && this.config.show_sensors !== false ? sensors : sensors.filter((sensor) => !sensor.available);
        // Each package says which way it goes when the card is set to list both ways, whatever the packages happen to be.
        const marked = (this.config.direction ?? "all") === "all";

        return html`
            <ha-card class=${classes} style=${this.cardStyle()}>
                ${this.header(this.chosen(this.hass, this.config))}
                ${named.length ? html`<div class="sensors">${named.map((sensor) => this.chip(sensor))}</div>` : nothing}
                ${
                    packages.length
                        ? html`<div class="list look-scroll">
                              ${repeat(
                                  packages,
                                  (item) => item.shipment_number,
                                  (item) => this.shipment(item, marked),
                              )}
                          </div>`
                        : nothing
                }
                ${this.qrDialog()}
            </ha-card>
        `;
    }

    protected updated(changed: PropertyValues): void {
        // Opened only as the package is chosen, so a redraw while it is closing doesn't open it again.
        if (changed.has("qr") && this.qr) {
            this.renderRoot.querySelector<HTMLDialogElement>("dialog.qr")?.showModal();
        }
        // An update already queued still runs after the card has left the page, and must not start watching again.
        if (!this.isConnected) {
            return;
        }
        const card = this.renderRoot.querySelector("ha-card");
        if (card) {
            this.resizes?.observe(card);
        }
        this.measureSoon();
    }

    /** The card's inline style: the height it is held to, or the most its list takes while it follows its content. */
    private cardStyle(): string {
        return heightStyle(this.config ?? {}, this.layout) || `--pt-list: ${listHeight(this.sized())}px`;
    }

    /**
     * The header row: the icon, the title, and at its right how many packages are on their way in each direction the card
     * lists. A title of only spaces is none.
     */
    private header(chosen: Shipment[]): TemplateResult {
        // Unset brings the default title, and a title of only spaces is none, the editor's way to have no title.
        const given = this.config?.title ?? this.text("common.title");
        const title = given.trim() ? given : "";
        const icon = this.config?.icon;
        const direction = this.config?.direction ?? "all";
        const moving = chosen.filter((item) => !FINISHED.includes(item.status));
        const incoming = moving.filter((item) => !isOutgoing(item)).length;
        const outgoing = moving.length - incoming;
        return html`<div class="look-header">
            ${icon ? html`<span class="look-disc"><ha-icon icon=${icon}></ha-icon></span>` : nothing}
            <span class="look-title" title=${title || nothing}>${title}</span>
            ${
                this.config && entities(this.config.entity).length
                    ? html`<span class="counts">
                          ${direction === "outgoing" ? nothing : this.count("mdi:arrow-down", incoming, "common.incoming_moving")}
                          ${direction === "incoming" ? nothing : this.count("mdi:arrow-up", outgoing, "common.outgoing_moving")}
                      </span>`
                    : nothing
            }
        </div>`;
    }

    private count(icon: string, count: number, key: string): TemplateResult {
        const label = `${this.text(key)} ${count}`;
        return html`<span class="pill" title=${label}><ha-icon icon=${icon}></ha-icon>${count}</span>`;
    }

    /** A sensor's short name and how long since it read its packages, with the full line as its tooltip. */
    private chip(sensor: Sensor): TemplateResult {
        const time = !sensor.available
            ? this.text("common.unavailable")
            : sensor.checked
              ? (since(sensor.checked, this.language()) ?? this.text("common.just_now"))
              : "";
        return html`<span class="pill sensor ${sensor.available ? "" : "down"}" title=${this.sensorLine(sensor)}>
            <ha-icon icon=${sensor.available ? "mdi:check" : "mdi:alert-circle-outline"}></ha-icon>
            <span class="sensor-name">${sensor.short}</span>
            ${time ? html`<span class="sensor-time">${time}</span>` : nothing}
        </span>`;
    }

    /** A sensor's full name, and when it last read its packages, or that it doesn't answer. */
    private sensorLine(sensor: Sensor): string {
        const state = !sensor.available
            ? this.text("common.unavailable")
            : sensor.checked
              ? `${this.text("common.checked")} ${ago(sensor.checked, this.language()) ?? this.text("common.just_now")}`
              : "";
        return state ? `${sensor.name} · ${state}` : sensor.name;
    }

    /** The packages listed: the chosen ones in order, up to the most of each direction. */
    private shown(hass: HomeAssistant, config: PackageTrackerCardConfig): Shipment[] {
        return withinLimits(sortPackages(this.chosen(hass, config)), config.max_events, config.max_sent_events);
    }

    /** The packages of the card's sensors with the chosen statuses, going the chosen way. */
    private chosen(hass: HomeAssistant, config: PackageTrackerCardConfig): Shipment[] {
        return withDirection(withStatuses(packagesOf(hass, config.entity), config.statuses), config.direction);
    }

    private shipment(item: Shipment, marked: boolean): TemplateResult {
        const moving = !FINISHED.includes(item.status);
        // The code goes with the message that says the package can be collected; without that line
        // it rides along with the place it is collected from.
        const message = this.config?.show_latest_event_message !== false && moving && !!item.latest_event;
        const link = this.config?.tracking_link ?? "row";
        const url = link === "none" ? undefined : trackingUrl(item);
        const row = link === "row" && !!url;
        // The date it was sent belongs to the sender, and says nothing on its own. A package the user sent names who it
        // goes to in the sender's place, since its sender is the user.
        const sender = item.origin || item.origin_city;
        const outgoing = isOutgoing(item);
        const direction = this.text(outgoing ? "direction.outgoing" : "direction.incoming");
        // A click anywhere on the package opens its page, or only a click on its number. For the keyboard and screen
        // readers the number is the link either way, so that the code's button sits beside it rather than inside it.
        return html`
            <div
                class="pkg status-${item.status} ${row ? "clickable" : ""}"
                title=${row ? url : nothing}
                @click=${() => row && this.openTracking(url)}
            >
                <div class="top">
                    <ha-icon class="state" icon=${iconFor(item.status)}></ha-icon>
                    <span class="ids">
                        <span class="id">
                            <span
                                class="number ${url && !row ? "link" : ""}"
                                title=${item.shipment_number}
                                role=${url ? "link" : nothing}
                                tabindex=${url ? 0 : nothing}
                                @click=${() => !row && this.openTracking(url)}
                                @keydown=${(event: KeyboardEvent) => activate(event, () => this.openTracking(url))}
                                >${item.shipment_number}</span
                            >${
                                marked
                                    ? html`<ha-icon
                                          class="direction"
                                          icon=${outgoing ? "mdi:arrow-up" : "mdi:arrow-down"}
                                          title=${direction}
                                          aria-label=${direction}
                                      ></ha-icon>`
                                    : nothing
                            }
                        </span>
                        ${item.source ? html`<span class="pill source">${item.source}</span>` : nothing}
                    </span>
                </div>
                ${this.progress(item)} ${this.details(item)}
                ${this.line("mdi:text-box", this.config?.show_latest_event_message, moving, [item.latest_event], message ? this.code(item) : nothing)}
                ${this.line("mdi:map-marker", this.config?.show_latest_event_location, moving, [item.latest_event_city])}
                ${
                    outgoing
                        ? this.line("mdi:account-arrow-right", this.config?.show_origin, true, [item.recipient])
                        : this.line("mdi:arrow-up-bold-box", this.config?.show_origin, true, [
                              sender,
                              sender && item.shipment_date ? ` (${formatDateTime(item.shipment_date, this.dateStyle())})` : "",
                          ])
                }
                ${this.destination(item, !message)}
            </div>
        `;
    }

    /** How far the package has got, with its status and when it last moved. */
    private progress(item: Shipment): TemplateResult | typeof nothing {
        if (this.config?.show_latest_event === false && this.config?.show_progress === false) {
            return nothing;
        }
        const steps = stepsOf(item.status);
        const status = this.text(`statuses.${item.status}`);
        const date = item.latest_event_date;
        return html`
            <div class="progress">
                ${
                    this.config?.show_progress === false
                        ? nothing
                        : html`<div
                              class="steps"
                              role="progressbar"
                              aria-label=${status}
                              aria-valuenow=${steps}
                              aria-valuemin="0"
                              aria-valuemax=${STEP_COUNT}
                          >
                              ${Array.from({ length: STEP_COUNT }, (_, step) => html`<span class=${step < steps ? "done" : ""}></span>`)}
                          </div>`
                }
                ${
                    this.config?.show_latest_event === false
                        ? nothing
                        : html`<span class="latest">
                              <span class="status-cell">
                                  <span class="status-text" title=${status}>${status}</span>
                                  ${STATUSES.map((other) => html`<span aria-hidden="true">${this.text(`statuses.${other}`)}</span>`)}
                              </span>
                              <span class="when">
                                  <span class="full">${formatDateTime(date, this.dateStyle())}</span>
                                  <span class="short">${formatShort(date, this.dateStyle())}</span>
                              </span>
                          </span>`
                }
            </div>
        `;
    }

    /**
     * Where the package is going, and by when.
     *
     * The pickup point stands in for the destination whenever the integration sends one: they are
     * the same place said twice. A package waiting at a pickup point shows how long it is kept
     * there; one still on its way shows the estimated delivery instead, because the estimate is of
     * no more use once it has arrived.
     */
    private destination(item: Shipment, withCode: boolean): TemplateResult | typeof nothing {
        const place =
            this.config?.show_destination === false ? "" : placeOf(item.pickup_point) || item.destination || item.destination_city || "";
        const waiting = AT_PICKUP_POINT.includes(item.status);
        const time =
            this.config?.show_pickup === false || FINISHED.includes(item.status)
                ? ""
                : waiting
                  ? item.pickup_deadline
                  : item.estimated_delivery;
        const label = waiting ? this.text("common.pickup_by") : this.text("common.estimated");
        // The line stays for the code even with nothing else on it, or the code would have nowhere to go.
        const code = withCode ? this.code(item) : nothing;
        if (!place && !time && code === nothing) {
            return nothing;
        }
        const text = [place, time ? `${label} ${formatDateTime(time, this.dateStyle())}` : ""].filter(Boolean).join(" · ");
        return this.lineOf(item.pickup_point ? "mdi:map-marker-radius" : "mdi:arrow-down-bold-box", text, code);
    }

    /**
     * The code that collects the package, and a button for its QR code when the pickup point scans one. Both
     * go by `pickup_code`: the code is shown never, always, or once the field is clicked, and the QR code is
     * behind its button unless the code is never shown. At a locker with a keypad on every door, the door
     * comes first, since the code only opens that one. A compartment without a code is the shelf a counter
     * keeps the package on, which is no secret. A finished package has nothing left to collect, and the code of a
     * package the user sent is the recipient's.
     */
    private code(item: Shipment): TemplateResult | typeof nothing {
        const setting = this.config?.pickup_code ?? "hidden";
        const shelf = item.pickup_code ? undefined : item.pickup_point?.compartment;
        if (
            setting === "hidden" ||
            (!item.pickup_code && !item.pickup_qr && !shelf) ||
            FINISHED.includes(item.status) ||
            isOutgoing(item)
        ) {
            return nothing;
        }
        return html`
            <span class="pickup">
                ${item.pickup_code ? this.codeField(item) : nothing}
                ${shelf ? html`<span class="shelf">${this.text("common.shelf")} ${shelf}</span>` : nothing}
                ${
                    item.pickup_qr
                        ? html`<button
                              type="button"
                              class="icon-button qr-button"
                              title=${this.text("common.show_qr")}
                              aria-label=${this.text("common.show_qr")}
                              @click=${(event: Event) => this.showQr(event, item)}
                          >
                              <ha-icon icon="mdi:qrcode"></ha-icon>
                          </button>`
                        : nothing
                }
            </span>
        `;
    }

    private codeField(item: Shipment): TemplateResult {
        const setting = this.config?.pickup_code ?? "hidden";
        const shown = setting === "always" || this.revealed.has(item.shipment_number);
        const compartment = item.pickup_point?.compartment;
        const title = !shown ? this.text("common.show_code") : compartment ? `${this.text("common.compartment")} ${compartment}` : "";
        const toggles = setting === "toggle";
        return html`
            <span
                class="code ${shown ? "" : "covered"} ${toggles ? "toggles" : ""}"
                title=${title || nothing}
                role=${toggles ? "button" : nothing}
                tabindex=${toggles ? 0 : nothing}
                aria-label=${toggles && !shown ? this.text("common.show_code") : nothing}
                aria-pressed=${toggles ? String(shown) : nothing}
                @click=${(event: Event) => this.reveal(event, item)}
                @keydown=${(event: KeyboardEvent) => activate(event, () => this.reveal(event, item))}
            >
                <ha-icon icon="mdi:key-variant"></ha-icon>
                ${shown ? [compartment, item.pickup_code].filter(Boolean).join(" · ") : "••••"}
            </span>
        `;
    }

    /** The QR code is its own button, like the code, so the package under it stays put. */
    private showQr(event: Event, item: Shipment): void {
        event.stopPropagation();
        this.qr = item;
    }

    private closeQr(): void {
        this.renderRoot.querySelector<HTMLDialogElement>("dialog.qr")?.close();
        this.qr = undefined;
    }

    /**
     * The QR code large enough to scan off the screen, with the code under it for a counter that types it in.
     * A modal dialog of the card's own, in the browser's top layer, so no card or view around it can clip it.
     * Esc, the close button and a click outside it close it.
     */
    private qrDialog(): TemplateResult | typeof nothing {
        const item = this.qr;
        if (!item?.pickup_qr) {
            return nothing;
        }
        const { size, path } = qrPath(item.pickup_qr);
        const place = placeOf(item.pickup_point) || item.destination || item.destination_city;
        const deadline = AT_PICKUP_POINT.includes(item.status) ? item.pickup_deadline : undefined;
        return html`
            <dialog
                class="qr"
                aria-labelledby="qr-title"
                @close=${() => (this.qr = undefined)}
                @click=${(event: Event) => event.target === event.currentTarget && this.closeQr()}
            >
                <div class="qr-content">
                    <div class="qr-header">
                        <span id="qr-title" class="qr-title">${item.shipment_number}</span>
                        <button
                            type="button"
                            class="icon-button qr-close"
                            title=${this.text("common.close")}
                            aria-label=${this.text("common.close")}
                            @click=${() => this.closeQr()}
                        >
                            <ha-icon icon="mdi:close"></ha-icon>
                        </button>
                    </div>
                    <svg
                        class="qr-code"
                        viewBox="0 0 ${size} ${size}"
                        shape-rendering="crispEdges"
                        role="img"
                        aria-label=${this.text("common.qr_code")}
                    >
                        <rect width=${size} height=${size} fill="#fff"></rect>
                        <path d=${path} fill="#000"></path>
                    </svg>
                    ${item.pickup_code ? html`<div class="qr-number">${item.pickup_code}</div>` : nothing}
                    ${place ? html`<div class="qr-detail">${place}</div>` : nothing}
                    ${deadline ? html`<div class="qr-detail">${this.text("common.pickup_by")} ${formatDateTime(deadline, this.dateStyle())}</div>` : nothing}
                </div>
            </dialog>
        `;
    }

    private reveal(event: Event, item: Shipment): void {
        // The code is its own thing to click, so the package under it stays put, also when the code is
        // always shown and someone taps it to read it.
        event.stopPropagation();
        if ((this.config?.pickup_code ?? "hidden") !== "toggle") {
            return;
        }
        const revealed = new Set(this.revealed);
        if (revealed.has(item.shipment_number)) {
            revealed.delete(item.shipment_number);
        } else {
            revealed.add(item.shipment_number);
        }
        this.revealed = revealed;
    }

    /** What the package weighs, and how many parcels it has. */
    private details(item: Shipment): TemplateResult | typeof nothing {
        if (this.config?.show_details !== true) {
            return nothing;
        }
        const parts = [
            item.weight ? `${this.number(item.weight, 3)} kg` : "",
            item.package_count && item.package_count > 1 ? `${item.package_count} ${this.text("common.parcels")}` : "",
        ].filter(Boolean);
        return parts.length ? this.lineOf("mdi:weight-kilogram", parts.join(" · ")) : nothing;
    }

    private number(value: number, digits: number): string {
        return new Intl.NumberFormat(this.language(), { maximumFractionDigits: digits }).format(value);
    }

    /** A line of the package, left out when the configuration hides it or there is nothing to write. */
    private line(
        icon: string,
        shown: boolean | undefined,
        relevant: boolean,
        parts: Array<string | null | undefined>,
        extra: TemplateResult | typeof nothing = nothing,
    ): TemplateResult | typeof nothing {
        const text = parts.filter((part) => part !== null && part !== undefined && part !== "").join("");
        if (shown === false || !relevant || text === "") {
            return nothing;
        }
        return this.lineOf(icon, text, extra);
    }

    private lineOf(icon: string, text: string, extra: TemplateResult | typeof nothing = nothing): TemplateResult {
        return html`
            <div class="line">
                <ha-icon icon=${icon}></ha-icon>
                <span class="text" title=${text}>${text}</span>
                ${extra}
            </div>
        `;
    }

    private openTracking(url: string | undefined): void {
        if (url) {
            window.open(url, "_blank", "noopener");
        }
    }

    private text(key: string): string {
        return translate(this.language(), key);
    }

    /** "system" follows the browser's own locale, as Home Assistant itself does, not the language Home Assistant is in. */
    private dateStyle(): DateStyle {
        const format = this.hass?.locale?.time_format;
        const hour12 =
            format === "12"
                ? true
                : format === "24"
                  ? false
                  : format === "system"
                    ? new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hour12
                    : undefined;
        return { language: this.language(), hour12 };
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    static get styles(): CSSResultGroup {
        return [
            lookHeader,
            lookScroll,
            fadeStyles,
            css`
                /* The header stays put and the packages scroll under it, so a card held to a height never spills its text
                   outside. The card is the container its layout measures, so it follows its own width wherever it is. */
                ha-card {
                    /* ha-card's own transition covers every property, so a change in the rows filled would animate. */
                    transition: none;
                    display: flex;
                    flex-direction: column;
                    box-sizing: border-box;
                    overflow: hidden;
                    padding: 16px;
                    container-type: inline-size;
                    /* How far a row reaches past its text. Its hover stops 2 px short of that. */
                    --pt-tint: 6px;
                }

                /* Under 400 px the card's padding is 12 px. The scrollbar is in its middle, which leaves a row 4 px past its text. */
                ha-card.narrow {
                    padding: 12px;
                    --look-pad: 12px;
                    --pt-tint: 4px;
                }

                /* Without a title the counts keep to the right of the row. */
                .look-title:empty {
                    visibility: hidden;
                }

                .counts {
                    flex: none;
                    display: inline-flex;
                    gap: 6px;
                }

                /* A pill that only shows something: a count, a service, a sensor. */
                .pill {
                    box-sizing: border-box;
                    display: inline-flex;
                    align-items: center;
                    gap: 3px;
                    min-width: 0;
                    max-width: 100%;
                    padding: 0 8px;
                    border-radius: 999px;
                    font-size: 12px;
                    line-height: 18px;
                    white-space: nowrap;
                    color: var(--secondary-text-color);
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }

                .pill ha-icon {
                    --mdc-icon-size: 14px;
                    display: flex;
                    flex: none;
                }

                .pill.down {
                    color: var(--warning-color, #ffa600);
                    background: color-mix(in srgb, var(--warning-color, #ffa600) 15%, transparent);
                }

                .sensor-name {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .sensor-time {
                    flex: none;
                }

                .sensor-time::before {
                    content: "· ";
                }

                .sensors {
                    flex: none;
                    display: flex;
                    flex-wrap: wrap;
                    gap: 6px;
                    margin-top: 8px;
                }

                .message {
                    flex: none;
                    margin-top: 8px;
                    font-size: 13px;
                    line-height: 20px;
                    color: var(--secondary-text-color);
                }

                /* A row reaches past its text at both ends, for its hover: the list makes room for it at its start, and at its
                   end it is the room the scrollbar leaves. */
                .list {
                    flex: 1 1 auto;
                    min-height: 0;
                    margin-top: 4px;
                    margin-inline-start: calc(-1 * var(--pt-tint));
                    padding-inline-start: var(--pt-tint);
                }

                /* The scrollbar starts and ends where the packages' text does, not in the padding of the first and last rows. */
                .list::-webkit-scrollbar-track {
                    margin-block: 12px;
                }

                /* Following its content, the list is as tall as its packages, up to the height the config gives it. */
                .follows > .list {
                    flex: 0 1 auto;
                    max-height: var(--pt-list);
                }

                /*
                 * A package. Its padding keeps the hover disc of a button on its last line clear of the lit area's edges.
                 */
                .pkg {
                    position: relative;
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                    margin: 0 calc(-1 * var(--pt-tint));
                    padding: 12px var(--pt-tint);
                    color: var(--primary-text-color);
                    isolation: isolate;
                }

                /* A rule above each package but the first, as wide as its text. */
                .pkg + .pkg::before {
                    content: "";
                    position: absolute;
                    top: 0;
                    left: var(--pt-tint);
                    right: var(--pt-tint);
                    border-top: 1px solid var(--divider-color);
                }

                /*
                 * What lights on hover is drawn inside the row. It reaches 4 px past the text at its start, and at its end
                 * stops 2 px short of the row, so it stays off the scrollbar. It is 2 px off the rules above and under it.
                 */
                .pkg::after {
                    content: "";
                    position: absolute;
                    inset: 3px 2px 2px calc(var(--pt-tint) - 4px);
                    z-index: -1;
                    border-radius: 8px;
                }

                .pkg.clickable {
                    cursor: pointer;
                }

                @media (hover: hover) {
                    .pkg.clickable:hover::after {
                        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    }
                }

                /* The status icon and the number, with the service's pill at the end. */
                .top {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    min-width: 0;
                }

                .state {
                    --mdc-icon-size: 20px;
                    display: flex;
                    flex: none;
                }

                /* The number keeps to one line, cut short with its whole text as its tooltip, with its arrow and the service's
                   pill beside it, so a package's first line is one line at any width. */
                .ids {
                    flex: 1 1 auto;
                    min-width: 0;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }

                .ids .source {
                    flex: none;
                    margin-inline-start: auto;
                }

                .id {
                    flex: 0 1 auto;
                    min-width: 0;
                    display: flex;
                    align-items: center;
                    font-weight: 600;
                    line-height: 20px;
                }

                .number {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .direction {
                    --mdc-icon-size: 16px;
                    flex: none;
                    display: flex;
                    margin-inline-start: 4px;
                    color: var(--secondary-text-color);
                }

                .number.link {
                    cursor: pointer;
                }

                @media (hover: hover) {
                    .number.link:hover {
                        text-decoration: underline;
                    }
                }

                .number:focus-visible,
                .code:focus-visible,
                .icon-button:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                    border-radius: 4px;
                }

                .icon-button:focus-visible {
                    border-radius: 50%;
                }

                .status-0 .number {
                    color: var(--secondary-text-color);
                }

                /* One line at any width: the steps, the status in a column as wide as the longest, and the time at the end. */
                .progress {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    min-height: 18px;
                    padding-inline-start: 28px;
                }

                /* Six segments that fill what the status and its time leave, or on a narrow card six dots. */
                .steps {
                    flex: 1000 1 100px;
                    min-width: 0;
                    display: flex;
                    align-items: center;
                    gap: 2px;
                    height: 8px;
                }

                .steps span {
                    flex: 1 1 0;
                    height: 4px;
                    border-radius: 2px;
                    background: color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
                    transition: background-color 0.6s ease-out;
                }

                .steps .done {
                    background: currentColor;
                }

                .dots .steps {
                    flex: none;
                    gap: 4px;
                }

                .dots .steps span {
                    flex: none;
                    width: 6px;
                    height: 6px;
                    border-radius: 50%;
                }

                .latest {
                    flex: 1 1 auto;
                    min-width: 0;
                    display: flex;
                    align-items: baseline;
                    justify-content: space-between;
                    gap: 8px;
                    font-size: 12px;
                    line-height: 16px;
                }

                /* Every status of the language in one cell, all but the package's own hidden, so the cell is as wide as the
                   longest and the statuses start together. It gives way only when nothing else can. */
                .status-cell {
                    flex: 0 1 auto;
                    min-width: 0;
                    display: inline-grid;
                }

                .status-cell > * {
                    grid-area: 1 / 1;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                    font-weight: 600;
                }

                .status-cell > [aria-hidden] {
                    visibility: hidden;
                }

                /* The full time, or on a narrow card the short one. The other stays measurable, out of the way. */
                .when {
                    position: relative;
                    flex: none;
                    min-width: var(--pt-when, auto);
                    text-align: end;
                    color: var(--secondary-text-color);
                    font-variant-numeric: tabular-nums;
                    white-space: nowrap;
                }

                .when .short,
                .short-time .when .full {
                    position: absolute;
                    inset-inline-end: 0;
                    visibility: hidden;
                }

                .short-time .when .short {
                    position: static;
                    visibility: visible;
                }

                /* A line of the package: a 16 px icon in the column of the status icon, and the text beside it. */
                .line {
                    display: flex;
                    align-items: flex-start;
                    gap: 8px;
                    min-width: 0;
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                }

                .line > ha-icon {
                    --mdc-icon-size: 16px;
                    flex: none;
                    display: flex;
                    justify-content: center;
                    width: 20px;
                }

                .line .text {
                    flex: 1 1 auto;
                    min-width: 0;
                    color: var(--primary-text-color);
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .wrap .line .text {
                    white-space: normal;
                    overflow-wrap: anywhere;
                }

                /* The code and its QR button sit at the end of the line, the code covered until it is asked for. */
                .pickup {
                    flex: none;
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    margin-inline-start: auto;
                }

                .shelf {
                    white-space: nowrap;
                    color: var(--primary-text-color);
                }

                .code {
                    display: inline-flex;
                    align-items: center;
                    gap: 2px;
                    color: var(--primary-text-color);
                    font-variant-numeric: tabular-nums;
                    letter-spacing: 0.02em;
                    white-space: nowrap;
                }

                .code ha-icon {
                    --mdc-icon-size: 14px;
                    display: flex;
                }

                .code.covered {
                    color: var(--secondary-text-color);
                }

                .code.toggles {
                    cursor: pointer;
                }

                @media (hover: hover) {
                    .code.toggles:hover {
                        color: var(--primary-text-color);
                    }
                }

                .icon-button {
                    flex: none;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    width: 32px;
                    height: 32px;
                    padding: 0;
                    border: 0;
                    border-radius: 50%;
                    background: none;
                    color: var(--secondary-text-color);
                    cursor: pointer;
                    --mdc-icon-size: 20px;
                }

                .icon-button ha-icon {
                    display: flex;
                }

                /*
                 * The QR button stands 2 px out of the line's end and reaches over the lines around it, so the line keeps
                 * its 16 px. On a row that lights, its hover is the smaller disc on the stronger tint.
                 */
                .qr-button {
                    margin: -8px -2px -8px 0;
                    background-clip: content-box;
                    padding: 2px;
                }

                @media (hover: hover) {
                    .qr-button:hover {
                        color: var(--primary-text-color);
                        background-color: color-mix(in srgb, var(--primary-text-color) 24%, transparent);
                    }

                    .qr-close:hover {
                        color: var(--primary-text-color);
                        background-color: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
                    }
                }

                dialog.qr {
                    box-sizing: border-box;
                    width: min(384px, calc(100vw - 32px));
                    max-height: calc(100vh - 32px);
                    padding: 0;
                    border: 0;
                    border-radius: var(--ha-dialog-border-radius, 24px);
                    background: var(--ha-dialog-surface-background, var(--card-background-color, #fff));
                    color: var(--primary-text-color);
                    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.5);
                }

                dialog.qr::backdrop {
                    background: rgba(0, 0, 0, 0.6);
                }

                .qr-content {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    padding: 12px 24px 24px 24px;
                }

                /* The number is centred over the code, with room left on both sides for the close button. */
                .qr-header {
                    position: relative;
                    align-self: stretch;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    min-height: 40px;
                    padding: 0 40px;
                    margin-bottom: 12px;
                }

                .qr-title {
                    font-size: 20px;
                    font-weight: 500;
                    text-align: center;
                    overflow-wrap: anywhere;
                }

                .qr-close {
                    position: absolute;
                    top: 0;
                    right: -12px;
                    width: 40px;
                    height: 40px;
                }

                /* White around the code whatever the theme, as scanners need it. */
                .qr-code {
                    display: block;
                    width: 248px;
                    max-width: 100%;
                    height: auto;
                    border-radius: 12px;
                }

                .qr-number {
                    margin-top: 16px;
                    font-size: 36px;
                    font-weight: 700;
                    font-variant-numeric: tabular-nums;
                    letter-spacing: 0.08em;
                    text-align: center;
                    overflow-wrap: anywhere;
                }

                .qr-detail {
                    margin-top: 4px;
                    font-size: 14px;
                    color: var(--secondary-text-color);
                    text-align: center;
                }

                /* The status colours the icon, the bar and the status text of a package. */
                .status-1 .state,
                .status-2 .state,
                .status-1 .progress,
                .status-2 .progress {
                    color: var(--info-color, #039be5);
                }

                .status-3 .state,
                .status-4 .state,
                .status-3 .progress,
                .status-4 .progress {
                    color: var(--state-icon-color, #44739e);
                }

                .status-5 .state,
                .status-5 .progress {
                    color: var(--success-color, #43a047);
                }

                .status-0 .state,
                .status-0 .progress {
                    color: var(--secondary-text-color);
                }

                .status-6 .state,
                .status-7 .state,
                .status-6 .progress,
                .status-7 .progress {
                    color: var(--error-color, #db4437);
                }

                @media (prefers-reduced-motion: reduce) {
                    .steps span {
                        transition: none;
                    }
                }
            `,
        ];
    }
}

/** Enter and Space do what a click does, for a part of the card that isn't a native button or link. */
function activate(event: KeyboardEvent, action: () => void): void {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        action();
    }
}

/** The pickup point as one line: its name, and the city when they differ. */
function placeOf(point: PickupPoint | null | undefined): string {
    if (!point) {
        return "";
    }
    const name = point.name ?? "";
    const city = point.city ?? "";
    return [name, city && city.toLowerCase() !== name.toLowerCase() ? city : ""].filter(Boolean).join(", ");
}

declare global {
    interface HTMLElementTagNameMap {
        "package-tracker-card": PackageTrackerCard;
    }
}
