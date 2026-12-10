export { standings_tied as "standings.tied" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Standings_TiedInputs = {};
/**
* | output |
* | --- |
* | "tied" |
*
* @param {Standings_TiedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const standings_tied: ((inputs?: Standings_TiedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Standings_TiedInputs, {
    locale?: "en" | "pt";
}, {}>;
