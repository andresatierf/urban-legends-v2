export { teams_belowminimum1 as "teams.belowMinimum" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Belowminimum1Inputs = {
    min: NonNullable<unknown>;
    needed: NonNullable<unknown>;
};
/**
* | neededPlural | output |
* | --- | --- |
* | "one" | "Below the minimum of {min}: {needed} more needed" |
* | "other" | "Below the minimum of {min}: {needed} more needed" |
*
* @param {Teams_Belowminimum1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_belowminimum1: ((inputs: Teams_Belowminimum1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Belowminimum1Inputs, {
    locale?: "en" | "pt";
}, {}>;
