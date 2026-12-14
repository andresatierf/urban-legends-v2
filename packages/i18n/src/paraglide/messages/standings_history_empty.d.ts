export { standings_history_empty as "standings.history.empty" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Standings_History_EmptyInputs = {};
/**
* | output |
* | --- |
* | "No points yet" |
*
* @param {Standings_History_EmptyInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const standings_history_empty: ((inputs?: Standings_History_EmptyInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Standings_History_EmptyInputs, {
    locale?: "en" | "pt";
}, {}>;
