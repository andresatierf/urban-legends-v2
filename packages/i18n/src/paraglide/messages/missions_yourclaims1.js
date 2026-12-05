/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missions_Yourclaims1Inputs */

const en_missions_yourclaims1 = /** @type {(inputs: Missions_Yourclaims1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your team's claims`)
};

const pt_missions_yourclaims1 = /** @type {(inputs: Missions_Yourclaims1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pedidos da tua equipa`)
};

/**
* | output |
* | --- |
* | "Your team's claims" |
*
* @param {Missions_Yourclaims1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missions_yourclaims1 = /** @type {((inputs?: Missions_Yourclaims1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missions_Yourclaims1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missions_yourclaims1(inputs)
	return en_missions_yourclaims1(inputs)
});
export { missions_yourclaims1 as "missions.yourClaims" }