/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_DeletedInputs */

const en_entries_deleted = /** @type {(inputs: Entries_DeletedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Entry deleted.`)
};

const pt_entries_deleted = /** @type {(inputs: Entries_DeletedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registo apagado.`)
};

/**
* | output |
* | --- |
* | "Entry deleted." |
*
* @param {Entries_DeletedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_deleted = /** @type {((inputs?: Entries_DeletedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_DeletedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_deleted(inputs)
	return en_entries_deleted(inputs)
});
export { entries_deleted as "entries.deleted" }