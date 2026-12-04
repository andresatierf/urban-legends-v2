/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Invalidupload1Inputs */

const en_error_invalidupload1 = /** @type {(inputs: Error_Invalidupload1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Images must be JPEG, PNG or WebP, up to 10 MB.`)
};

const pt_error_invalidupload1 = /** @type {(inputs: Error_Invalidupload1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As imagens têm de ser JPEG, PNG ou WebP, até 10 MB.`)
};

/**
* | output |
* | --- |
* | "Images must be JPEG, PNG or WebP, up to 10 MB." |
*
* @param {Error_Invalidupload1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_invalidupload1 = /** @type {((inputs?: Error_Invalidupload1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Invalidupload1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_invalidupload1(inputs)
	return en_error_invalidupload1(inputs)
});
export { error_invalidupload1 as "error.invalidUpload" }