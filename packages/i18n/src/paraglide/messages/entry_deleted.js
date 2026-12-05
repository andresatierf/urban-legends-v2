/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_DeletedInputs */

const en_entry_deleted = /** @type {(inputs: Entry_DeletedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Entry deleted.`)
};

const pt_entry_deleted = /** @type {(inputs: Entry_DeletedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registo apagado.`)
};

/**
* | output |
* | --- |
* | "Entry deleted." |
*
* @param {Entry_DeletedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_deleted = /** @type {((inputs?: Entry_DeletedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_DeletedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_deleted(inputs)
	return en_entry_deleted(inputs)
});
export { entry_deleted as "entry.deleted" }