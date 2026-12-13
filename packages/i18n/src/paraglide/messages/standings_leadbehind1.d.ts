export { standings_leadbehind1 as "standings.leadBehind" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Standings_Leadbehind1Inputs = {
    count: NonNullable<unknown>;
    name: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | ", {countText} point behind {name}" |
* | "other" | ", {countText} points behind {name}" |
*
* @param {Standings_Leadbehind1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const standings_leadbehind1: ((inputs: Standings_Leadbehind1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Standings_Leadbehind1Inputs, {
    locale?: "en" | "pt";
}, {}>;
