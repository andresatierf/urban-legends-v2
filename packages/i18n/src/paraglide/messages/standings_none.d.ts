export { standings_none as "standings.none" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Standings_NoneInputs = {};
/**
* | output |
* | --- |
* | "No standings yet. Teams appear here, ranked by points, once they are created." |
*
* @param {Standings_NoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const standings_none: ((inputs?: Standings_NoneInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Standings_NoneInputs, {
    locale?: "en" | "pt";
}, {}>;
