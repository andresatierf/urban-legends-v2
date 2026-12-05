/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missions_Blocked_Invalidtransition1Inputs */

const en_missions_blocked_invalidtransition1 = /** @type {(inputs: Missions_Blocked_Invalidtransition1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This mission isn't open for claims.`)
};

const pt_missions_blocked_invalidtransition1 = /** @type {(inputs: Missions_Blocked_Invalidtransition1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esta missão não está aberta a pedidos.`)
};

/**
* | output |
* | --- |
* | "This mission isn't open for claims." |
*
* @param {Missions_Blocked_Invalidtransition1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missions_blocked_invalidtransition1 = /** @type {((inputs?: Missions_Blocked_Invalidtransition1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missions_Blocked_Invalidtransition1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missions_blocked_invalidtransition1(inputs)
	return en_missions_blocked_invalidtransition1(inputs)
});
export { missions_blocked_invalidtransition1 as "missions.blocked.invalidTransition" }