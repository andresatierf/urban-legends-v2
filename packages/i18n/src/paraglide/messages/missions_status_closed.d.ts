export { missions_status_closed as "missions.status.closed" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missions_Status_ClosedInputs = {};
/**
* | output |
* | --- |
* | "Closed" |
*
* @param {Missions_Status_ClosedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missions_status_closed: ((inputs?: Missions_Status_ClosedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missions_Status_ClosedInputs, {
    locale?: "en" | "pt";
}, {}>;
