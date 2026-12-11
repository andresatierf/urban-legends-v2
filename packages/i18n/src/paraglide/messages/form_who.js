/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Form_WhoInputs */

const en_form_who = /** @type {(inputs: Form_WhoInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Who`)
};

const pt_form_who = /** @type {(inputs: Form_WhoInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Quem`)
};

/**
* | output |
* | --- |
* | "Who" |
*
* @param {Form_WhoInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const form_who = /** @type {((inputs?: Form_WhoInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Form_WhoInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_form_who(inputs)
	return en_form_who(inputs)
});
export { form_who as "form.who" }