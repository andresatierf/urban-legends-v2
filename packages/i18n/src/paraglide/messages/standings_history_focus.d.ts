export { standings_history_focus as "standings.history.focus" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Standings_History_FocusInputs = {
    team: NonNullable<unknown>;
    day: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{team}, {day}" |
*
* @param {Standings_History_FocusInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const standings_history_focus: ((inputs: Standings_History_FocusInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Standings_History_FocusInputs, {
    locale?: "en" | "pt";
}, {}>;
