export { inbox_hoursago1 as "inbox.hoursAgo" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Inbox_Hoursago1Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} hour ago" |
* | "other" | "{count} hours ago" |
*
* @param {Inbox_Hoursago1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const inbox_hoursago1: ((inputs: Inbox_Hoursago1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Inbox_Hoursago1Inputs, {
    locale?: "en" | "pt";
}, {}>;
