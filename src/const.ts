/** Replaced at build time with the version in package.json. */
declare const __CARD_VERSION__: string;

export const CARD_VERSION = __CARD_VERSION__;

/**
 * The list's greatest height while the card follows its content, in rows of a sections view, unless `list_rows` says
 * otherwise: about three packages, where the shared default of four rows would show two.
 */
export const DEFAULT_LIST_ROWS = 6;

/** The statuses the tracking integrations give a package. */
export const DELIVERED = 0;
export const WAITING = 1;
export const RECEIVED = 2;
export const IN_TRANSPORT = 3;
export const IN_DELIVERY = 4;
export const READY_FOR_PICKUP = 5;
export const RETURNED = 6;
export const UNKNOWN = 7;

/** Every status, in the order a package goes through them, as the editor lists them. */
export const STATUSES = [WAITING, RECEIVED, IN_TRANSPORT, IN_DELIVERY, READY_FOR_PICKUP, DELIVERED, RETURNED, UNKNOWN];

/** Waiting for pickup: from here on the estimated delivery is of no use. */
export const AT_PICKUP_POINT = [READY_FOR_PICKUP, DELIVERED, RETURNED];

/** A package that is finished is done with, and sorts below the rest. */
export const FINISHED = [DELIVERED, RETURNED];

/**
 * How far along a package is, in the six steps it shows: waiting, received, in transit, being delivered, ready for pickup
 * and delivered. A returned package has gone as far as it will go, and one with an exception shows no step at all.
 */
export const STEPS: Record<number, number> = {
    [WAITING]: 1,
    [RECEIVED]: 2,
    [IN_TRANSPORT]: 3,
    [IN_DELIVERY]: 4,
    [READY_FOR_PICKUP]: 5,
    [DELIVERED]: 6,
    [RETURNED]: 6,
    [UNKNOWN]: 0,
};

/** How many steps a package's progress has. */
export const STEP_COUNT = 6;
