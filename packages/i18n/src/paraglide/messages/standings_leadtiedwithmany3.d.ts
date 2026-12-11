export { standings_leadtiedwithmany3 as "standings.leadTiedWithMany" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Standings_Leadtiedwithmany3Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "(tied with {count} other team)" |
* | "other" | "(tied with {count} other teams)" |
*
* @param {Standings_Leadtiedwithmany3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const standings_leadtiedwithmany3: ((inputs: Standings_Leadtiedwithmany3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Standings_Leadtiedwithmany3Inputs, {
    locale?: "en" | "pt";
}, {}>;
