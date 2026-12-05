/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Status_DraftInputs */

const en_mission_status_draft = /** @type {(inputs: Mission_Status_DraftInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Draft`)
};

const pt_mission_status_draft = /** @type {(inputs: Mission_Status_DraftInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rascunho`)
};

/**
* | output |
* | --- |
* | "Draft" |
*
* @param {Mission_Status_DraftInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_status_draft = /** @type {((inputs?: Mission_Status_DraftInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Status_DraftInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_status_draft(inputs)
	return en_mission_status_draft(inputs)
});
export { mission_status_draft as "mission.status.draft" }