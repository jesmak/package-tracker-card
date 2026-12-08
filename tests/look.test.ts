import { describe, expect, it } from "vitest";
import { CSSResult } from "lit";

import * as look from "../src/look";

const fragments = Object.entries(look).filter((entry): entry is [string, CSSResult] => entry[1] instanceof CSSResult);

/** Every selector of a fragment's rules, the at-rules around them left out. */
function selectors(fragment: CSSResult): string[] {
    const text = fragment.cssText.replace(/\/\*[\s\S]*?\*\//g, "");
    return [...text.matchAll(/([^{}]+)\{/g)]
        .map((match) => match[1].trim())
        .filter((prelude) => !prelude.startsWith("@"))
        .flatMap((prelude) => prelude.split(",").map((selector) => selector.trim()));
}

describe("the shared look", () => {
    it("has fragments to check", () => {
        expect(fragments.length).toBeGreaterThan(0);
    });

    // A card uses the short names for parts of its own, so a shared rule on one would restyle them.
    it.each(fragments)("%s styles only classes that start with look-", (_name, fragment) => {
        for (const selector of selectors(fragment)) {
            const classes = selector.match(/\.[A-Za-z_][\w-]*/g) ?? [];
            expect(classes.length, selector).toBeGreaterThan(0);
            expect(
                classes.filter((name) => !name.startsWith(".look-") && name !== ".on"),
                selector,
            ).toEqual([]);
            expect(selector.trimStart().startsWith(".look-"), selector).toBe(true);
        }
    });

    it("measures what a scrollbar takes", () => {
        const host = document.createElement("div");
        const scroller = document.createElement("div");
        Object.defineProperty(scroller, "offsetWidth", { value: 300 });
        Object.defineProperty(scroller, "clientWidth", { value: 296 });
        look.markBar(host, scroller);
        expect(host.style.getPropertyValue("--look-bar")).toBe("4px");
        look.markBar(host, null);
        expect(host.style.getPropertyValue("--look-bar")).toBe("0px");
    });

    it("scrolls a part that opened under the edge into view, as far as the line that opened it allows", () => {
        const part = (top: number, bottom: number): HTMLElement => {
            const element = document.createElement("div");
            element.getBoundingClientRect = () => ({ top, bottom }) as DOMRect;
            return element;
        };
        const scrolled = (first: HTMLElement, last: HTMLElement): number | undefined => {
            const scroller = part(100, 300);
            let by: number | undefined;
            scroller.scrollBy = ((options: ScrollToOptions) => (by = options.top)) as typeof scroller.scrollBy;
            look.revealIn(scroller, first, last);
            return by;
        };
        // It ends 60 px under the edge and its opener is 150 px from the top: down by the 60.
        expect(scrolled(part(250, 280), part(280, 360))).toBe(60);
        // Taller than the scroller: only until its opener is at the top.
        expect(scrolled(part(140, 170), part(170, 500))).toBe(40);
        // All of it shows already.
        expect(scrolled(part(120, 150), part(150, 290))).toBeUndefined();
    });
});
