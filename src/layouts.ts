/**
 * The sizes and styles of the layouts other than `full`: `overview`, `compact` and `line`. The card draws them.
 */
import { css } from "lit";

import type { Layout } from "./types";

/** Every layout, the default first. */
export const LAYOUTS: Layout[] = ["full", "overview", "compact", "line"];

/** The least rows `overview` can be held to: its header, its headline and two rows of bars. */
export const OVERVIEW_MIN_ROWS = 3;

/** A row of `overview`'s list of packages to collect, and the headline's above it while they are listed. */
export const PICKUP_ROW_PX = 24;

/**
 * How `overview` shares its rows. Its least three rows hold the header, the headline and two rows of bars, each 32 px.
 * Two or more packages to collect are listed under the headline on 24 px rows, and the headline's row is 24 px too, so
 * all of them stand as far apart. Following its content, the card grows by the rows they need. Held to rows, it lists
 * the packages that fit, and none when there is room for none. What the list leaves goes to rows of bars, 32 px each,
 * and the last less than 32 px is spread over the gaps above the headline, above the bars and between their rows. A
 * height in pixels that ends between rows gives what it has past the last whole one too.
 */
export function overviewSize(
    heldRows: number | undefined,
    pickups: number,
    extraPx = 0,
): { rows: number; pickupRows: number; barRows: number; spread: number } {
    const listable = pickups > 1 ? pickups : 0;
    const saved = 32 - PICKUP_ROW_PX;
    const rows =
        heldRows === undefined
            ? OVERVIEW_MIN_ROWS + Math.max(0, Math.ceil((PICKUP_ROW_PX * listable - saved) / 64))
            : Math.max(heldRows, OVERVIEW_MIN_ROWS);
    const spare = 64 * (rows - OVERVIEW_MIN_ROWS) + (heldRows !== undefined && heldRows >= OVERVIEW_MIN_ROWS ? extraPx : 0);
    const pickupRows = Math.min(listable, Math.floor((spare + saved) / PICKUP_ROW_PX));
    const room = spare + (pickupRows ? saved : 0) - PICKUP_ROW_PX * pickupRows;
    const barRows = 2 + Math.floor(room / 32);
    return { rows, pickupRows, barRows, spread: (room % 32) / (barRows + 1) };
}

/** A row of `compact`, before what whole rows leave over is shared between them. */
export const COMPACT_ROW_PX = 32;

