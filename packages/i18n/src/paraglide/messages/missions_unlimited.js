/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missions_UnlimitedInputs */

const en_missions_unlimited = /** @type {(inputs: Missions_UnlimitedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Unlimited completions`)
};

const pt_missions_unlimited = /** @type {(inputs: Missions_UnlimitedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Conclusões ilimitadas`)
};

/**
* | output |
* | --- |
* | "Unlimited completions" |
*
* @param {Missions_UnlimitedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missions_unlimited = /** @type {((inputs?: Missions_UnlimitedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missions_UnlimitedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missions_unlimited(inputs)
	return en_missions_unlimited(inputs)
});
export { missions_unlimited as "missions.unlimited" }