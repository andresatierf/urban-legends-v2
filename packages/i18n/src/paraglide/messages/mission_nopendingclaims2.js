/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Nopendingclaims2Inputs */

const en_mission_nopendingclaims2 = /** @type {(inputs: Mission_Nopendingclaims2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No pending claims`)
};

const pt_mission_nopendingclaims2 = /** @type {(inputs: Mission_Nopendingclaims2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sem pedidos pendentes`)
};

/**
* | output |
* | --- |
* | "No pending claims" |
*
* @param {Mission_Nopendingclaims2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_nopendingclaims2 = /** @type {((inputs?: Mission_Nopendingclaims2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Nopendingclaims2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_nopendingclaims2(inputs)
	return en_mission_nopendingclaims2(inputs)
});
export { mission_nopendingclaims2 as "mission.noPendingClaims" }