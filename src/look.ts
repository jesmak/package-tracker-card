/**
 * The looks the cards share, one fragment for each part. A card lists the fragments it uses before its own styles, and
 * overrides one in its own styles only with the reason in a comment. Every class here starts with `look-`, as the cards
 * use the short names for parts of their own. The file is copied as it is between the cards, so it holds parts a card
 * may not have.
 *
 * Each fragment is made inside a function marked pure. esbuild keeps a bare css`` template in the bundle of a card that
 * never uses it, as it can't tell that the tag has no side effects.
 */
import { css } from "lit";

/**
 * The header row, always 32 px high, so the titles of cards side by side line up: `look-header` holds an optional
 * `look-disc` with an icon in it, the `look-title` and one thing at its right. A smaller text that belongs to the title
 * is a `look-sub` right after the row. A card with one overall state sets `--look-state` to that state's colour on the
 * disc.
 */
export const lookHeader = /* @__PURE__ */ (() => css`
    .look-header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        min-width: 0;
    }

    .look-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 20px;
        line-height: 24px;
        font-weight: 400;
        color: var(--primary-text-color);
    }

    /* Flex boxes without a line height: an inline icon's line box sits it below the disc's centre. */
    .look-disc {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 16%, transparent);
        color: var(--look-state, var(--state-icon-color, var(--secondary-text-color)));
        --mdc-icon-size: 20px;
    }

    .look-disc ha-icon {
        display: flex;
    }

    /* The title's 24 px line ends 4 px above the row's end, so this line starts 2 px under it. */
    .look-sub {
        flex: none;
        min-width: 0;
        margin-top: -2px;
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    /* Indented to the title: the disc and the gap. */
    .look-header:has(.look-disc) + .look-sub {
        padding-inline-start: 40px;
    }
`)();

/**
 * A part that scrolls, `look-scroll`. The scrollbar's room is always kept, in the card's side padding with the 4 px bar
 * in its middle, so the content is as wide scrolling as not. The padding is `--look-pad`, 16 px unless the card sets
 * another, and `--look-bar` is what the bar takes, which `markBar` measures.
 *
 * Chrome ignores a hand-styled bar once scrollbar-width or scrollbar-color is set, and Home Assistant sets the colour on
 * the page, which is inherited. So the colour is reset here, and both are left to the browsers that have nothing else.
 */
export const lookScroll = /* @__PURE__ */ (() => css`
    .look-scroll {
        overflow-y: auto;
        scrollbar-gutter: stable;
        scrollbar-color: auto;
        margin-inline-end: calc((var(--look-pad, 16px) + var(--look-bar, 0px)) / -2);
        padding-inline-end: max(0px, (var(--look-pad, 16px) - var(--look-bar, 0px)) / 2);
    }

    .look-scroll::-webkit-scrollbar {
        width: 4px;
    }

    .look-scroll::-webkit-scrollbar-thumb {
        border-radius: 999px;
        background: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
    }

    .look-scroll::-webkit-scrollbar-thumb:hover {
        background: var(--secondary-text-color);
    }

    /* While a fold slides, set by the card on an ancestor, the thumb would change size on every frame. */
    .look-sliding .look-scroll::-webkit-scrollbar-thumb {
        background: transparent;
    }

    @supports not selector(::-webkit-scrollbar) {
        .look-scroll {
            scrollbar-width: thin;
            scrollbar-color: color-mix(in srgb, var(--secondary-text-color) 45%, transparent) transparent;
        }
    }
`)();

/**
 * Tells the styles what a scrollbar takes of the card's scrollers, as `--look-bar` on the card's element: 0 where
 * scrollbars lie over the content or the scroller hides its bar. Called after each render, with any one of the card's
 * `look-scroll` parts, as they all get the same bar.
 */
export function markBar(host: HTMLElement, scroller: HTMLElement | null | undefined): void {
    host.style.setProperty("--look-bar", `${scroller ? scroller.offsetWidth - scroller.clientWidth : 0}px`);
}

/**
 * Scrolls a scroller as little as shows a part that opened under its edge: down until `last` ends inside it, but never
 * so far that `first`, the line that opened it, leaves the top.
 */
export function revealIn(scroller: HTMLElement, first: HTMLElement, last: HTMLElement): void {
    const box = scroller.getBoundingClientRect();
    const down = Math.min(last.getBoundingClientRect().bottom - box.bottom, first.getBoundingClientRect().top - box.top);
    if (down > 0) {
        scroller.scrollBy({ top: down, behavior: "smooth" });
    }
}

/**
 * Pills that choose: a `look-pills` row of `look-pill` buttons, the chosen one with `on`. They change the data one part
 * of the card shows, or choose among a number of things that varies.
 */
export const lookPills = /* @__PURE__ */ (() => css`
    .look-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
    }

    .look-pill {
        font: inherit;
        font-size: 12px;
        line-height: 18px;
        border: 1px solid var(--divider-color);
        background: none;
        color: var(--primary-text-color);
        border-radius: 999px;
        padding: 3px 10px;
        white-space: nowrap;
        cursor: pointer;
    }

    .look-pill.on {
        border-color: var(--primary-color);
        color: var(--primary-color);
        background: color-mix(in srgb, var(--primary-color) 12%, transparent);
    }

    .look-pill:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
    }

    @media (hover: hover) {
        .look-pill:not(.on):hover {
            border-color: var(--secondary-text-color);
        }
    }
`)();
