/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Removememberbody2Inputs */

const en_entry_removememberbody2 = /** @type {(inputs: Entry_Removememberbody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Their part and any evidence they added are deleted.`)
};

const pt_entry_removememberbody2 = /** @type {(inputs: Entry_Removememberbody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A sua parte e as provas que adicionou são apagadas.`)
};

/**
* | output |
* | --- |
* | "Their part and any evidence they added are deleted." |
*
* @param {Entry_Removememberbody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_removememberbody2 = /** @type {((inputs?: Entry_Removememberbody2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Removememberbody2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_removememberbody2(inputs)
	return en_entry_removememberbody2(inputs)
});
export { entry_removememberbody2 as "entry.removeMemberBody" }