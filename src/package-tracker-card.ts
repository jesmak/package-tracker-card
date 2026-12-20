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

import { AT_PICKUP_POINT, CARD_VERSION, DEFAULT_LIST_ROWS, FINISHED, IN_DELIVERY, READY_FOR_PICKUP, STATUSES, STEP_COUNT } from "./const";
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
import { COMPACT_ROW_PX, LAYOUTS, OVERVIEW_MIN_ROWS, layoutStyles, overviewSize } from "./layouts";
import {
    idsInfo,
    lineRest,
    lookDialog,
    lookHeader,
    lookLine,
    lookMessage,
    lookScroll,
    markBar,
    measureLine,
    placeDialog,
    problem,
} from "./look";
import type { LineFit, LinePart } from "./look";
import { browserLanguage, translate } from "./localize/localize";
import {
    ago,
    entities,
    formatDateTime,
    formatDay,
    formatShort,
    formatShortDay,
    formatter,
    headlineOf,
    iconFor,
    isOutgoing,
    nameOf,
    packagesOf,
    stepsOf,
    type Sensor,
    sensorsOf,
    since,
    sortPackages,
    trackingUrl,
    troublesOf,
    withDirection,
    withinLimits,
    whenOf,
    withStatuses,
    zoneDay,
} from "./packages";
import type { DateStyle, Headline, HeadlineKind, Trouble } from "./packages";
import { qrPath } from "./qr";
import { ICON_MODES, iconModeOf } from "./types";
import type { Layout, PackageTrackerCardConfig, PickupPoint, Shipment } from "./types";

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

/** The least a bar of `overview` leaves its name, the width of its icon, and the gap between its parts. */
const NAME_PX = 64;
const ICON_PX = 14;
const BAR_GAP_PX = 4;

/** The icon of the most pressing thing, which the headline of `overview` and `line` says in words too. */
const HEADLINE_ICONS: Record<HeadlineKind, string> = {
    ready: "mdi:check-decagram",
    exception: "mdi:alert-circle",
    today: "mdi:human-dolly",
    moving: "mdi:truck-delivery",
    none: "mdi:package-variant-closed",
};

