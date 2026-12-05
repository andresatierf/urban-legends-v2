export { missions_status_open as "missions.status.open" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missions_Status_OpenInputs = {};
/**
* | output |
* | --- |
* | "Open" |
*
* @param {Missions_Status_OpenInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missions_status_open: ((inputs?: Missions_Status_OpenInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missions_Status_OpenInputs, {
    locale?: "en" | "pt";
}, {}>;
