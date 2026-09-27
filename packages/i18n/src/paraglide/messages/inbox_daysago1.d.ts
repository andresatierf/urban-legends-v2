export { inbox_daysago1 as "inbox.daysAgo" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Inbox_Daysago1Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} day ago" |
* | "other" | "{count} days ago" |
*
* @param {Inbox_Daysago1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const inbox_daysago1: ((inputs: Inbox_Daysago1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Inbox_Daysago1Inputs, {
    locale?: "en" | "pt";
}, {}>;
