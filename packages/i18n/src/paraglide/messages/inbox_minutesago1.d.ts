export { inbox_minutesago1 as "inbox.minutesAgo" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Inbox_Minutesago1Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} minute ago" |
* | "other" | "{count} minutes ago" |
*
* @param {Inbox_Minutesago1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const inbox_minutesago1: ((inputs: Inbox_Minutesago1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Inbox_Minutesago1Inputs, {
    locale?: "en" | "pt";
}, {}>;
