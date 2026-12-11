export { teams_cancelrequestnamed2 as "teams.cancelRequestNamed" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Cancelrequestnamed2Inputs = {
    team: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Cancel request to {team}" |
*
* @param {Teams_Cancelrequestnamed2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_cancelrequestnamed2: ((inputs: Teams_Cancelrequestnamed2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Cancelrequestnamed2Inputs, {
    locale?: "en" | "pt";
}, {}>;