export const layoutStyles = /* @__PURE__ */ (() => css`
    /* The status's colour, for the layouts' icons and steps. */
    .status-1,
    .status-2 {
        --pt-tone: var(--info-color, #039be5);
    }

    .status-3,
    .status-4 {
        --pt-tone: var(--state-icon-color, #44739e);
    }

    .status-5 {
        --pt-tone: var(--success-color, #43a047);
    }

    .status-0 {
        --pt-tone: var(--secondary-text-color);
    }

    .status-6,
    .status-7 {
        --pt-tone: var(--error-color, #db4437);
    }

    .tone-ready {
        --pt-tone: var(--success-color, #43a047);
    }

    .tone-exception {
        --pt-tone: var(--error-color, #db4437);
    }

    .tone-today,
    .tone-moving {
        --pt-tone: var(--state-icon-color, #44739e);
    }

    .tone-none {
        --pt-tone: var(--secondary-text-color);
    }

    /* The six steps of a package, as the full layout's: segments 4 px high, 2 px apart, done in the status's colour. */
    .mini-steps {
        display: flex;
        gap: 2px;
        align-items: center;
        color: var(--pt-tone);
    }

    .mini-steps span {
        flex: 1 1 0;
        height: 4px;
        border-radius: 2px;
        background: color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
        transition: background-color 0.6s ease-out;
    }

    .mini-steps .done {
        background: currentColor;
    }

    .when {
        text-align: end;
        white-space: nowrap;
        color: var(--secondary-text-color);
    }

    .more {
        font-size: 12px;
        color: var(--secondary-text-color);
    }

    .name {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* A part that opens the carrier's page lights on hover, a 12 % tint drawn 4 px past its text. */
    .opens {
        position: relative;
        cursor: pointer;
        isolation: isolate;
    }

    .opens::after {
        content: "";
        position: absolute;
        z-index: -1;
        border-radius: 8px;
    }

    @media (hover: hover) {
        .opens:hover::after {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }
    }

    .opens:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: -2px;
        border-radius: 8px;
    }

    /*
     * overview. 16 + 32 + 12 + 32 + 20 + 24 + 8 + 24 + 16 = 184 with the borders out of the 20, three rows exactly, and
     * overviewSize shares out every row more. The narrow card's 12 px padding leaves 8 px more, which goes to the gaps.
     */
    .headline {
        flex: none;
        display: grid;
        grid-template-columns: auto minmax(0, 1fr) auto;
        grid-auto-rows: 32px;
        gap: 0 10px;
        align-items: center;
        margin-top: calc(12px + var(--pt-spread, 0px));
    }

    .narrow .headline {
        margin-top: calc(16px + var(--pt-spread, 0px));
    }

    /* Listing packages to collect, its row is theirs, and its count reaches past it into the room around. */
    .headline.listed {
        grid-auto-rows: 24px;
    }

    .headline-count {
        font-size: 30px;
        line-height: 32px;
        font-weight: 500;
        color: var(--pt-tone);
    }

    .headline-text {
        display: flex;
        flex-direction: column;
        min-width: 0;
    }

    /* With no count the text starts at the card's edge, where the title does. */
    .headline-text.alone {
        grid-column: 1 / 3;
    }

    /* The headline's texts are written to follow a count, so where one starts a line its first letter is a capital. */
    .headline-what::first-letter,
    .line-main::first-letter {
        text-transform: uppercase;
    }

    .headline-what {
        font-size: 14px;
        line-height: 16px;
        color: var(--pt-tone);
    }

    .headline-sub,
    .pickup-row {
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    .headline-sub.down {
        color: var(--warning-color, #ffa600);
    }

    /* A package to collect, from the card's edge to its code, each on a row of the headline's height. */
    .pickup-row {
        grid-column: 1 / 3;
        font-size: 13px;
        color: var(--primary-text-color);
    }

    .pickup-row .by {
        color: var(--secondary-text-color);
    }

    .collect {
        justify-self: end;
        display: flex;
        align-items: center;
        gap: 4px;
    }

    /* A QR button's place is kept on a row without one, so the codes end in one column. */
    .collect .no-qr {
        width: 32px;
    }

    .bars {
        flex: none;
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: calc(8px + var(--pt-spread, 0px)) 16px;
        /* The card's borders are inside its height, so they come out of this gap, as the card measures them. */
        margin-top: calc(20px - var(--pt-borders, 2px) + var(--pt-spread, 0px));
    }

    .narrow .bars {
        margin-top: calc(24px - var(--pt-borders, 2px) + var(--pt-spread, 0px));
    }

    /* The sensors where the bars would be, from where they would start. */
    .overview .sensors {
        margin-top: calc(20px - var(--pt-borders, 2px));
    }

    /* Two lines of pills always fit under the headline, so a narrow card drops their times, which stay in the tooltips. */
    .narrow.overview .sensors {
        margin-top: calc(24px - var(--pt-borders, 2px));
        max-height: 42px;
        overflow: hidden;
    }

    .narrow.overview .sensor-time {
        display: none;
    }

    .bar {
        height: 24px;
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
    }

    .bar.opens::after {
        inset: -2px -4px;
    }

    .bar-label {
        height: 16px;
        display: grid;
        grid-template-columns: var(--pt-columns);
        align-items: center;
        gap: 0 4px;
        font-size: 12px;
        line-height: 16px;
    }

    .bar-label > ha-icon {
        --mdc-icon-size: 14px;
        display: flex;
        color: var(--pt-tone);
    }

    /* The day in words stays laid out out of sight while the short one is shown, so it can still be measured. */
    .when-short,
    .short .when-long {
        position: absolute;
        right: 0;
        visibility: hidden;
    }

    .short .when-short {
        position: static;
        visibility: visible;
    }

    .bar .when {
        position: relative;
    }

    /* compact. 32 px rows under a 24 px gap, so an odd number of them ends on the card's rows. */
    .rows {
        margin-top: 24px;
    }

    .row {
        height: var(--pt-row, 32px);
        display: grid;
        grid-template-columns: var(--pt-columns);
        align-items: center;
        gap: 0 8px;
        font-size: 14px;
        line-height: 20px;
        color: var(--primary-text-color);
    }

    .narrow .row {
        gap: 0 6px;
    }

    .row + .row {
        box-shadow: inset 0 1px var(--divider-color);
    }

    .row.opens::after {
        inset: 2px -4px;
    }

    .row > ha-icon {
        --mdc-icon-size: 18px;
        display: flex;
        color: var(--pt-tone);
    }

    .row .when {
        font-size: 12px;
    }

    .row.more-row {
        display: flex;
    }

    /*
     * The button on a row that lights itself. The lit area is 28 px high in a 32 px row, so the hover disc is 22 px, 3 px
     * off its top and bottom, and ends where the row's content does, 4 px from its end.
     */
    .row .icon-button {
        width: 28px;
        height: 28px;
        padding: 3px;
        background-clip: content-box;
        /* A grid item at its cell's start ignores a negative end margin. */
        justify-self: end;
        margin-inline-end: -3px;
        --mdc-icon-size: 16px;
    }

    @media (hover: hover) {
        .row .icon-button:hover {
            color: var(--primary-text-color);
            background-color: color-mix(in srgb, var(--primary-text-color) 24%, transparent);
        }

        .headline .icon-button:hover {
            color: var(--primary-text-color);
            background-color: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
        }
    }

    /* line. One row of a sections view, whatever it says. */
    ha-card.line {
        flex-direction: row;
        align-items: center;
        gap: 10px;
        height: 56px;
        padding: 12px;
    }

    .line .look-disc {
        --look-state: var(--pt-tone);
    }

    .line-main {
        flex: none;
        font-size: 16px;
        line-height: 24px;
        color: var(--pt-tone);
    }

    /*
     * The rest in words and as icons lie in one cell, the hidden one keeping its width, so the words can be measured for
     * whether they fit whichever is shown.
     */
    .line-rest {
        flex: 1 1 auto;
        min-width: 0;
        display: grid;
        justify-items: end;
        font-size: 13px;
        line-height: 20px;
        color: var(--secondary-text-color);
    }

    .rest-long,
    .rest-short {
        grid-area: 1 / 1;
        max-width: 100%;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .fit-icons .rest-long,
    .fit-none .rest-long,
    .rest-short {
        visibility: hidden;
    }

    .fit-icons .rest-short {
        visibility: visible;
    }

    .rest-short {
        display: flex;
        align-items: center;
        gap: 10px;
    }

    .rest-item {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        --mdc-icon-size: 16px;
    }

    .rest-item ha-icon {
        display: flex;
    }

    .line-rest .exception {
        color: var(--error-color, #db4437);
    }

    .line-rest .down {
        color: var(--warning-color, #ffa600);
    }

    @media (prefers-reduced-motion: reduce) {
        .mini-steps span {
            transition: none;
        }
    }
`)();
