/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Lifecycle_ConfirmInputs */

const en_lifecycle_confirm = /** @type {(inputs: Lifecycle_ConfirmInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Confirm`)
};

const pt_lifecycle_confirm = /** @type {(inputs: Lifecycle_ConfirmInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Confirmar`)
};

/**
* | output |
* | --- |
* | "Confirm" |
*
* @param {Lifecycle_ConfirmInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const lifecycle_confirm = /** @type {((inputs?: Lifecycle_ConfirmInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Lifecycle_ConfirmInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_lifecycle_confirm(inputs)
	return en_lifecycle_confirm(inputs)
});
export { lifecycle_confirm as "lifecycle.confirm" }