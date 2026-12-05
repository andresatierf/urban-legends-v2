/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Removememberconfirm2Inputs */

const en_entry_removememberconfirm2 = /** @type {(inputs: Entry_Removememberconfirm2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Remove`)
};

const pt_entry_removememberconfirm2 = /** @type {(inputs: Entry_Removememberconfirm2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Remover`)
};

/**
* | output |
* | --- |
* | "Remove" |
*
* @param {Entry_Removememberconfirm2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_removememberconfirm2 = /** @type {((inputs?: Entry_Removememberconfirm2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Removememberconfirm2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_removememberconfirm2(inputs)
	return en_entry_removememberconfirm2(inputs)
});
export { entry_removememberconfirm2 as "entry.removeMemberConfirm" }