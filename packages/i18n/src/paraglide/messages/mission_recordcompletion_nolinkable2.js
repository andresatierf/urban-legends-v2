/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Recordcompletion_Nolinkable2Inputs */

const en_mission_recordcompletion_nolinkable2 = /** @type {(inputs: Mission_Recordcompletion_Nolinkable2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This team has no entries to link.`)
};

const pt_mission_recordcompletion_nolinkable2 = /** @type {(inputs: Mission_Recordcompletion_Nolinkable2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esta equipa não tem registos para associar.`)
};

/**
* | output |
* | --- |
* | "This team has no entries to link." |
*
* @param {Mission_Recordcompletion_Nolinkable2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_recordcompletion_nolinkable2 = /** @type {((inputs?: Mission_Recordcompletion_Nolinkable2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Recordcompletion_Nolinkable2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_recordcompletion_nolinkable2(inputs)
	return en_mission_recordcompletion_nolinkable2(inputs)
});
export { mission_recordcompletion_nolinkable2 as "mission.recordCompletion.noLinkable" }