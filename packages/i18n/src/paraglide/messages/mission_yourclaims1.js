/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Yourclaims1Inputs */

const en_mission_yourclaims1 = /** @type {(inputs: Mission_Yourclaims1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your team's claims`)
};

const pt_mission_yourclaims1 = /** @type {(inputs: Mission_Yourclaims1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pedidos da tua equipa`)
};

/**
* | output |
* | --- |
* | "Your team's claims" |
*
* @param {Mission_Yourclaims1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_yourclaims1 = /** @type {((inputs?: Mission_Yourclaims1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Yourclaims1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_yourclaims1(inputs)
	return en_mission_yourclaims1(inputs)
});
export { mission_yourclaims1 as "mission.yourClaims" }