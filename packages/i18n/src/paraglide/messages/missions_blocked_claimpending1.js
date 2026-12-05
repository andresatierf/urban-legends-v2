/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missions_Blocked_Claimpending1Inputs */

const en_missions_blocked_claimpending1 = /** @type {(inputs: Missions_Blocked_Claimpending1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your team already has a claim awaiting review.`)
};

const pt_missions_blocked_claimpending1 = /** @type {(inputs: Missions_Blocked_Claimpending1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A tua equipa já tem um pedido a aguardar revisão.`)
};

/**
* | output |
* | --- |
* | "Your team already has a claim awaiting review." |
*
* @param {Missions_Blocked_Claimpending1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missions_blocked_claimpending1 = /** @type {((inputs?: Missions_Blocked_Claimpending1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missions_Blocked_Claimpending1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missions_blocked_claimpending1(inputs)
	return en_missions_blocked_claimpending1(inputs)
});
export { missions_blocked_claimpending1 as "missions.blocked.claimPending" }