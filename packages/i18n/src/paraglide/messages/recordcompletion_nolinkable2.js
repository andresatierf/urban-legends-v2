/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Recordcompletion_Nolinkable2Inputs */

const en_recordcompletion_nolinkable2 = /** @type {(inputs: Recordcompletion_Nolinkable2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This team has no entries to link.`)
};

const pt_recordcompletion_nolinkable2 = /** @type {(inputs: Recordcompletion_Nolinkable2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esta equipa não tem registos para associar.`)
};

/**
* | output |
* | --- |
* | "This team has no entries to link." |
*
* @param {Recordcompletion_Nolinkable2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const recordcompletion_nolinkable2 = /** @type {((inputs?: Recordcompletion_Nolinkable2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Recordcompletion_Nolinkable2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_recordcompletion_nolinkable2(inputs)
	return en_recordcompletion_nolinkable2(inputs)
});
export { recordcompletion_nolinkable2 as "recordCompletion.noLinkable" }