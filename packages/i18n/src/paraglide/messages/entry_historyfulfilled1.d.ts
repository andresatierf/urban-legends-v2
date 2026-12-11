export { entry_historyfulfilled1 as "entry.historyFulfilled" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Historyfulfilled1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{name} fulfilled their part" |
*
* @param {Entry_Historyfulfilled1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_historyfulfilled1: ((inputs: Entry_Historyfulfilled1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Historyfulfilled1Inputs, {
    locale?: "en" | "pt";
}, {}>;
