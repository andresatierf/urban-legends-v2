/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missions_Blocked_Completionlimitreached2Inputs */

const en_missions_blocked_completionlimitreached2 = /** @type {(inputs: Missions_Blocked_Completionlimitreached2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your team has no completions of this mission left.`)
};

const pt_missions_blocked_completionlimitreached2 = /** @type {(inputs: Missions_Blocked_Completionlimitreached2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A tua equipa já não tem conclusões disponíveis desta missão.`)
};

/**
* | output |
* | --- |
* | "Your team has no completions of this mission left." |
*
* @param {Missions_Blocked_Completionlimitreached2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missions_blocked_completionlimitreached2 = /** @type {((inputs?: Missions_Blocked_Completionlimitreached2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missions_Blocked_Completionlimitreached2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missions_blocked_completionlimitreached2(inputs)
	return en_missions_blocked_completionlimitreached2(inputs)
});
export { missions_blocked_completionlimitreached2 as "missions.blocked.completionLimitReached" }