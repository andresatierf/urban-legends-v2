/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Whotookpart2Inputs */

const en_entries_whotookpart2 = /** @type {(inputs: Entries_Whotookpart2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Who took part`)
};

const pt_entries_whotookpart2 = /** @type {(inputs: Entries_Whotookpart2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Quem participou`)
};

/**
* | output |
* | --- |
* | "Who took part" |
*
* @param {Entries_Whotookpart2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_whotookpart2 = /** @type {((inputs?: Entries_Whotookpart2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Whotookpart2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_whotookpart2(inputs)
	return en_entries_whotookpart2(inputs)
});
export { entries_whotookpart2 as "entries.whoTookPart" }