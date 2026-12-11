export { standings_lead as "standings.lead" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Standings_LeadInputs = {
    rank: NonNullable<unknown>;
    tie: NonNullable<unknown>;
    behind: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Your team is #{rank}{tie}{behind}." |
*
* @param {Standings_LeadInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const standings_lead: ((inputs: Standings_LeadInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Standings_LeadInputs, {
    locale?: "en" | "pt";
}, {}>;
