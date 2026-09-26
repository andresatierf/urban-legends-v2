export { overview_playdates1 as "overview.playDates" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Overview_Playdates1Inputs = {
    from: NonNullable<unknown>;
    to: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Scoring window: {from} – {to}" |
*
* @param {Overview_Playdates1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const overview_playdates1: ((inputs: Overview_Playdates1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Overview_Playdates1Inputs, {
    locale?: "en" | "pt";
}, {}>;
