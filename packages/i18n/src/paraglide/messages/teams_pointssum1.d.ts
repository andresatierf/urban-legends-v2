export { teams_pointssum1 as "teams.pointsSum" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Pointssum1Inputs = {
    members: NonNullable<unknown>;
    awards: NonNullable<unknown>;
    total: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{members} from members + {awards} in Team awards = {total}" |
*
* @param {Teams_Pointssum1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_pointssum1: ((inputs: Teams_Pointssum1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Pointssum1Inputs, {
    locale?: "en" | "pt";
}, {}>;
