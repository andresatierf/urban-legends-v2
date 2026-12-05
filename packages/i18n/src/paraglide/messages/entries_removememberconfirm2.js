/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Removememberconfirm2Inputs */

const en_entries_removememberconfirm2 = /** @type {(inputs: Entries_Removememberconfirm2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Remove`)
};

const pt_entries_removememberconfirm2 = /** @type {(inputs: Entries_Removememberconfirm2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Remover`)
};

/**
* | output |
* | --- |
* | "Remove" |
*
* @param {Entries_Removememberconfirm2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_removememberconfirm2 = /** @type {((inputs?: Entries_Removememberconfirm2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Removememberconfirm2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_removememberconfirm2(inputs)
	return en_entries_removememberconfirm2(inputs)
});
export { entries_removememberconfirm2 as "entries.removeMemberConfirm" }