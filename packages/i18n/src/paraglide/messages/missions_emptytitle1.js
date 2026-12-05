/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missions_Emptytitle1Inputs */

const en_missions_emptytitle1 = /** @type {(inputs: Missions_Emptytitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No missions yet`)
};

const pt_missions_emptytitle1 = /** @type {(inputs: Missions_Emptytitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda não há missões`)
};

/**
* | output |
* | --- |
* | "No missions yet" |
*
* @param {Missions_Emptytitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missions_emptytitle1 = /** @type {((inputs?: Missions_Emptytitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missions_Emptytitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missions_emptytitle1(inputs)
	return en_missions_emptytitle1(inputs)
});
export { missions_emptytitle1 as "missions.emptyTitle" }