/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missions_Emptybody1Inputs */

const en_missions_emptybody1 = /** @type {(inputs: Missions_Emptybody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Missions show up here once they're published.`)
};

const pt_missions_emptybody1 = /** @type {(inputs: Missions_Emptybody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As missões aparecem aqui quando forem publicadas.`)
};

/**
* | output |
* | --- |
* | "Missions show up here once they're published." |
*
* @param {Missions_Emptybody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missions_emptybody1 = /** @type {((inputs?: Missions_Emptybody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missions_Emptybody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missions_emptybody1(inputs)
	return en_missions_emptybody1(inputs)
});
export { missions_emptybody1 as "missions.emptyBody" }