export { standings_leadtiedwith2 as "standings.leadTiedWith" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Standings_Leadtiedwith2Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "(tied with {name})" |
*
* @param {Standings_Leadtiedwith2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const standings_leadtiedwith2: ((inputs: Standings_Leadtiedwith2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Standings_Leadtiedwith2Inputs, {
    locale?: "en" | "pt";
}, {}>;
