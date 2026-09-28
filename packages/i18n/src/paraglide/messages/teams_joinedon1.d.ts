export { teams_joinedon1 as "teams.joinedOn" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Joinedon1Inputs = {
    date: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Joined {date}" |
*
* @param {Teams_Joinedon1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_joinedon1: ((inputs: Teams_Joinedon1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Joinedon1Inputs, {
    locale?: "en" | "pt";
}, {}>;
