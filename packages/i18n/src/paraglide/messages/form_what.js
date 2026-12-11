/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Form_WhatInputs */

const en_form_what = /** @type {(inputs: Form_WhatInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`What`)
};

const pt_form_what = /** @type {(inputs: Form_WhatInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`O quê`)
};

/**
* | output |
* | --- |
* | "What" |
*
* @param {Form_WhatInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const form_what = /** @type {((inputs?: Form_WhatInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Form_WhatInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_form_what(inputs)
	return en_form_what(inputs)
});
export { form_what as "form.what" }