/** The icon of sensors that are missing or of the wrong kind, as the shared problems have it, and of those that don't answer. */
const UNSHOWN_ICON = "mdi:help-circle-outline";
const DOWN_ICON = "mdi:cloud-off-outline";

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

    /** The rows `compact` has room for while it is held and its limits leave more than that, measured. */
    @state() private rowsFit?: number;

    /** Whether `overview`'s bars are too narrow for their days in words, measured. */
    @state() private overviewShort = false;

    /** How much of the rest `line` has room for: its words, its most pressing icons, or nothing. */
    @state() private lineFit: LineFit = { rest: "words", label: true };
    private frame?: number;
    private readonly resizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.measureSoon());
    private readonly dialogResizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.placeQr());
    /** Whether the card's size is followed, until it leaves the page. */
    private observing = false;
    /** Keeps the times of the sensors' checks current between their updates. */
    private clock?: ReturnType<typeof setInterval>;

    constructor() {
        super();
        // Fades the edges of the list where it scrolls, through the card's own lifecycle.
        new ScrollFade(
            this,
            () => this.renderRoot.querySelectorAll<HTMLElement>(".list"),
            () => this.config?.hide_scrollbar === true,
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
        const badLayout = config?.layout != null && !LAYOUTS.includes(config.layout);
        // A quoted "false" would otherwise count as set, and a number as a title or an icon would fail later.
        const badTypes =
            (config?.hide_scrollbar != null && typeof config.hide_scrollbar !== "boolean") ||
            (config?.title != null && typeof config.title !== "string") ||
            (config?.icon != null && typeof config.icon !== "string") ||
            (config?.icon_color != null && typeof config.icon_color !== "boolean") ||
            (config?.icon_mode != null && !ICON_MODES.includes(config.icon_mode));
        if (noEntity || badCount || badStatuses || badLink || badDirection || badCode || badLayout || badTypes) {
            throw new Error(translate(browserLanguage(), "common.invalid_configuration"));
        }
        const removed = removedOptions(config);
        if (removed.length > 0) {
            throw new Error(translate(browserLanguage(), "common.removed_options").replace("{options}", removed.join(", ")));
        }
        // `line` is always one row, so a height of another layout left in its YAML is not read.
        const least = config.layout === "line" ? 1 : MIN_ROWS;
        if (!validRows(config, least)) {
            throw new Error(translate(browserLanguage(), "common.invalid_rows").replace("{min}", String(least)));
        }
        if (!validHeight(config, least)) {
            throw new Error(translate(browserLanguage(), "common.invalid_height").replace("{min}", String(rowsHeight(least))));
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

    private layoutOf(): Layout {
        return this.config?.layout ?? "full";
    }

    public getCardSize(): number {
        const layout = this.layoutOf();
        if (layout === "line") {
            return 2;
        }
        return layout === "overview" ? Math.ceil(rowsHeight(this.overviewRows() ?? OVERVIEW_MIN_ROWS) / 50) : cardSize(this.sized());
    }

    /**
     * In a sections view the card takes a whole section by default, never more, and no less than three quarters of one. With
     * no rows or height of its own it follows its content, which the layout tab calls automatic.
     */
    public getGridOptions(): Record<string, unknown> {
        if (this.layoutOf() === "line") {
            return { columns: 12, min_columns: 6, max_columns: 12, rows: 1, min_rows: 1, max_rows: 1 };
        }
        const rows = gridRows(this.config ?? {});
        return { columns: 12, min_columns: 9, max_columns: 12, min_rows: MIN_ROWS, ...(rows === undefined ? {} : { rows }) };
    }

    /**
     * The rows `overview` is held to, by the layout tab, `rows` or `height`, or nothing while it follows its content. A
     * height in pixels holds it to the whole rows that fit in it.
     */
    private overviewRows(): number | undefined {
        const config: Partial<PackageTrackerCardConfig> = this.config ?? {};
        // In either form Home Assistant has saved the layout tab's rows, as list-size.ts reads them.
        const tab = config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
        if (this.layout === "grid" && typeof tab === "number") {
            return tab;
        }
        if (typeof config.rows === "number") {
            return config.rows;
        }
        return typeof config.height === "number" ? Math.floor((config.height + 8) / 64) : undefined;
    }

    /** A height in pixels needn't end on a row outside a sections view, and what it has past the last whole one is the card's too. */
    private overviewExtra(rows: number | undefined): number {
        const config: Partial<PackageTrackerCardConfig> = this.config ?? {};
        const tab = config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
        const fromHeight = !(this.layout === "grid" && typeof tab === "number") && typeof config.rows !== "number";
        return fromHeight && rows !== undefined && typeof config.height === "number" ? config.height - rowsHeight(rows) : 0;
    }

    /** Back on the page, such as from another view, the card is followed and measured again without waiting for its data. */
    public connectedCallback(): void {
        super.connectedCallback();
        if (this.hasUpdated) {
            this.requestUpdate();
        }
        // Every layout but full says how long ago or which day in words, and full does so in its sensors' pills. Full's
        // dates change only with the day, as today's are the time alone.
        let day = zoneDay(Date.now(), this.dateStyle().timeZone);
        this.clock = setInterval(() => {
            const today = zoneDay(Date.now(), this.dateStyle().timeZone);
            if (this.layoutOf() !== "full" || today !== day || this.renderRoot.querySelector(".sensors")) {
                this.requestUpdate();
            }
            day = today;
        }, 60_000);
        // A font that arrives after the card has measured changes its texts' widths but not the card's.
        void document.fonts?.ready.then(() => this.measureSoon());
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        clearInterval(this.clock);
        this.resizes?.disconnect();
        this.observing = false;
        cancelAnimationFrame(this.frame ?? 0);
        // Off the page a dialog keeps its `open` attribute, and would come back open but not over the card.
        this.closeQr();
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
            const layout = this.layoutOf();
            if (layout === "line") {
                this.fitLine();
                return;
            }
            if (layout === "overview") {
                this.fitOverview();
            }
            if (layout !== "full") {
                this.fitWhen();
                if (layout === "compact" && !this.fitRows()) {
                    this.fillCompact();
                }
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

    /** The times' column is as wide as the widest time shown, so what stands beside it lines up. */
    private fitWhen(): void {
        const shown = this.layoutOf() === "overview" ? (this.overviewShort ? ".when-short" : ".when-long") : ".when";
        // The text's own width, as a time's box is as wide as the column it sets.
        const widths = [...this.renderRoot.querySelectorAll<HTMLElement>(shown)].map((time) => {
            const range = document.createRange();
            range.selectNodeContents(time);
            return range.getBoundingClientRect().width;
        });
        this.style.setProperty("--pt-when", `${Math.ceil(Math.max(0, ...widths))}px`);
    }

    /**
     * A bar of `overview` leaves its name at least `NAME_PX`, or it says its day as a clock time
     * or a date. The days in words stay laid out, out of sight, so they can be measured whichever is shown.
     */
    private fitOverview(): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (card) {
            const style = getComputedStyle(card);
            this.style.setProperty("--pt-borders", `${px(style.borderTopWidth) + px(style.borderBottomWidth)}px`);
        }
        const label = this.renderRoot.querySelector<HTMLElement>(".bar-label");
        if (!label) {
            return;
        }
        const days = [...this.renderRoot.querySelectorAll<HTMLElement>(".when-long")].map((day) => day.getBoundingClientRect().width);
        // The days in words are inline and out of the grid, so their boxes are their text.
        const day = days.length ? Math.max(...days) + BAR_GAP_PX : 0;
        const short = label.clientWidth < ICON_PX + BAR_GAP_PX + NAME_PX + day;
        if (short !== this.overviewShort) {
            this.overviewShort = short;
        }
    }

    /**
     * Held, with limits that leave more packages than its list has room for, `compact` shows the rows that fit and a last
     * one for the rest. Says whether that changed, as the card then draws itself again.
     */
    private fitRows(): boolean {
        const list = this.renderRoot.querySelector<HTMLElement>("ha-card > .list");
        const limited = this.config?.max_events != null || this.config?.max_sent_events != null;
        const held = heightStyle(this.config ?? {}, this.layout) !== "";
        const fit = list && limited && held ? Math.max(1, Math.floor((list.clientHeight + SLACK_PX) / COMPACT_ROW_PX)) : undefined;
        if (fit === this.rowsFit) {
            return false;
        }
        this.rowsFit = fit;
        return true;
    }

    /**
     * `compact` ends on a whole row as `full` does, on a sections view's automatic rows, and a list that scrolls gets what
     * that leaves over. A list that doesn't scroll shares it between its rows instead, so it never gathers under the last
     * one: less than a row, as whole rows leave, and the same goes for a held card a little taller than its rows.
     */
    private fillCompact(): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        const list = card?.querySelector<HTMLElement>(":scope > .list");
        if (!card) {
            return;
        }
        const count = list?.childElementCount ?? 0;
        const natural = count * COMPACT_ROW_PX;
        let share = 0;
        if (this.layout === "grid" && heightStyle(this.config ?? {}, this.layout) === "") {
            const box = card.getBoundingClientRect();
            const style = getComputedStyle(card);
            const foot = px(style.paddingBottom) + px(style.borderBottomWidth);
            if (!list) {
                this.fillEmpty(card);
            } else {
                const rest = list.getBoundingClientRect().top - box.top + foot;
                const fill = filledHeights(rest, natural, listHeight(this.sized()));
                card.style.minHeight = `${fill.card}px`;
                if (fill.list === undefined) {
                    list.style.removeProperty("max-height");
                    share = (fill.card - rest - natural) / count;
                } else {
                    list.style.maxHeight = `${fill.list}px`;
                }
            }
        } else {
            card.style.minHeight = "";
            list?.style.removeProperty("max-height");
            const spare = (list?.clientHeight ?? 0) - natural;
            if (heightStyle(this.config ?? {}, this.layout) !== "" && count && spare > 0 && spare < 64) {
                share = spare / count;
            }
        }
        this.style.setProperty("--pt-row", `${COMPACT_ROW_PX + Math.max(0, share)}px`);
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
            this.fillEmpty(card);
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

    /** Without a list the card is whole rows too, measured without the height it was given, as a problem's text fills that. */
    private fillEmpty(card: HTMLElement): void {
        card.style.minHeight = "";
        card.style.minHeight = `${wholeRows(card.getBoundingClientRect().height - SLACK_PX)}px`;
    }

    protected shouldUpdate(changed: PropertyValues): boolean {
        // A card moved to another place starts following its size again at its next render.
        if (!this.config || !this.observing || [...changed.keys()].some((key) => key !== "hass")) {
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
            "look-dims",
            held ? "held" : "follows",
            this.narrow && "narrow",
            this.config.wrap_text && !held && "wrap",
            this.dots && "dots",
            this.shortTime && "short-time",
        ]
            .filter(Boolean)
            .join(" ");

        const layout = this.layoutOf();
        const trouble = this.wholeTrouble(layout === "line");
        if (trouble && layout === "line") {
            return html`<ha-card class="look-line">${trouble}</ha-card>`;
        }
        if (trouble) {
            const style = layout === "overview" ? this.overviewStyle(OVERVIEW_MIN_ROWS) : this.cardStyle();
            return html`<ha-card class=${classes} style=${style}>${this.header()} ${trouble}</ha-card>`;
        }

        if (layout === "overview") {
            return this.renderOverview(classes);
        }
        if (layout === "compact") {
            return this.renderCompact(classes);
        }
        if (layout === "line") {
            return this.renderLine();
        }

        const packages = this.shown(this.hass, this.config);
        const chosen = this.chosen(this.hass, this.config);
        const sensors = sensorsOf(this.hass, this.config.entity);
        // A card with nothing to list shows each sensor, so it can be told apart from a broken one, and with show_sensors
        // off only those that don't answer. A sensor that doesn't answer is shown whatever the card lists.
        const named = packages.length === 0 && this.config.show_sensors !== false ? sensors : sensors.filter((sensor) => !sensor.available);
        return html`
            <ha-card class=${classes} style=${this.cardStyle()}>
                ${this.header(headlineOf(chosen), chosen)} ${this.unshown().map((found) => this.troubleLine(found))}
                ${packages.length ? nothing : this.nothingMoving(named.length === 0)}
                ${named.length ? html`<div class="sensors ${packages.length ? "" : "alone"}">${named.map((sensor) => this.chip(sensor))}</div>` : nothing}
                ${
                    packages.length
                        ? html`<div class="list look-scroll">
                              ${repeat(
                                  packages,
                                  (item) => item.shipment_number,
                                  (item) => this.shipment(item),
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
            this.openQr();
        }
        // An update already queued still runs after the card has left the page, and must not start watching again.
        if (!this.isConnected) {
            return;
        }
        const card = this.renderRoot.querySelector("ha-card");
        if (card) {
            this.resizes?.observe(card);
            this.observing = true;
        }
        this.measureSoon();
    }

    /** The card's inline style: the height it is held to, or the most its list takes while it follows its content. */
    private cardStyle(): string {
        return heightStyle(this.config ?? {}, this.layout) || `--pt-list: ${listHeight(this.sized())}px`;
    }

    /** The height `overview` is held to, or the rows its content takes. */
    private overviewStyle(rows: number): string {
        return heightStyle(this.config ?? {}, this.layout) || `height: ${rowsHeight(rows)}px`;
    }

    /** Why the card has nothing at all to show, or nothing when at least one of its sensors answers. */
    private wholeTrouble(beside: boolean): TemplateResult | undefined {
        const given = new Set(entities(this.config!.entity)).size;
        if (given === 0) {
            return problem("setup", this.text("common.no_entities"), { beside });
        }
        const troubles = troublesOf(this.hass!, this.config!.entity);
        if (troubles.reduce((count, trouble) => count + trouble.ids.length, 0) < given) {
            return undefined;
        }
        const [first] = troubles;
        return first.reason === "unavailable"
            ? problem("unavailable", this.text("common.away"), { beside })
            : problem("missing", this.troubleText(first), { ids: first.ids, beside });
    }

    /** The sensors that are missing or of the wrong kind while others answer. One that is unavailable has its own pill. */
    private unshown(): Trouble[] {
        return troublesOf(this.hass!, this.config!.entity).filter((trouble) => trouble.reason !== "unavailable");
    }

    private troubleText({ reason, ids }: Trouble): string {
        return this.plural(`common.${reason}`, ids.length);
    }

    private troubleLine(trouble: Trouble): TemplateResult {
        return html`<div class="look-message">
            <ha-icon icon=${UNSHOWN_ICON}></ha-icon>
            <div class="look-message-text">
                <span class="look-message-words">${this.troubleText(trouble)}</span> ${idsInfo(trouble.ids)}
            </div>
        </div>`;
    }

    /** The tooltip of an icon that tells of them where there is no room for a line and its info button. */
    private troubleTitle(trouble: Trouble): string {
        return `${this.troubleText(trouble)}\n${trouble.ids.join(", ")}`;
    }

    /**
     * The icon of the most pressing thing, or the user's own, in that thing's colour unless the user has turned it off.
     */
    private headerIcon(headline?: Headline): TemplateResult | typeof nothing {
        const { icon, icon_color: color } = this.config!;
        const custom = iconModeOf(this.config!) === "custom";
        if (custom && !icon) {
            return nothing;
        }
        const tone = headline && color !== false ? `tone-${headline.kind}` : "";
        return html`<span class="look-disc ${tone}"
            ><ha-icon icon=${custom ? icon! : HEADLINE_ICONS[headline?.kind ?? "none"]}></ha-icon
        ></span>`;
    }

    /**
     * The header row: the icon, the title, and at its right how many packages are on their way in each direction the card
     * lists. A title of only spaces is none. Without a headline the card has a problem to tell, and the row is the icon and
     * the title alone, or left out when the card has neither.
     */
    private header(
        headline?: Headline,
        chosen: Shipment[] = [],
        alert: TemplateResult | typeof nothing = nothing,
    ): TemplateResult | typeof nothing {
        // Unset brings the default title, and a title of only spaces is none, the editor's way to have no title.
        const given = this.config?.title ?? this.text("common.title");
        const title = given.trim() ? given : "";
        const icon = this.headerIcon(headline);
        if (!headline && !title && icon === nothing) {
            return nothing;
        }
        const direction = this.config?.direction ?? "all";
        const moving = chosen.filter((item) => !FINISHED.includes(item.status));
        const incoming = moving.filter((item) => !isOutgoing(item)).length;
        const outgoing = moving.length - incoming;
        return html`<div class="look-header">
            ${icon}
            <span class="look-title" title=${title || nothing}>${title}</span>
            ${
                headline
                    ? html`<span class="counts">
                          ${alert}
                          ${direction === "outgoing" ? nothing : this.count("mdi:arrow-down", incoming, "common.incoming_moving", direction === "all" ? "incoming" : "")}
                          ${direction === "incoming" ? nothing : this.count("mdi:arrow-up", outgoing, "common.outgoing_moving", direction === "all" ? "sent" : "")}
                      </span>`
                    : nothing
            }
        </div>`;
    }

    /** The sensors that can't be shown, as one icon in the header where the card has no other place to say it. */
    private alertPill(icon: string, text: string): TemplateResult {
        return html`<span class="pill down" title=${text} aria-label=${text}><ha-icon icon=${icon}></ha-icon></span>`;
    }

    private downText(down: Sensor[]): string {
        return this.text("layout.down").replace("{names}", down.map((sensor) => sensor.short).join(", "));
    }

    /** A count in the header, in the colour of its direction's packages while the card lists both. */
    private count(icon: string, count: number, key: string, tone: "" | "incoming" | "sent"): TemplateResult {
        const label = `${this.text(key)} ${count}`;
        return html`<span class="pill ${tone}" title=${label}><ha-icon icon=${icon}></ha-icon>${count}</span>`;
    }

    /** A sent package's name or number has the colour of its pill in the header, while the card lists both directions. */
    private sentClass(item: Shipment): string {
        return (this.config?.direction ?? "all") === "all" && isOutgoing(item) ? "sent" : "";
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

    /**
     * `overview`: the header, the most pressing thing as a large count with two small lines beside it, a row under it for
     * every other incoming package ready for pickup, and the packages as bars in two columns.
     */
    private renderOverview(classes: string): TemplateResult {
        const config = this.config!;
        const chosen = this.chosen(this.hass!, config);
        const packages = sortPackages(chosen);
        const headline = headlineOf(chosen);
        const ready = headline.kind === "ready" ? headline.ready : [];
        // One package to collect is the headline's own. Several are each a row alike under it, so they read as one list.
        const rows = this.overviewRows();
        const size = overviewSize(rows, ready.length, this.overviewExtra(rows));
        const listed = ready.slice(0, size.pickupRows);
        const cells = size.barRows * 2;
        const shown = packages.length > cells ? packages.slice(0, cells - 1) : packages;
        const days = shown.some((item) => whenOf(item));
        // A column only for what some bar has, as an empty one would still leave its gap.
        const columns = days ? "14px minmax(0, 1fr) var(--pt-when, auto)" : "14px minmax(0, 1fr)";
        const single = listed.length ? undefined : ready[0];
        // With nothing to list, the sensors take the bars' place, as in the other layouts, and say what the headline would.
        const sensors = sensorsOf(this.hass!, config.entity);
        // The ones that don't answer go first, so a narrow card's two lines never hide them.
        const named = chosen.length
            ? []
            : config.show_sensors === false
              ? sensors.filter((sensor) => !sensor.available)
              : [...sensors.filter((sensor) => !sensor.available), ...sensors.filter((sensor) => sensor.available)];
        const down = headline.kind === "ready" ? sensors.filter((sensor) => !sensor.available) : [];
        const alerts = [...(down.length ? [this.downText(down)] : []), ...this.unshown().map((trouble) => this.troubleTitle(trouble))];
        const alert = alerts.length ? this.alertPill(down.length ? DOWN_ICON : UNSHOWN_ICON, alerts.join("\n")) : nothing;
        const anyQr = this.codeShown() && ready.some((item) => item.pickup_qr);
        const style = `${this.overviewStyle(size.rows)}; --pt-columns: ${columns}; --pt-spread: ${size.spread}px`;
        return html`
            <ha-card class="${classes} overview ${this.overviewShort ? "short" : ""}" style=${style}>
                ${this.header(headline, chosen, alert)}
                <div class="headline tone-${headline.kind} ${listed.length ? "listed" : ""}">
                    ${
                        headline.count
                            ? html`<span class="headline-count">${headline.count}</span>`
                            : html`<span class="nothing-icon"><ha-icon icon=${HEADLINE_ICONS.none}></ha-icon></span>`
                    }
                    <span class="headline-text">
                        <span class="headline-what name">${this.headlineWhat(headline)}</span>
                        ${listed.length || named.length ? nothing : this.headlineSub(headline)}
                    </span>
                    ${single ? this.collect(single, anyQr) : html`<span></span>`}
                    ${listed.map(
                        (item) =>
                            html`<span class="pickup-row name"
                                    >${this.placeOrName(item)}<span class="by">
                                        · ${this.text("layout.by")} ${this.day(item.pickup_deadline)}</span
                                    ></span
                                >
                                ${this.collect(item, anyQr)}`,
                    )}
                </div>
                ${
                    named.length
                        ? html`<div class="sensors">${named.map((sensor) => this.chip(sensor))}</div>`
                        : html`<div class="bars">
                              ${shown.map((item) => this.bar(item, days))}
                              ${packages.length > shown.length ? html`<span class="bar more">${this.plural("layout.more", packages.length - shown.length)}</span>` : nothing}
                          </div>`
                }
                ${this.qrDialog()}
            </ha-card>
        `;
    }

    /**
     * `compact`: a row a package, with its icon, name, arrow, steps and time, and a button for a package to collect. What the
     * limits leave out is a last row of its own, and without limits the list scrolls past `list_rows`, as `full` does.
     */
    private renderCompact(classes: string): TemplateResult {
        const config = this.config!;
        const chosen = this.chosen(this.hass!, config);
        const limited = config.max_events != null || config.max_sent_events != null;
        let shown = this.shown(this.hass!, config);
        if (limited && this.rowsFit !== undefined && shown.length + Number(chosen.length > shown.length) > this.rowsFit) {
            shown = shown.slice(0, Math.max(0, this.rowsFit - 1));
        }
        const left = chosen.length - shown.length;
        const sensors = sensorsOf(this.hass!, config.entity);
        const named = chosen.length === 0 && config.show_sensors !== false ? sensors : sensors.filter((sensor) => !sensor.available);
        const days = shown.some((item) => whenOf(item));
        const button = shown.some((item) => this.collectable(item));
        // A column only for what some row has, as an empty one would still leave its gap.
        const columns = ["18px minmax(0, 1fr) 58px", days ? "var(--pt-when, auto)" : "", button ? "28px" : ""].filter(Boolean).join(" ");
        return html`
            <ha-card class="${classes} compact" style="${this.cardStyle()}; --pt-columns: ${columns}">
                ${this.header(headlineOf(chosen), chosen)} ${this.unshown().map((trouble) => this.troubleLine(trouble))}
                ${chosen.length ? nothing : this.nothingMoving(named.length === 0)}
                ${named.length ? html`<div class="sensors ${chosen.length ? "" : "alone"}">${named.map((sensor) => this.chip(sensor))}</div>` : nothing}
                ${
                    shown.length
                        ? html`<div class="list look-scroll rows">
                              ${repeat(
                                  shown,
                                  (item) => item.shipment_number,
                                  (item) => this.row(item, days, button),
                              )}
                              ${limited && left > 0 ? html`<div class="row more-row"><span class="more">${this.plural("layout.more", left)}</span></div>` : nothing}
                          </div>`
                        : nothing
                }
                ${this.qrDialog()}
            </ha-card>
        `;
    }

    /** `line`: one row, the most pressing thing in words and the rest in short at its end. */
    private renderLine(): TemplateResult {
        const config = this.config!;
        const headline = headlineOf(this.chosen(this.hass!, config));
        const parts: LinePart[] = [];
        if (headline.kind !== "exception" && headline.exceptions.length) {
            const count = headline.exceptions.length;
            parts.push({ tone: "exception", icon: "mdi:alert-circle", short: count, long: this.plural("layout.line_exceptions", count) });
        }
        if (headline.kind !== "moving") {
            // Those being delivered today are the headline's already when that is what it says.
            const incoming = headline.moving.filter(
                (item) => !isOutgoing(item) && !(headline.kind === "today" && item.status === IN_DELIVERY),
            ).length;
            const sent = headline.moving.filter((item) => isOutgoing(item)).length;
            if (incoming) {
                parts.push({ icon: "mdi:truck-delivery", short: incoming, long: this.plural("layout.line_moving", incoming) });
            }
            if (sent) {
                // The sent packages are the recipients' to wait for, so they are the first to go.
                parts.push({ icon: "mdi:arrow-up", short: sent, long: this.plural("layout.line_sent", sent), minor: true });
            }
        }
        const down = sensorsOf(this.hass!, config.entity).filter((sensor) => !sensor.available);
        if (down.length) {
            parts.push({ tone: "down", icon: DOWN_ICON, long: this.downText(down) });
        }
        for (const trouble of this.unshown()) {
            parts.push({ icon: UNSHOWN_ICON, title: this.troubleTitle(trouble) });
        }
        const what = this.headlineWhat(headline);
        return html`
            <ha-card class="look-line tone-${headline.kind} look-fit-${this.lineFit.rest}">
                ${this.headerIcon(headline)}
                <span class="look-line-main line-main">${headline.count ? `${headline.count} ${what}` : what}</span>
                ${lineRest(parts, this.lineFit)}
            </ha-card>
        `;
    }

    /** Measures the line, as `measureLine()` says. */
    private fitLine(): void {
        const fit = measureLine(this.renderRoot, this.lineFit);
        if (fit.rest !== this.lineFit.rest || fit.label !== this.lineFit.label) {
            this.lineFit = fit;
        }
    }

    private headlineWhat(headline: Headline): string {
        return headline.kind === "none" ? this.text("layout.none") : this.plural(`layout.${headline.kind}`, headline.count);
    }

    /**
     * What `full` and `compact` show with nothing to list: the same as `overview` says then, with when the sensors last
     * checked under it unless their pills follow and say so.
     */
    private nothingMoving(sub: boolean): TemplateResult {
        const headline = headlineOf([]);
        return html`<div class="nothing">
            <span class="nothing-icon"><ha-icon icon=${HEADLINE_ICONS.none}></ha-icon></span>
            <span class="headline-text">
                <span class="headline-what name">${this.headlineWhat(headline)}</span>
                ${sub ? this.headlineSub(headline) : nothing}
            </span>
        </div>`;
    }

    /**
     * The headline's second line: where and by when to collect the package it names, an exception's carrier and event, who
     * the packages being delivered today come from, or when the next one is expected. With nothing on its way, when the
     * sensors last checked. A sensor that doesn't answer takes its place, but for a package to collect. With none of these
     * to say there is no line, so the first one centers on the count.
     */
    private headlineSub(headline: Headline): TemplateResult | typeof nothing {
        const sensors = sensorsOf(this.hass!, this.config!.entity);
        const down = sensors.filter((sensor) => !sensor.available);
        if (down.length && headline.kind !== "ready") {
            const text = this.downText(down);
            return html`<span class="headline-sub down name" title=${text}>${text}</span>`;
        }
        const first = headline.ready[0];
        const checked = sensors
            .map((sensor) => sensor.checked)
            .filter((time): time is string => !!time)
            .sort()
            .at(-1);
        const text =
            headline.kind === "ready"
                ? [this.placeOrName(first), `${this.text("layout.by")} ${this.day(first.pickup_deadline)}`].filter(Boolean).join(" · ")
                : headline.kind === "exception"
                  ? [headline.exceptions[0].source, headline.exceptions[0].latest_event].filter(Boolean).join(" · ")
                  : headline.kind === "today"
                    ? headline.today.map(nameOf).join(", ")
                    : headline.kind === "moving"
                      ? headline.next
                          ? this.text("layout.next").replace("{day}", this.day(whenOf(headline.next)))
                          : ""
                      : checked
                        ? this.checkedText(checked)
                        : "";
        return text ? html`<span class="headline-sub name" title=${text}>${text}</span>` : nothing;
    }

    private checkedText(checked: string): string {
        // The text has its own "ago", so the time is the duration alone.
        const duration = since(checked, this.language());
        return duration ? this.text("layout.checked").replace("{ago}", duration) : this.text("layout.checked_now");
    }

    /** A package of `overview`, a bar with its name, arrow and time over its steps. */
    private bar(item: Shipment, days: boolean): TemplateResult {
        const when = whenOf(item);
        const url = this.linkOf(item);
        const name = nameOf(item);
        return html`<div
            class="bar status-${item.status} ${url ? "opens" : ""}"
            title=${name}
            role=${url ? "link" : nothing}
            tabindex=${url ? 0 : nothing}
            @click=${() => this.openTracking(url)}
            @keydown=${(event: KeyboardEvent) => activate(event, () => this.openTracking(url))}
        >
            <div class="bar-label">
                <ha-icon icon=${iconFor(item.status)}></ha-icon>
                <span class="name ${this.sentClass(item)}">${name}</span>
                ${
                    days
                        ? html`<span class="when"
                              >${when ? html`<span class="when-long">${this.day(when)}</span><span class="when-short">${formatShortDay(when, this.dateStyle())}</span>` : nothing}</span
                          >`
                        : nothing
                }
            </div>
            ${this.miniSteps(item)}
        </div>`;
    }

    /** A package of `compact`, with a button at its end that opens its code and QR code when it has one to collect. */
    private row(item: Shipment, days: boolean, button: boolean): TemplateResult {
        const url = this.linkOf(item);
        const name = nameOf(item);
        const label = this.text(item.pickup_qr ? "common.show_qr" : "common.show_code");
        return html`<div
            class="row status-${item.status} ${url ? "opens" : ""}"
            title=${name}
            role=${url ? "link" : nothing}
            tabindex=${url ? 0 : nothing}
            @click=${() => this.openTracking(url)}
            @keydown=${(event: KeyboardEvent) => activate(event, () => this.openTracking(url))}
        >
            <ha-icon icon=${iconFor(item.status)}></ha-icon>
            <span class="name ${this.sentClass(item)}">${name}</span>
            ${this.miniSteps(item)} ${days ? html`<span class="when">${this.day(whenOf(item))}</span>` : nothing}
            ${
                !button
                    ? nothing
                    : this.collectable(item)
                      ? html`<button
                            type="button"
                            class="icon-button"
                            title=${label}
                            aria-label=${label}
                            @click=${(event: Event) => this.showQr(event, item)}
                        >
                            <ha-icon icon=${item.pickup_qr ? "mdi:qrcode" : "mdi:key-variant"}></ha-icon>
                        </button>`
                      : html`<span></span>`
            }
        </div>`;
    }

    /** The code and the QR button of a package to collect in `overview`, a QR button's place kept so the codes line up. */
    private collect(item: Shipment, anyQr: boolean): TemplateResult {
        if (!this.collectable(item)) {
            return html`<span></span>`;
        }
        const label = this.text("common.show_qr");
        return html`<span class="collect">
            ${item.pickup_code ? this.codeField(item) : nothing}
            ${
                item.pickup_qr
                    ? html`<button
                          type="button"
                          class="icon-button"
                          title=${label}
                          aria-label=${label}
                          @click=${(event: Event) => this.showQr(event, item)}
                      >
                          <ha-icon icon="mdi:qrcode"></ha-icon>
                      </button>`
                    : anyQr
                      ? html`<span class="no-qr"></span>`
                      : nothing
            }
        </span>`;
    }

    private codeShown(): boolean {
        return (this.config?.pickup_code ?? "hidden") !== "hidden";
    }

    /** An incoming package waiting for pickup with a code or a QR code, when the card shows them. */
    private collectable(item: Shipment): boolean {
        return this.codeShown() && item.status === READY_FOR_PICKUP && !isOutgoing(item) && !!(item.pickup_code || item.pickup_qr);
    }

    /** The carrier's page, opened from the whole package outside `full`, which alone has a number to open it from. */
    private linkOf(item: Shipment): string | undefined {
        return this.config?.tracking_link === "none" ? undefined : trackingUrl(item);
    }

    private miniSteps(item: Shipment): TemplateResult {
        const steps = stepsOf(item.status);
        return html`<div
            class="mini-steps"
            role="progressbar"
            aria-label=${this.text(`statuses.${item.status}`)}
            aria-valuenow=${steps}
            aria-valuemin="0"
            aria-valuemax=${STEP_COUNT}
        >
            ${Array.from({ length: STEP_COUNT }, (_, step) => html`<span class=${step < steps ? "done" : ""}></span>`)}
        </div>`;
    }

    private day(date: string | null | undefined): string {
        return formatDay(date, this.dateStyle());
    }

    private placeOrName(item: Shipment): string {
        return placeOf(item.pickup_point) || item.destination || item.destination_city || nameOf(item);
    }

    /** A text with a count, from its `_one` form for one and its `_other` form for any other number. */
    private plural(key: string, count: number): string {
        return this.text(`${key}_${count === 1 ? "one" : "other"}`).replace("{count}", String(count));
    }

    /** The packages listed: the chosen ones in order, up to the most of each direction. */
    private shown(hass: HomeAssistant, config: PackageTrackerCardConfig): Shipment[] {
        return withinLimits(sortPackages(this.chosen(hass, config)), config.max_events, config.max_sent_events);
    }

    /** The packages of the card's sensors with the chosen statuses, going the chosen way. */
    private chosen(hass: HomeAssistant, config: PackageTrackerCardConfig): Shipment[] {
        return withDirection(withStatuses(packagesOf(hass, config.entity), config.statuses), config.direction);
    }

    private shipment(item: Shipment): TemplateResult {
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
                                class="number ${url && !row ? "link" : ""} ${this.sentClass(item)}"
                                title=${item.shipment_number}
                                role=${url ? "link" : nothing}
                                tabindex=${url ? 0 : nothing}
                                @click=${() => !row && this.openTracking(url)}
                                @keydown=${(event: KeyboardEvent) => activate(event, () => this.openTracking(url))}
                                >${item.shipment_number}</span
                            >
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

    private openQr(): void {
        const dialog = this.renderRoot.querySelector<HTMLDialogElement>("dialog.qr");
        if (!dialog || dialog.open) {
            return;
        }
        dialog.showModal();
        this.placeQr();
        this.dialogResizes?.observe(dialog);
        window.addEventListener("resize", this.placeQr);
        window.addEventListener("scroll", this.placeQr, true);
    }

    /** Over the card, which it follows while the page scrolls or the dialog's size changes. */
    private readonly placeQr = (): void => {
        const dialog = this.renderRoot.querySelector<HTMLDialogElement>("dialog.qr");
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (dialog && card) {
            placeDialog(dialog, card);
        }
    };

    private closeQr(): void {
        this.renderRoot.querySelector<HTMLDialogElement>("dialog.qr")?.close();
        this.qrClosed();
    }

    private readonly qrClosed = (): void => {
        this.dialogResizes?.disconnect();
        window.removeEventListener("resize", this.placeQr);
        window.removeEventListener("scroll", this.placeQr, true);
        this.qr = undefined;
    };

    /**
     * The QR code large enough to scan off the screen, with the code under it for a counter that types it in, or the code
     * alone for a package without one, which only the layouts without a code of their own open. The compartment is the
     * door the code opens, or without a code the counter's shelf.
     * A modal dialog over the card, in the browser's top layer, so no card or view around it can clip it.
     * Esc, the close button and a click outside it close it.
     */
    private qrDialog(): TemplateResult | typeof nothing {
        const item = this.qr;
        if (!item || !(item.pickup_qr || item.pickup_code)) {
            return nothing;
        }
        const qr = item.pickup_qr ? qrPath(item.pickup_qr) : undefined;
        const compartment = item.pickup_point?.compartment;
        const place = placeOf(item.pickup_point) || item.destination || item.destination_city;
        const deadline = AT_PICKUP_POINT.includes(item.status) ? item.pickup_deadline : undefined;
        return html`
            <dialog
                class="look-dialog qr"
                aria-labelledby="qr-title"
                @close=${this.qrClosed}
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
                    ${
                        qr
                            ? html`<svg
                                  class="qr-code"
                                  viewBox="0 0 ${qr.size} ${qr.size}"
                                  shape-rendering="crispEdges"
                                  role="img"
                                  aria-label=${this.text("common.qr_code")}
                              >
                                  <rect width=${qr.size} height=${qr.size} fill="#fff"></rect>
                                  <path d=${qr.path} fill="#000"></path>
                              </svg>`
                            : nothing
                    }
                    ${item.pickup_code ? html`<div class="qr-number">${item.pickup_code}</div>` : nothing}
                    ${
                        compartment
                            ? html`<div class="qr-detail">
                                  ${this.text(item.pickup_code ? "common.compartment" : "common.shelf")} ${compartment}
                              </div>`
                            : nothing
                    }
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
        return formatter(Intl.NumberFormat, this.language(), { maximumFractionDigits: digits }).format(value);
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
                    ? formatter(Intl.DateTimeFormat, undefined, { hour: "numeric" }).resolvedOptions().hour12
                    : undefined;
        // "server" is Home Assistant's own time zone, anything else the browser's.
        const timeZone = this.hass?.locale?.time_zone === "server" ? this.hass.config?.time_zone : undefined;
        return { language: this.language(), hour12, timeZone };
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    static get styles(): CSSResultGroup {
        return [
            lookHeader,
            lookLine,
            lookMessage,
            lookScroll,
            lookDialog,
            fadeStyles,
            layoutStyles,
            css`
                /* The header stays put and the packages scroll under it, so a card held to a height never spills its text
                   outside. The card is the container its layout measures, so it follows its own width wherever it is. */
                ha-card {
                    /* ha-card's own transition covers every property, so a change in the rows filled would animate. */
                    transition: none;
                    --pt-sent: var(--primary-color, #03a9f4);
                    display: flex;
                    flex-direction: column;
                    box-sizing: border-box;
                    overflow: hidden;
                    padding: 16px;
                    container-type: inline-size;
                    /* How far a row reaches past its text. Its hover reaches 4 px. */
                    --pt-tint: 6px;
                }

                /* Under 400 px the card's padding is 12 px, which leaves a row 5 px past its text before the scrollbar. */
                ha-card.narrow {
                    padding: 12px;
                    --look-pad: 12px;
                    --pt-tint: 5px;
                }

                /* The scrollbar is 1 px out of the padding's middle, so a row's hover has its 4 px and stays off the bar. */
                .narrow .list {
                    --look-before-bar: var(--pt-tint);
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
                /* Each direction's colour, on its pill in the header and on its packages' names. */
                .pill.incoming {
                    color: var(--primary-text-color);
                    background: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
                }

                .pill.sent {
                    color: var(--pt-sent);
                    background: color-mix(in srgb, var(--pt-sent) 16%, transparent);
                }

                .sent {
                    color: var(--pt-sent);
                }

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

                /* With nothing to list, the sensors stand a little further from the title they would otherwise share the
                   card's top with. */
                .sensors.alone {
                    margin-top: 12px;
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
                 * What lights on hover is drawn inside the row and reaches 4 px past what the row holds at both ends, which
                 * keeps it off the scrollbar. It is 2 px off the rules above and under it.
                 */
                .pkg::after {
                    content: "";
                    position: absolute;
                    inset: 3px calc(var(--pt-tint) - 4px) 2px;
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

                /* An icon's drawing starts about 3 px inside its box, so the column of icons stands that much further out. */
                .pkg .state,
                .line > ha-icon {
                    margin-inline-start: -3px;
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
                    padding-inline-start: 25px;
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

                /* As high as its content, not the shared 480 px at most, so the code is whole on the screen to be scanned. */
                dialog.qr {
                    max-height: calc(100vh - 16px);
                    padding: 0;
                }

                .qr-content {
                    min-height: 0;
                    overflow-y: auto;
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
